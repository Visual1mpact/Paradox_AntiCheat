<img src="Media\paradox-header.png" alt="Paradox AntiCheat Logo"> </img>

?> This documentation could change with any version. Be sure to check it periodically for updates.

---

## allowlist
### At A Glance
The `allowlist` command allows administrators to manage a list of players who are permitted to join the server. Players on the allowlist bypass certain automated protections and can be explicitly permitted to connect.

?> Required Clearance Level To Execute: `3`

> Usage: ":allowlist <add|remove|list|disable> <player>"  
> Example: :allowlist add Steve  
> Example: :allowlist remove Steve  
> Example: :allowlist list  
> Example: :allowlist disable  

### **Options**
- `add <player>`: Adds a player to the allowlist.  
  - If the player is already on the allowlist, a message will notify you that they are already listed.
- `remove <player>`: Removes a player from the allowlist.  
  - If the player is not on the allowlist, a message will notify you that they are not listed.
- `list`: Displays all players currently on the allowlist.  
  - If no players are listed, a message will indicate that the allowlist is empty.
- `disable`: Disables the allowlist and clears all stored players.

### **Behavior & Notes**
- Player names are **case-sensitive** when being added or removed.
- The allowlist **can be cleared entirely** using the `disable` option.
- Players on the allowlist are stored along with the ID of the administrator who added them.
- When no players are on the allowlist, the `list` option reports it as empty.
- The command provides **informative feedback** in all scenarios, including:
  - Adding a player already listed.
  - Removing a player not listed.
  - Disabling or clearing the allowlist.
- Input player names are sanitized to remove `@` symbols automatically.

---

## ban
### At A Glance
The `ban` command is used to ban a player from the server, with an optional reason. It can also list all currently banned players. This command is vital for maintaining server security and enforcing rules.

?> Required Clearance Level To Execute: `3`

> Usage: ":ban [ -t | --target <player> ] [ -r | --reason <reason> ] [ -l | --list ]"  
> Example: :ban -t Steve Bob -r Inappropriate Behavior  
> Example: :ban -l  

### **Options**
- `-t | --target <player>`: Specifies the player to ban.
- `-r | --reason <reason>`: Optionally provides a reason for the ban.
- `-l | --list`: Displays all currently banned players.

### **Notes**
- Multiple-word player names are supported and should be enclosed in quotes if needed.
- If no reason is provided, the default reason `"No reason provided."` is used.
- Players on the whitelist **cannot be banned**.
- Players with **Level-4 security clearance** cannot be banned.
- If the target player is online, they will be immediately kicked from the server.
- If the target player is offline, the ban will be stored and applied when they next attempt to join.
- Player names are **case-sensitive**.

### **Examples**
- Ban a single player with a reason:  
  `:ban -t Steve -r Griefing`  

- Ban multiple players at once:  
  `:ban -t "Steve Bob" -r Inappropriate Behavior`  

- List all banned players:  
  `:ban -l`

---

## command
### At A Glance
The `command` command enables or disables other commands dynamically. This allows administrators to manage active commands without restarting the server.

?> Required Clearance Level To Execute: `4`

> Usage: ":command [ enable | disable ] <commandName1> [commandName2] ..."  
> Example: :command disable kick ban  
> Example: :command enable kick ban  

### **Options**
- `enable`: Activates one or more previously disabled commands.
- `disable`: Deactivates one or more active commands.
- `<commandName(s)>`: Specifies the commands to enable or disable, space-separated.

### **Notes**
- The `:command` command itself cannot be disabled.
- Use the `disable` option with caution to avoid disabling critical commands.
- The command registry updates dynamically, reflecting real-time changes.

---

## deop
### At A Glance
The `deop` command revokes **Paradox-Op (Level-4)** permissions from a player, reducing their security clearance to **Level 1**. This allows administrators to manage who has full administrative access on the server.

?> Required Clearance Level To Execute: `4`

> Usage: ":deop <player>"  
> Example: :deop Pete9xi  

### **Behavior & Notes**
- **Host Protection:** The **Paradox Host** cannot be removed from the Level-4 security clearance list by anyone other than themselves. Attempts to do so will be denied.
- **Online Players:**  
  - If the target player is online, their **dynamic security clearance property is updated to Level 1**.  
  - They are removed from the Level-4 tracker and the security clearance list.
- **Offline Players:**  
  - If the player is offline, their entry is removed from the stored security clearance list by name.
- **Validation Messages:**  
  - If the player does not exist in the Level-4 list, the command will notify the executor.  
  - If no player name is provided, the command will request a valid player name.
- **Input Sanitization:** Player names are automatically cleaned to remove `@` symbols.
- **Use Cases:** This command is useful for revoking full administrative privileges, especially when an administrator should no longer have high-level access.

---

## despawn
### At A Glance
The `despawn` command removes entities from the world, either **all entities** or a **specific entity type**, helping to manage entity populations and improve server performance.

?> Required Clearance Level To Execute: `3`

> Usage: ":despawn <entity_type | all>"  
> Example: :despawn all  
> Example: :despawn iron_golem  
> Example: :despawn help  

### **Behavior & Notes**
- **All Entities:** Using `all` will despawn every entity except players.  
- **Specific Entities:** Specifying an `entity_type` will despawn only entities of that type.
- **Protected Entities:**  
  - Entities that are **tamed** (e.g., pets) are **not removed**.  
  - Entities with a **custom name** (`nameTag`) are preserved.  
- **Reporting:** The command reports the **type and count** of entities that were successfully removed.  
- **Input Sanitization:** Player-supplied entity type names are cleaned of `@` symbols.

---

## flags
### At A Glance
The `flags` command allows administrators to inspect, filter, or clear recorded anti-cheat violation logs for players. Detections logged across all Paradox modules are stored in a centralized database, automatically stacking repeated violations within a short window to conserve log clarity.

?> Required Clearance Level To Execute: `4`

> Usage: "{prefix}flags <player> [clear] OR {prefix}flags clearall"  
> Example: `{prefix}flags Steve`  
> Example: `{prefix}flags Steve clear`  
> Example: `{prefix}flags clearall`  

### **Options**
- `<player>`: Displays the total violation count and the 10 most recent timestamped anti-cheat flags for a specific player.
- `<player> clear`: Purges all violation flag records for the specified player from the database.
- `clearall`: Completely resets and clears all anti-cheat violation logs across the entire database.

### **Behavior & Notes**
- **Online & Offline Lookup:**  
  - Resolves active online players directly from the server list.
  - Performs case-insensitive fallback lookups across saved database entries for offline players while preserving original gamertags.
- **Automated Stacking:** Repeated violations of the same detection type within a 10-second window are stacked into a single log entry with an incremented count.
- **Output Breakdown:** Displays total recorded flags along with a breakdown of recent violations, including timestamp, date, flag category (e.g., `Fly`, `KillAura`, `AutoClicker`), iteration count, and contextual details.
- **GUI Integration:** Fully accessible through the Paradox GUI, featuring dynamic dropdown selection for active online players, manual text fields for offline tag lookups, and clear record actions.

---

## freeze
### At A Glance
The `freeze` command allows administrators to **lock a player in place** by imprisoning them in a temporary structure and applying status effects. This is useful for investigating potential issues, controlling disruptive players, or handling suspicious activity. The command acts as a **toggle**, allowing the player to be released later.

?> Required Clearance Level To Execute: `3`

> Usage: ":freeze <player>"  
> Example: :freeze Pete9xi  

### **Behavior & Notes**
- **Prison Construction:**  
  - The command generates a temporary prison made of **bedrock** around the player, sized 5×4×5 blocks.  
  - The player is teleported to the center of this prison, at a high Y-level (default `y=200`) to prevent escape.
- **Freezing Effects:**  
  - The player receives **Weakness** for an extended duration (`amplifier: 255`) to disable combat actions.  
  - Player movement and camera controls are disabled if possible.
- **Toggle Behavior:**  
  - Running the command on a **non-imprisoned player** will imprison them.  
  - Running the command on an **already imprisoned player** will release them, remove the prison blocks, restore movement and camera, and remove status effects.
- **Dynamic Properties:**  
  - Player's **original location** and **dimension** are stored to safely return them after release.  
  - The prison location is tracked to enable safe removal of blocks.
- **Bots & Edge Cases:**  
  - Players that fail to freeze (e.g., bots or invalid entities) are still placed in the prison.
- **Protection:**  
  - Only the executing administrator can freeze/unfreeze players.  
  - Player name input is sanitized by removing `@` characters.

---

## guiitem
### At A Glance
The `guiitem` command allows administrators to set or clear a specific item used to open the Paradox GUI. When a player uses (right-clicks or long-presses) the configured item, the administrative GUI will open.

?> Required Clearance Level To Execute: `4`

### **How It Works**
- **Set Item:** Define a specific Minecraft item ID (e.g., `minecraft:compass`) to trigger the GUI.
- **Clear Item:** Disable the item-based GUI trigger.
- **Usage:** Once set, any player holding and using the item will trigger the GUI opening process.

> Usage: ":guiitem [itemId | clear]"
> Example: :guiitem minecraft:compass
> Example: :guiitem clear

### **Actions**
1. **Set Trigger Item** – Configure the item ID.
2. **Clear Trigger Item** – Remove the item-based trigger.

### **Notes**
- The item ID must include a valid namespace (e.g., `minecraft:`).
- Standard Bedrock item IDs use lowercase.
- This trigger is active for any player using the item, though the GUI itself remains protected by security clearance.

---

## kick
### At A Glance
The `kick` command removes a player from the server, optionally providing a reason. It is useful for addressing disruptive behavior or enforcing server rules.

?> Required Clearance Level To Execute: `3`

> Usage: ":kick [ -t | --target <player> ] [ -r | --reason <reason> ]"  
> Example: :kick -t Pete9xi -r Spamming Chat  
> Example: :kick --target "Some Player" --reason "Griefing"  

### **Behavior & Notes**
- **Target Player:**  
  - Use `-t` or `--target` to specify the player to kick.  
  - Player names can include spaces; quotes are supported if needed.
- **Kick Reason:**  
  - Use `-r` or `--reason` to provide an optional reason for the kick.  
  - Default message is `"Farewell"` if no reason is supplied.
- **Execution Details:**  
  - The command finds the player using the **PlayerCache**.  
  - If the player is valid, it executes the `kick` command with a formatted message including the **executor name** and **reason**.  
  - If the player cannot be found or is invalid, the sender is notified.
- **Message Feedback:**  
  - Confirms to the administrator whether the player was successfully kicked.

---

## gui
### At A Glance
The `gui` command opens an interactive administrative menu for the player, filtered according to their security clearance. It simplifies server management by providing a visual interface for commands, actions, and dynamic input forms.

?> Required Clearance Level To Execute: `1`

> Usage: ":gui"  
> Example: :gui  

### **Behavior & Notes**
- **Main Menu:** Displays accessible command categories based on the player's security clearance. Categories may include:
  - Moderation
  - Utility
  - Modules
- **Category Menu:** Selecting a category shows all commands within that category.
- **Command Actions:** Each command may have multiple actions or require dynamic input.
- **Dynamic Fields:**  
  - Players can be selected via dropdowns populated from online players.
  - Entities can be selected from existing world entities.
  - Text fields and toggle options are supported for command arguments.
- **Execution:**  
  - Commands are executed in the background once the player completes the form.
  - Arguments are parsed from dynamic fields and merged with static command arguments according to the command's specified order.
- **Navigation:**  
  - "Back" buttons are provided to return to previous menus.
  - Canceled or busy interactions reopen the main menu.

---

## lockdown
### At A Glance
The `lockdown` command toggles server lockdown, preventing non-exempt players from remaining on or joining the server. It is useful during maintenance, active forensics, or automated network rate-limit security incidents.

?> Required Clearance Level To Execute: `4`

> Usage: ":lockdown [optional]"  
> Example: :lockdown  

### **Behavior & Notes**
- **Lockdown Activation:**  
  - Immediately kicks all currently connected non-exempt players via `enforceLockdown()`.
  - Sets the world dynamic property (`lockdown_b`) to `true` to track the lockdown state across world reloads.
  - Subscribes the `handlePlayerSpawn` listener to the `playerSpawn` event to kick any incoming join attempts.
  - Can be triggered automatically by anti-cheat modules (e.g., `rate-limit-module` detecting packet flood anomalies).
- **Lockdown Deactivation:**
  - Sets the `lockdown_b` world property to `false`.
  - Unsubscribes the `handlePlayerSpawn` listener from the `playerSpawn` event.
  - Sends a confirmation message to the executor.
- **Kick Reason:**
  - Disconnected players are informed: `"Under Maintenance! Sorry for the inconvenience."`
- **Exemption Rules:**
  - Both the designated system host (verified via `paradoxOPSEC` world data) and players holding `securityClearance === 4` are entirely exempt from lockdown restrictions.

---

## modstate
### At A Glance
The `modstate` command allows administrators to bulk-enable or bulk-disable all registered Paradox protection checks and utility modules at once.

?> Required Clearance Level To Execute: `4`

> Usage: "{prefix}modstate [ enable | disable ]"  
> Example: {prefix}modstate enable  
> Example: {prefix}modstate disable  

### **Options**
- `enable`: Activates and starts all Paradox protection checks and utility modules instantly, saving their state to the database.
- `disable`: Stops and deactivates all running Paradox module listeners and updates database records.

### **Behavior & Notes**
- **Settings Preservation**: Custom settings, configurations, and timers associated with individual modules are preserved in the database when toggling states.
- **State Check**: Modules already in the target state (e.g., trying to enable a module that is already enabled) are automatically skipped.
- **Feedback Summary**: Displays a real-time message confirming the exact number of modules whose state was modified, or notifies the administrator if all modules are already in the target state.
- **GUI Integration**: Accessible through the Paradox ActionFormData interface with dedicated one-click actions for bulk enabling and disabling.

---

## modules
### At A Glance
The `modules` command displays the status of all registered modules, including whether they are enabled or disabled, and lists the specific settings for each module.

?> Required Clearance Level To Execute: `4`

> Usage: ":modules [optional]"  
> Example: :modules  

### **Behavior & Notes**
- **Module Status:**  
  Each module shows whether it is **ENABLED** or **DISABLED**.
- **Settings:**  
  - If a module has configurable settings, each setting is listed under the module in a tree format.
  - Setting names are converted to Title Case for readability.
- **Module Filtering:**  
  - Only modules with corresponding registered commands are displayed.
- **Dynamic Mapping:**  
  - Each internal module key (e.g., `afkCheck_b`) is mapped to its command name (e.g., `afk`) for clarity.
- **Example Display Format:**  
    
    ├─Afk: ENABLED
    │ ├─Timeout: 300
    │ └─KickOnIdle: true
    └─AutoClicker: DISABLED

---

## mute
### At A Glance
The `mute` command allows administrators to toggle a player's ability to send chat messages. This is a crucial tool for managing disruptive chat behavior without resorting to more severe actions like kicking or banning. Muted players can still execute commands but are prevented from sending public chat messages.

?> Required Clearance Level To Execute: `3`

> Usage: "{prefix}mute <player>"  
> Example: `{prefix}mute Steve`  
> Example: `{prefix}mute "Steve Bob"`  
> Example: `{prefix}mute help`  

### **Behavior & Notes**
- **Toggle Functionality:**
  - Executing `:mute` on a player who is not currently muted will mute them.
  - Executing `:mute` on a player who is already muted will unmute them.
- **Chat Restriction:**
  - Muted players will have their chat messages cancelled and will receive a notification that they are muted when they attempt to speak.
  - They can still use commands.
- **Security Protection:**
  - Players with **Level 4 security clearance** cannot be muted by other players, nor can they mute themselves. This prevents accidental self-silencing and maintains the integrity of high-level administrative roles.
- **Feedback Messages:**
  - The command sender receives confirmation of the mute/unmute action.
  - The target player receives a message informing them of their mute status change.
- **Player Lookup:**
  - Supports single or multi-word player names. Quotes are optional for names containing spaces.
  - If the target player is not found or is invalid, the sender is notified.
- **GUI Integration:**
  - The command is accessible via the in-game GUI, allowing for easy selection of a target player to toggle their mute status.

### **Examples**
- Mute a player:
  `:mute PlayerName`
- Unmute a player:
  `:mute PlayerName`
- Mute a player with spaces in their name:
  `:mute "Another Player"`

---

## op
### At A Glance
The `op` command manages **Paradox Level-4 Security Clearance**, granting administrative privileges within the Paradox security system.

?> Required Clearance Level To Execute: `4`

### Initial Setup and Security
When Paradox is first installed, no host exists.  
The **first player with server operator privileges** who executes `:op` initializes the Paradox system and becomes the **Paradox Host**.

If a player without server operator privileges attempts to run `:op` before a host exists, the command will be denied.

Once the host is established, **only the host can grant additional Level-4 administrators**.

### Security Clearance Levels
- **Level 4**: Paradox-Op status, granting full administrative control.

### `:op`
Running `:op` without arguments attempts to grant **Level-4 security clearance to yourself**.

If no host exists yet, and the executing player has **server operator privileges**, they will become the **Paradox Host**.

> Usage: ":op"  
> Example: :op  

### `:op <player>`
Grants Level-4 Paradox security clearance to the specified player.

?> Only the **Paradox Host** may grant additional Level-4 administrators.

> Usage: ":op <player>"  
> Example: :op Pete9xi  

### `:op list`
Displays all players who currently have **Level-4 Paradox security clearance**, including the current host.

> Usage: ":op list"  
> Example: :op list  

### Notes
- The Paradox Host is the **only authority capable of granting new Level-4 administrators**.
- The host must have **server operator permissions** when initializing the system.
- Player names may contain spaces and may be quoted when necessary.
- Level-4 administrators are stored using their **player runtime IDs** to prevent impersonation.

---

## opsec
### At A Glance
The `opsec` command allows administrators to modify a player's security clearance level, adjusting their permissions and access rights.

?> Required Clearance Level To Execute: `4`

### **Levels of Clearance**
- **Level 1**: Basic permissions (regular players).
- **Level 2**: Enhanced permissions (trusted members).
- **Level 3**: Advanced permissions (senior moderators).
- **Level 4**: Paradox-Op status (full administrative privileges).

> Usage: ":opsec <player> <clearance>"  
> Example: :opsec tim123 3  

---

## prefix
### At A Glance
The `prefix` command allows administrators to change the command prefix used on the server. This prefix is what players type before any command to execute it.

?> Required Clearance Level To Execute: `4`

> Usage: ":prefix [new_prefix]"  
> Example: :prefix @@  
> Example: :prefix $  
> Example: :prefix ::  

### **Behavior & Rules**
- **Maximum Length:** The prefix is limited to **2 characters**.
- **Restricted Characters:** The prefix **cannot** contain:
  - Forward slash `/`
  - Section sign `§`
- **Feedback Messages:**  
  - If successful: `Prefix updated to: <newPrefix>`
  - If unchanged: `Prefix is already "<newPrefix>"`
  - If invalid characters: `Prefix cannot include the forward slash or section sign characters.`
  - If no prefix provided: `No new prefix provided.`

---

## punish
### At A Glance
The `punish` command removes items from a player’s inventory, equipment, and/or ender chest. This command acts as a disciplinary tool for administrators to enforce rules or correct behavior.

?> Required Clearance Level To Execute: `4`

> Usage: ":punish <player> [ --inventory | -i ] [ --equipment | -e ] [ --enderchest | -ec ]"  
> Example: :punish PlayerName  
> Example: :punish "Player Name" --inventory  
> Example: :punish PlayerName -i  
> Example: :punish PlayerName --equipment  
> Example: :punish PlayerName -e  
> Example: :punish PlayerName --enderchest  
> Example: :punish PlayerName -ec  
> Example: :punish "Player Name" --inventory --equipment --enderchest  
> Example: :punish "Player Name" -i -e -ec  
> Example: :punish help  

### **Behavior & Rules**
- **Flags:**
  - `--inventory` / `-i` — Wipes the player’s main inventory.
  - `--equipment` / `-e` — Clears the player’s armor and held items.
  - `--enderchest` / `-ec` — Removes all items from the player’s ender chest.
- **Default Behavior:**  
  - If no flags are provided, the command **wipes all three**: inventory, equipment, and ender chest.
- **Player Lookup:**  
  - Accepts multi-word player names. Quotes around names are optional but recommended for names with spaces.
- **Feedback Messages:**  
  - Success: `Punished "<PlayerName>"!`  
  - Failure: `Failed to punish "<PlayerName>"! Please try again.`

---

## rename
### At A Glance
The `rename` command allows administrators to assign a custom alias to a player. This alias overrides the player's name in chat and can optionally be displayed in their overhead nametag.

?> Required Clearance Level To Execute: `4`

> Usage: ":rename <player> <newName> [--ui | -u] [--reset]"  
> Example: :rename Steve CaptainSteve --ui  
> Example: :rename Steve OrdinarySteve  
> Example: :rename Steve --reset  

### **Options**
- `<player>`: Specifies the target player.
- `<newName>`: The alias to be assigned.
- `--ui | -u`: Toggles whether the alias should appear in the overhead nametag.
- `--reset`: Clears the alias and restores the player's original identity.

### **Behavior & Notes**
- **Chat Priority**: Paradox chat channels prioritize the alias over the player's native name once set.
- **UI Display**: If the UI flag is used, the alias is shown above the player's head, integrated with their current chat rank.
- **Persistence**: Aliases are stored as dynamic properties on the player and persist across sessions until reset.
- **Administrative Control**: Only Level 4 administrators can modify player identities to prevent abuse.
- **Identity Integrity**: Internal moderation logs and spoof checks continue to track the player's unique ID, ensuring accountability even when an alias is active.

---

## setclearance
### At A Glance
The `setclearance` command allows administrators to dynamically alter the security clearance level required to execute a base command or specific sub-arguments. Dynamic dynamic properties ensure updated security settings persist across world reloads.

?> Required Clearance Level To Execute: `4`

> Usage: "{prefix}setclearance <commandName[.subArg]> <level 1-4>"  
> Example: {prefix}setclearance fly 3  
> Example: {prefix}setclearance landclaim.delete 2  
> Example: {prefix}setclearance ban 4  

### **Options**
- `<commandName>`: Updates the base security clearance level for the entire command.
- `<commandName.subArg>`: Targets a specific sub-argument (e.g., `landclaim.delete`) to enforce finer-grained access control.
- `<level 1-4>`: Assigns the required clearance level needed to execute the target command or sub-argument.

### **Behavior & Notes**
- **Persistence:** Security modifications are saved directly into world dynamic properties (`cmd_clearance_<name>` for base commands and `cmd_argsec_<name>` for sub-arguments) and reloaded automatically upon server start.
- **Sub-Argument Overrides:** Modifying a sub-argument security level (e.g., `landclaim.config`) overrides access for that specific sub-action without altering the main command's clearance.
- **Input Validation:** Enforces clearance levels between `1` and `4`. The command validates whether the target command exists before committing changes.
- **GUI Integration:** Fully operational within the Paradox ModalFormData interface with input fields for command targets and dropdown selection for clearance levels.

---

## tpa
### At A Glance
The `tpa` command allows administrators to teleport a player to another player or to specific grid coordinates using explicit flags. It supports multi-word player names (with or without quotes), validates destination coordinates, and checks for obstructive blocks.

?> Required Clearance Level To Execute: `3`

> Usage: ":tpa -s <player> ( -d <player> | -c <x y z> )"  
> Example: :tpa -s "Dark Knight" -d "Red Fox"  
> Example: :tpa -s Dark Knight -d Red Fox  
> Example: :tpa -s "Dark Knight" -c 100 64 -200

### **Flags**
- `-s | --source | --from <player>`: Specifies the source player to teleport.
- `-d | --dest | --destination | --to <player>`: Specifies the destination player.
- `-c | --coords | --xyz <x y z>`: Specifies target X, Y, Z grid coordinates.

### **Behavior & Rules**
- **Flags Required:** Positional syntax without flags is no longer accepted; you must specify a source flag and either a destination flag or coordinates flag.
- **Multi-Word Names:** Supports single- and double-quoted names (e.g., `"Dark Knight"`) as well as unquoted space-separated names when delimited by flags.
- **Teleportation Logic:**
  - **Player Destination:** Teleports the source player to the destination player's cached or current location, synchronizing dimension, rotation, and view direction.
  - **Coordinate Destination:** Teleports the source player directly to the specified X, Y, Z coordinates.
  - Both modes run block-safety checks and reset velocity upon arrival.
- **Feedback Messages:**
  - Success (Player): `Teleported '<source>' to '<destination>'.`
  - Success (Coordinates): `Teleported '<player>' to X: <x>, Y: <y>, Z: <z>.`
  - Failure (Block Obstruction): `Unable to teleport to destination coordinates. Check for obstructive blocks.`
  - Failure (General): `Unable to teleport. Please try again.`
  - Invalid Arguments: `Invalid arguments. Use -s <player> -d <player> or -s <player> -c <x y z>.`

---

## unban
### At A Glance
The `unban` command lifts a ban from a player, allowing them to rejoin the server. Supports both local and global bans.

?> Required Clearance Level To Execute: `3`

> Usage: ":unban <player> [ --global | -g ]"  
> Example: :unban Steve  
> Example: :unban Steve --global  

### **Behavior & Rules**
- **Player Selection:**
  - Accepts single or multi-word player names.
  - Quotes are optional if the name contains spaces.
- **Ban Lists:**
  - **Local ban**: Stored in the server’s local `banlistDB`.
  - **Global ban**: Stored in the `globalBannedPlayers` dynamic property.
- **Flags:**
  - `--global` or `-g`: Removes the player from the global ban list instead of local.
- **Feedback Messages:**
  - Success: `Player "<PlayerName>" has been unbanned from the local/global ban list.`
  - Failure: `Player "<PlayerName>" is not in the local/global ban list.`
  - Invalid input: `Please provide a valid player name.`
  - Retrieval errors: `Failed to retrieve the ban list. Please contact an admin.`

---

## vanish
### At A Glance
The `vanish` command allows a player to become invisible, enabling them to monitor the server discreetly.

?> Required Clearance Level To Execute: `2`

### **How It Works**
- Sets the player’s **game mode to Spectator**, making them invisible to others.
- Automatically backs up the previous game mode so it can be restored when vanish is disabled.
- Can be applied to yourself or another player (with proper clearance).

> Usage: ":vanish <player>"  
> Example: :vanish Pete9xi  
> Example: :vanish "Player Name"  
> Example: :vanish  

### **Behavior & Rules**
- **Target Selection:**
  - If a player name is provided, the command targets that player.
  - If no player name is provided, defaults to the command sender.
  - Supports multi-word player names with or without quotes.
- **Toggling:**
  - If the target is not in Spectator mode, vanish is enabled.
  - If the target is already in Spectator mode, their previous game mode is restored.
- **Feedback Messages:**
  - Success (enabled): `Vanish enabled!`
  - Success (disabled): `Vanish disabled!`
  - Failure (player not found): `Player "<PlayerName>" not found.`

---

## warn
### At A Glance
The `warn` command is used to track player infractions. It serves as a middle ground between verbal warnings and formal bans.

?> Required Clearance Level To Execute: `3` (Level 4 to clear)

> Usage: ":warn <add|list|clear> <player> [reason]"
> Example: `:warn add Steve Spamming`

### **Behavior & Notes**
- **Automated Escalation:** 
  - If a player receives **3 warnings**, the system will automatically kick them and prevent them from rejoining until their warnings are cleared by a Level 4 admin.
- **Persistence:**
  - Warnings are stored in the Paradox database and persist even if the player leaves and rejoins.
- **Clearance Restrictions:**
  - Level 3 moderators can add and list warnings.
  - Only Level 4 administrators can use the `clear` action to reset a player's warning count.
- **GUI Selection:**
  - The GUI supports separate workflows for **Online Players** (dropdown selection) and **Offline Players** (manual text input) to ensure reliable UI interaction.

### **Actions**
1. **add** – Records a new warning against the player.
2. **list** – Displays the history of warnings for the specified player.
3. **clear** – Deletes all warnings for the player.

---

## whitelist
### At A Glance
The `whitelist` command allows administrators to manage the server whitelist by adding or removing players, or viewing all whitelisted players.

?> Required Clearance Level To Execute: `3`

### **How It Works**
- Automatically checks a player’s device when they join to ensure it meets minimum requirements.
- Prevents players with incompatible settings (e.g., render distance too low or too high) from joining.
- Primarily used to block bots or unauthorized clients from connecting. 
- Works with bots (like ThirdEye on Discord) if explicitly whitelisted.

> Usage: ":whitelist <add|remove|list> <player>"  
> Example: :whitelist add Pete9xi  
> Example: :whitelist remove Pete9xi  
> Example: :whitelist list  

### **Actions**
1. **Add Player** – Adds a player to the whitelist.
2. **Remove Player** – Removes a player from the whitelist.
3. **List Players** – Shows all currently whitelisted players.

### **Notes**
- Player names are **case-sensitive**.
- When adding a bot, ensure it is whitelisted before it attempts to join, otherwise it will be blocked.
- The whitelist can be managed via GUI or command line.
