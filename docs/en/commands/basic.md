---
title: Basic Commands
---

<div class="mc-hero">
<img src="/covers/4_command__ExplorationUpdate.webp" alt="Basic Commands" class="hero-cover" width="2000" height="848" decoding="async" />
<div class="mc-hero-overlay">
<h1 class="mc-hero-title">Basic Commands</h1>
<p class="mc-hero-sub">Server Switching & Carpet Commands Starting with /</p>
</div>
</div>

<div class="mc-note">
<img src="/icons/block__command_block_front.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />
<div>

Lists commands **starting with `/`**: proxy server switching and Carpet commands open to all players. Enter them directly in chat.

For MCDR plugin commands starting with `!!`, see [MCDR Commands](/en/commands/mcdr).

</div>
</div>

## Sub-Server Switching

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/item__ender_pearl.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />Moving Between the 3 Sub-Servers</span></summary>

- **Default login spawns you in Survival**: there is **no hub/lobby**
- `/server Survival` — switch to Survival
- `/server Creative` — switch to Creative
- `/server Mirror` — switch to Mirror (**stopped by default**; start it first via [MCDR Commands](/en/commands/mcdr))
- **No teleport commands** (no `/home`, `/tpa`, `/spawn`) — plan your Nether hubs and travel routes!

</details>

## Server Commands (Carpet)

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/block__command_block_front.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />Open to All Players</span></summary>

The following Carpet commands are enabled for every player in chat.

**Fake Players `/player`**

- `/player <name> spawn` spawn a bot　`/player <name> kill` remove it
- `/player <name> use` use held item　`/player <name> attack` continuous attack
- `/player <name> stop` stop current action　`/player <name> drop` drop held item
- `/player <name> jump` jump　`/player <name> mount` mount nearby entity
- Bots **auto-restock** automatically; **right-click a bot** to open its inventory directly

**Fake Player Etiquette**

- Intended for **technical contraptions** that require **chunk loading** or **repetitive actions** (mob farms, auto-fishers, etc.)
- **Always remove bots when done** (`/player <name> kill`) so idle bots don't waste server resources
- **Never spam bots maliciously** — doing so is treated as griefing under [Server Rules › Enforcement](/en/guide/rules)

**Location & Pings**

- `/here` — broadcast your current coordinates to the server and apply Glowing (formatted for Xaero's Minimap waypoints)
- `@ <player>` — gentle ping with an arrow-hit chime
- `@@ <player>` — **urgent ping** with a bell sound and centered title alert
- Meant for waking AFK teammates — please **do not spam** to annoy others

**Further Reading**

- See [Special Features › Carpet](/en/features/mods) for full mod details and extras

</details>
