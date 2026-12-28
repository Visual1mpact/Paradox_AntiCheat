import { Player, ChatSendBeforeEvent, TicksPerSecond, world, system } from "@minecraft/server";
import { Command } from "../../classes/core/command-handler";
import { PlayerCache } from "../../classes/cache/player-cache";
import { PlayerLocationCache } from "../../classes/cache/player-location-cache";
import { EventCoordinator } from "../../classes/core/event-coordinator";
import { restrictionManager } from "../../classes/core/restriction-manager";

interface TeleportRequest {
    sender: Player;
    receiver: Player;
    timeoutId: number;
}

/** Maps receiver ID to the active request object (O(1) lookup). */
const pendingRequests = new Map<string, TeleportRequest>();
/** Maps sender ID to receiver ID (O(1) lookup). */
const outgoingRequests = new Map<string, string>();

const TIMEOUT_SECONDS = 60;
const TPS = TicksPerSecond;

/** Prevents duplicate event registration if the module is re-evaluated. */
let isCleanupRegistered = false;

/**
 * Registers the playerLeave cleanup logic for the TPR system.
 */
function registerTprCleanup(): void {
    if (isCleanupRegistered) return;

    EventCoordinator.subscribeAfter("playerLeave", (event) => {
        const playerId = event.playerId;
        const outgoingReceiverId = outgoingRequests.get(playerId);

        if (pendingRequests.has(playerId)) cancelTeleportRequest(playerId);
        if (outgoingReceiverId) cancelTeleportRequest(outgoingReceiverId, playerId);
    });

    isCleanupRegistered = true;
}

registerTprCleanup();

/**
 * Normalizes a raw player name argument while preserving internal spaces.
 *
 * @param {string[]} args - Raw command arguments.
 * @returns {string} Cleaned player name.
 */
function extractPlayerName(args: string[]): string {
    return args
        .join(" ")
        .trim()
        .replace(/^["']|["']$/g, "")
        .replace(/@/g, "")
        .trim();
}

/**
 * Cancels an active teleport request and clears associated maps in O(1) when senderId is known.
 *
 * @param {string} receiverId - Receiver player ID.
 * @param {string} [knownSenderId] - Optional sender ID to avoid scanning outgoingRequests.
 */
function cancelTeleportRequest(receiverId: string, knownSenderId?: string): void {
    const request = pendingRequests.get(receiverId);
    if (!request) return;

    system.clearRun(request.timeoutId);
    pendingRequests.delete(receiverId);

    if (knownSenderId) {
        outgoingRequests.delete(knownSenderId);
        return;
    }

    outgoingRequests.delete(request.sender.id);
}

/**
 * Validates both participants and teleports sender to receiver on accept.
 *
 * @param {Player} receiver - Player accepting the request.
 */
function acceptTeleportRequest(receiver: Player): void {
    const request = pendingRequests.get(receiver.id);
    if (!request) {
        receiver.sendMessage("§2[§7Paradox§2]§o§7 You have no pending teleport requests.");
        return;
    }

    const { sender } = request;
    const receiverRestriction = restrictionManager.checkRestriction(receiver, "tpr", "Utility");
    if (receiverRestriction) {
        receiver.sendMessage(receiverRestriction);
        return;
    }

    if (!sender?.isValid) {
        receiver.sendMessage("§o§c[Paradox] The sender is no longer online.");
        cancelTeleportRequest(receiver.id, sender?.id);
        return;
    }

    const senderRestriction = restrictionManager.checkRestriction(sender, "tpr", "Utility");
    if (senderRestriction) {
        receiver.sendMessage(`§o§c[Paradox] Cannot complete teleport: ${sender.name} is currently restricted.`);
        sender.sendMessage(senderRestriction);
        cancelTeleportRequest(receiver.id, sender.id);
        return;
    }

    const transform = PlayerLocationCache.getTransform(receiver);
    sender.teleport(transform?.location ?? receiver.location, {
        dimension: transform?.dimension ?? receiver.dimension,
    });

    sender.sendMessage(`§2[§7Paradox§2]§o§7 Teleport request accepted. Teleporting to ${receiver.name}§7.`);
    receiver.sendMessage(`§2[§7Paradox§2]§o§7 You accepted the teleport request from ${sender.name}§7.`);
    cancelTeleportRequest(receiver.id, sender.id);
}

/**
 * Denies and clears a pending teleport request.
 *
 * @param {Player} receiver - Player denying the request.
 */
function denyTeleportRequest(receiver: Player): void {
    const request = pendingRequests.get(receiver.id);
    if (!request) {
        receiver.sendMessage("§2[§7Paradox§2]§o§7 You have no pending teleport requests.");
        return;
    }

    const { sender } = request;
    if (sender?.isValid) {
        sender.sendMessage(`§2[§7Paradox§2]§o§7 ${receiver.name}§7 denied your teleport request.`);
    }
    receiver.sendMessage(`§2[§7Paradox§2]§o§7 You denied the teleport request from ${sender?.name ?? "Unknown"}§7.`);
    cancelTeleportRequest(receiver.id, sender?.id);
}

/**
 * Validates and registers a new outgoing teleport request.
 *
 * @param {Player} sender - Requesting player.
 * @param {Player} receiver - Target player.
 * @param {string} prefix - Active command prefix.
 */
function createTeleportRequest(sender: Player, receiver: Player, prefix: string): void {
    if (sender.id === receiver.id) {
        sender.sendMessage("§o§c[Paradox] You cannot send a teleport request to yourself.");
        return;
    }

    if (restrictionManager.checkRestriction(receiver, "tpr", "Utility")) {
        sender.sendMessage(`§o§c[Paradox] Player '${receiver.name}' cannot receive teleport requests right now.`);
        return;
    }

    if (outgoingRequests.has(sender.id)) {
        sender.sendMessage("§o§c[Paradox] You already have a pending outgoing teleport request.");
        return;
    }

    if (pendingRequests.has(receiver.id)) {
        sender.sendMessage(`§2[§7Paradox§2]§o§7 ${receiver.name}§7 is already handling a teleport request.`);
        return;
    }

    const timeoutId = system.runTimeout(() => {
        if (sender.isValid) sender.sendMessage(`§2[§7Paradox§2]§o§7 ${receiver.name}§7 did not respond in time. Teleport request canceled.`);
        if (receiver.isValid) receiver.sendMessage(`§2[§7Paradox§2]§o§7 You did not respond to the teleport request in time. Request canceled.`);
        cancelTeleportRequest(receiver.id, sender.id);
    }, TIMEOUT_SECONDS * TPS);

    pendingRequests.set(receiver.id, { sender, receiver, timeoutId });
    outgoingRequests.set(sender.id, receiver.id);

    sender.sendMessage(`§2[§7Paradox§2]§o§7 Teleport request sent to ${receiver.name}§7.`);
    receiver.sendMessage(`§2[§7Paradox§2]§o§7 ${sender.name}§7 wants to teleport to you. Type ${prefix}§7tpr accept to accept or ${prefix}§7tpr deny to deny.`);
}

/**
 * Represents the tpr command.
 */
export const tprCommand: Command = {
    name: "tpr",
    description: "Send a teleport request to another player.",
    usage: "{prefix}tpr <player | accept | deny | help>",
    examples: [`{prefix}tpr Lucy`, `{prefix}tpr "Dark Knight"`, `{prefix}tpr accept`, `{prefix}tpr deny`],
    category: "Utility",
    securityClearance: 1,
    icon: "textures/blocks/end_portal.png",
    guiInstructions: {
        formType: "ActionFormData",
        title: "Teleport Request",
        description:
            "Manage teleport requests between players.\n\n" +
            "§7• Send a request to teleport to another player.\n" +
            "§7• Accept or deny incoming teleport requests.\n" +
            "§7• Requests automatically expire after 60 seconds.\n" +
            "§7• Cannot be used while imprisoned.\n\n",
        commandOrder: "command-arg",
        actions: [
            {
                name: "Send Teleport Request",
                description: "Send a request to a player",
                icon: "textures/ui/send_icon.png",
                requiredFields: ["PlayerName"],
                generateModalForm: true,
            },
            {
                name: "Accept Teleport Request",
                command: ["accept"],
                icon: "textures/ui/onlineLight.png",
                description: "Accept received request",
            },
            {
                name: "Deny Teleport Request",
                command: ["deny"],
                icon: "textures/gui/newgui/offlineLight.png",
                description: "Deny received request",
            },
        ],
        dynamicFields: [
            {
                type: "dropdown",
                sourceType: "players",
                name: "\nSelect Players Name:",
                requiredFields: ["PlayerName"],
            },
        ],
    },

    /**
     * Executes the tpr command.
     *
     * @param {ChatSendBeforeEvent | undefined} message - The message object.
     * @param {string[]} args - The command arguments.
     */
    execute: (message: ChatSendBeforeEvent | undefined, args: string[] = []): void => {
        if (!message) return;

        const sender = message.sender;
        const prefix = (world.getDynamicProperty("__prefix") as string) ?? ":";
        const subcommand = args[0]?.toLowerCase() ?? "";

        if (subcommand === "") {
            sender.sendMessage(`§o§c[Paradox] Invalid arguments. For help, use ${prefix}§ctpr help.`);
            return;
        }
        if (subcommand === "accept") {
            acceptTeleportRequest(sender);
            return;
        }
        if (subcommand === "deny") {
            denyTeleportRequest(sender);
            return;
        }

        const senderRestriction = restrictionManager.checkRestriction(sender, "tpr", "Utility");
        if (senderRestriction) {
            sender.sendMessage(senderRestriction);
            return;
        }

        const receiverName = extractPlayerName(args);
        const receiver = PlayerCache.getPlayerByName(receiverName);
        if (!receiver) {
            sender.sendMessage(`§o§c[Paradox] Player '${receiverName}§c' not found.`);
            return;
        }

        createTeleportRequest(sender, receiver, prefix);
    },
};
