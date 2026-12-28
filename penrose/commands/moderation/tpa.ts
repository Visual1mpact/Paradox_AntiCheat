import { Player, ChatSendBeforeEvent } from "@minecraft/server";
import { Command } from "../../classes/core/command-handler";
import { PlayerCache } from "../../classes/cache/player-cache";
import { PlayerLocationCache } from "../../classes/cache/player-location-cache";

interface Vec3 {
    readonly x: number;
    readonly y: number;
    readonly z: number;
}

type ParsedTpaAction = { readonly kind: "player"; readonly source: Player; readonly destination: Player } | { readonly kind: "coords"; readonly player: Player; readonly location: Vec3 };

interface FlagAccumulator {
    sourceTokens: string[];
    destTokens: string[];
    coordTokens: string[];
    activeFlag: "source" | "dest" | "coords" | undefined;
}

const SOURCE_FLAGS = new Set(["-s", "--source", "--from"]);
const DEST_FLAGS = new Set(["-d", "--dest", "--destination", "--to"]);
const COORD_FLAGS = new Set(["-c", "--coords", "--xyz"]);

/**
 * Strips outer quotes and stray '@' characters without altering internal spaces.
 *
 * @param {string} value - Raw token.
 * @returns {string} Cleaned token.
 */
function cleanToken(value: string): string {
    return value
        .trim()
        .replace(/^["']|["']$/g, "")
        .replace(/@/g, "")
        .trim();
}

/**
 * Tokenizes arguments while respecting double/single-quoted multi-word names.
 *
 * @param {readonly string[]} args - Raw argument list.
 * @returns {string[]} Tokenized strings.
 */
function tokenizeArgs(args: readonly string[]): string[] {
    const joined = args.join(" ").trim();
    if (!joined) return [];

    const tokens: string[] = [];
    const pattern = /"([^"]+)"|'([^']+)'|(\S+)/g;
    let match: RegExpExecArray | null;

    while ((match = pattern.exec(joined)) !== null) {
        const token = cleanToken(match[1] ?? match[2] ?? match[3] ?? "");
        if (token) tokens.push(token);
    }

    return tokens;
}

/**
 * Parses three numeric coordinate strings into a Vec3.
 *
 * @param {string[]} values - Candidate X, Y, Z tokens.
 * @returns {Vec3 | undefined} Valid coordinates or undefined.
 */
function parseVec3(values: string[]): Vec3 | undefined {
    if (values.length !== 3) return undefined;

    const x = Number(values[0]);
    const y = Number(values[1]);
    const z = Number(values[2]);

    if (!Number.isFinite(x) || !Number.isFinite(y) || !Number.isFinite(z)) return undefined;
    return { x, y, z };
}

/**
 * Resolves an online player by name in O(1) via PlayerCache.
 *
 * @param {string[]} tokens - Name tokens.
 * @returns {Player | undefined} Valid online player.
 */
function resolvePlayer(tokens: string[]): Player | undefined {
    const name = tokens.join(" ").trim();
    if (!name) return undefined;

    const player = PlayerCache.getPlayerByName(name);
    return player?.isValid ? player : undefined;
}

/**
 * Consumes a single token into the flag accumulator.
 *
 * @param {FlagAccumulator} state - Mutable parser state.
 * @param {string} token - Current token.
 * @returns {boolean} True if token was recognized as a flag.
 */
function applyFlagToken(state: FlagAccumulator, token: string): boolean {
    const lower = token.toLowerCase();
    if (SOURCE_FLAGS.has(lower)) {
        state.activeFlag = "source";
        return true;
    }
    if (DEST_FLAGS.has(lower)) {
        state.activeFlag = "dest";
        return true;
    }
    if (COORD_FLAGS.has(lower)) {
        state.activeFlag = "coords";
        return true;
    }
    return false;
}

/**
 * Parses strictly flag-based TPA syntax (-s/--source, -d/--dest, -c/--coords).
 *
 * @param {readonly string[]} tokens - Tokenized arguments.
 * @returns {ParsedTpaAction | undefined} Resolved action, or undefined if flags/targets are invalid.
 */
function parseFlaggedTpa(tokens: readonly string[]): ParsedTpaAction | undefined {
    const state: FlagAccumulator = { sourceTokens: [], destTokens: [], coordTokens: [], activeFlag: undefined };
    let usedFlags = false;

    for (const token of tokens) {
        if (applyFlagToken(state, token)) {
            usedFlags = true;
            continue;
        }
        if (state.activeFlag === "source") state.sourceTokens.push(token);
        else if (state.activeFlag === "dest") state.destTokens.push(token);
        else if (state.activeFlag === "coords") state.coordTokens.push(token);
    }

    if (!usedFlags) return undefined;

    const source = resolvePlayer(state.sourceTokens);
    if (!source) return undefined;

    const coords = parseVec3(state.coordTokens);
    if (coords) return { kind: "coords", player: source, location: coords };

    const destination = resolvePlayer(state.destTokens);
    if (!destination) return undefined;

    return { kind: "player", source, destination };
}

/**
 * Executes player-to-player teleportation.
 *
 * @param {ChatSendBeforeEvent} message - Command message context.
 * @param {Player} source - Player being teleported.
 * @param {Player} destination - Target player.
 */
function executePlayerTeleport(message: ChatSendBeforeEvent, source: Player, destination: Player): void {
    const transform = PlayerLocationCache.getTransform(destination);
    const result = source.tryTeleport(transform?.location ?? destination.location, {
        dimension: transform?.dimension ?? destination.dimension,
        rotation: transform?.rotation ?? destination.getRotation(),
        facingLocation: destination.getViewDirection(),
        checkForBlocks: true,
        keepVelocity: false,
    });

    if (!result) {
        message.sender.sendMessage("§o§c[Paradox] Unable to teleport. Please try again.");
        return;
    }

    message.sender.sendMessage(`§2[§7Paradox§2]§o§7 Teleported '${source.name}§7' to '${destination.name}§7'.`);
}

/**
 * Executes coordinate teleportation for a player.
 *
 * @param {ChatSendBeforeEvent} message - Command message context.
 * @param {Player} target - Target player.
 * @param {Vec3} location - Grid coordinates.
 */
function executeCoordinateTeleport(message: ChatSendBeforeEvent, target: Player, location: Vec3): void {
    const result = target.tryTeleport(location, {
        checkForBlocks: true,
        keepVelocity: false,
    });

    if (!result) {
        message.sender.sendMessage("§o§c[Paradox] Unable to teleport to destination coordinates. Check for obstructive blocks.");
        return;
    }

    message.sender.sendMessage(`§2[§7Paradox§2]§o§7 Teleported '${target.name}§7' to X: ${location.x}, Y: ${location.y}, Z: ${location.z}.`);
}

/**
 * Represents the tpa command with strictly enforced flag syntax.
 */
export const tpaCommand: Command = {
    name: "tpa",
    description: "Assistance to teleport a player to another player or directly to grid coordinates.",
    usage: "{prefix}tpa -s <player> (-d <player> | -c <x y z>)",
    examples: [`{prefix}tpa -s "Dark Knight" -d "Red Fox"`, `{prefix}tpa -s Dark Knight -d Red Fox`, `{prefix}tpa -s "Dark Knight" -c 100 64 -200`],
    category: "Moderation",
    securityClearance: 3,
    icon: "textures/blocks/end_portal.png",
    guiInstructions: {
        formType: "ActionFormData",
        title: "Teleport Assistance (TPA)",
        description:
            "Administratively relocate one player directly to another player or specific grid coordinates.\n\n" +
            "§7• Teleport to Player: Relocates the source player directly to the target player.\n" +
            "§7• Teleport to Coordinates: Relocates the source player directly to explicit X, Y, Z coordinates.\n" +
            "§7• Synchronizes dimension, rotation, and view direction when targeting players.\n" +
            "§7• Includes safety checks to prevent teleporting into solid blocks.\n\n",
        commandOrder: "command-arg",
        actions: [
            {
                name: "Teleport to Player",
                command: ["-s", "-d"],
                description: "Choose source (-s) and destination (-d) players.",
                requiredFields: ["sourcePlayer", "destPlayer"],
                generateModalForm: true,
                icon: "textures/ui/icon_multiplayer.png",
            },
            {
                name: "Teleport to Coordinates",
                command: ["-s", "-c"],
                description: "Choose source player (-s) and target X, Y, Z grid coordinates (-c).",
                requiredFields: ["sourcePlayer", "coordX", "coordY", "coordZ"],
                generateModalForm: true,
                icon: "textures/items/compass_item.png",
            },
        ],
        dynamicFields: [
            {
                name: "\nSource Player:",
                arg: "-s",
                type: "dropdown",
                sourceType: "players",
                requiredFields: ["sourcePlayer"],
            },
            {
                name: "\nDestination Player:",
                arg: "-d",
                type: "dropdown",
                sourceType: "players",
                requiredFields: ["destPlayer"],
            },
            {
                name: "\nX Coordinate:",
                arg: "-c",
                type: "text",
                requiredFields: ["coordX"],
            },
            {
                name: "\nY Coordinate:",
                type: "text",
                requiredFields: ["coordY"],
            },
            {
                name: "\nZ Coordinate:",
                type: "text",
                requiredFields: ["coordZ"],
            },
        ],
    },

    /**
     * Executes the tpa command.
     *
     * @param {ChatSendBeforeEvent | undefined} message - The message object.
     * @param {string[]} args - The command arguments.
     */
    execute: (message?: ChatSendBeforeEvent, args: string[] = []): void => {
        if (!message) return;

        const action = parseFlaggedTpa(tokenizeArgs(args));
        if (!action) {
            message.sender.sendMessage("§o§c[Paradox] Invalid arguments. Use -s <player> -d <player> or -s <player> -c <x y z>.");
            return;
        }

        if (action.kind === "coords") {
            executeCoordinateTeleport(message, action.player, action.location);
            return;
        }

        executePlayerTeleport(message, action.source, action.destination);
    },
};
