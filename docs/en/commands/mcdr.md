---
title: MCDR Commands
---

<div class="mc-hero">
<img src="/covers/4_command__ExplorationUpdate.webp" alt="MCDR Commands" class="hero-cover" width="2000" height="848" decoding="async" />
<div class="mc-hero-overlay">
<h1 class="mc-hero-title">MCDR Commands</h1>
<p class="mc-hero-sub">Calculator, Server Info & Mirror Controls Starting with !!</p>
</div>
</div>

<div class="mc-note">
<img src="/icons/block__command_block_side.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />
<div>

Lists commands provided by **MCDR plugins**. They begin with **two exclamation marks `!!`** (**not `/`**) and are entered directly in in-game chat.

For feature overviews, see [Special Features › MCDR Plugins](/en/features/mcdr).

</div>
</div>

<McExpandAll />

## AdvancedCalculator

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/block__redstone_torch.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />Math, Stack Conversion & Color Conversion</span></summary>

**All Commands** (type in chat starting with `!!calc`)

| Command | Purpose | Example & Output |
| --- | --- | --- |
| `!!calc <expr>` | Evaluate math expression | `!!calc 1+1` → `1+1=2` |
| `!!calc item <count>` | Item count → Shulkers / Stacks / Items | `!!calc item 1794` → `1 box 1 stack 2 items` |
| `!!calc item <boxes> <stacks> <items>` | Stacks → Total item count | `!!calc item 1 10 32` → `2400 items` |
| `!!calc color <R> <G> <B>` | Decimal RGB → Hex | `!!calc color 255 0 255` → `(255, 0, 255) → #FF00FF` |
| `!!calc color <#hex>` | Hex → Decimal RGB | `!!calc color #00FF00` → `#00FF00 → (0, 255, 0)` |
| `!!calc` | Show built-in plugin help | — |

**Notes**

- Supports standard math functions and constants (`sin`, `cos`, `sqrt`, `log`, `pi`, `e`, etc.)
- 1 box = 1 **Shulker Box** (27 stacks); 1 stack = 64 items
- Great for redstone timings, material counts, build math, and color picking

</details>

## Server Info

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/item__spyglass.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />Check Live Host Health</span></summary>

`!!info` displays real-time server metrics:

- **Environment**: OS version, Python version, Java version
- **Live Load**: CPU usage and memory consumption
- **World Size**: disk space used by tracked world folders

**Tip**

- Whenever you notice lag, run `!!info` to tell **high server load** apart from **local network latency**, and include the output when reporting issues

</details>

## DayCount NBT

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/item__clock_00.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />How Many Days Has the Server Run?</span></summary>

- `!!day` or `!!days` → outputs how many days the server has been running

**Notes**

- Calculated from **actual world play duration** rather than wall-clock calendar days
- If the world ever rolls back, the count adjusts with the save — making it a truer measure of shared playtime

</details>

## Mirror Server Control

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/block__glass.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />Stopped by Default — Start On Demand</span></summary>

The Mirror server is an **isolated clone** of the Survival world for safely testing builds, redstone contraptions, and destructive experiments without touching Survival.

It is **stopped by default** and started manually in chat (see [Server Rules › Mirror Server Rules](/en/guide/rules)).

1. `!!msr sync` — clone the current Survival world into Mirror (**stop Mirror before syncing**)
2. `!!msr start` — start the Mirror server
3. `/server Mirror` — join the Mirror server
4. `!!msr stop` — stop Mirror once you're done (requires RCON)

**All Commands**

- `!!msr help` — show command help
- `!!msr status` — check Mirror state (Unknown / Stopped / Starting / Running / Stopping)
- `!!msr sync` — sync Survival world to Mirror
- `!!msr start` — start Mirror server
- `!!msr stop` — stop Mirror server (requires RCON)
- `!!msr reload` — reload plugin config
- `!!msr init` — initialize Mirror server (staff only)

**Important**

- `!!msr sync` **overwrites** the Mirror world with Survival — make sure nothing important is left in Mirror first
- Changes made in Mirror **never** carry back to Survival
- Contact staff if you see a missing permission error

</details>
