---
title: MCDR Plugins
---

<div class="mc-hero">
<img src="/covers/overview.webp" alt="MCDR Plugins" class="hero-cover" width="1170" height="500" decoding="async" />
<div class="mc-hero-overlay">
<h1 class="mc-hero-title">MCDR Plugins</h1>
<p class="mc-hero-sub">Calculator, Server Info & Day Count Utilities</p>
</div>
</div>

<div class="mc-note">
<img src="/icons/block__command_block_side.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />
<div>

LifeSci-Craft is managed by **MCDR (MCDReforged)** — running alongside the server to provide utility plugins and Mirror server lifecycle controls.

This page introduces **what each plugin does**; see [Commands › MCDR Commands](/en/commands/mcdr) for full command syntax.

</div>
</div>

<McExpandAll />

## 1. AdvancedCalculator

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/block__redstone_torch.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />In-Chat Multi-Purpose Calculator</span></summary>

### What It Is

Do math directly in Minecraft chat without alt-tabbing. Beyond expressions, it also provides two Minecraft-specific converters:

- **Item ↔ Stack Conversion**: instantly convert item counts into shulker boxes, stacks, and loose items (and back)
- **RGB ↔ Hex Color Conversion**: handy for map art, sign colors, and resource packs

### How to Use

Type commands starting with `!!calc` in chat:

- `!!calc 1+1` evaluate expressions
- `!!calc item 1794` convert item count to boxes / stacks / items
- `!!calc color 255 0 255` convert RGB & Hex

👉 Full command table: [Commands › MCDR Commands](/en/commands/mcdr)

</details>

## 2. Server Info

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/item__spyglass.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />Check Host Health at a Glance</span></summary>

### What It Is

Inspect live server metrics right inside chat:

- **Runtime Environment**: OS, Python, and Java versions
- **Live Load**: CPU utilization and memory usage
- **World Size**: disk footprint of tracked worlds

### Why It's Useful

If the game feels sluggish, run `!!info` to quickly tell whether the **host is under load** or it's **your own network connection**.

👉 Full command reference: [Commands › MCDR Commands](/en/commands/mcdr)

</details>

## 3. DayCount NBT

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/item__clock_00.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />How Long Has the World Been Alive?</span></summary>

### What It Is

Displays how many **days the server has been running** — great for milestones and anniversaries.

### How to Use

Type `!!day` or `!!days` in chat.

### Good to Know

By default, it calculates days from **actual world play duration** in the save file rather than calendar dates — so rollbacks adjust the counter accordingly, giving a truer measure of shared time spent in the world.

👉 Full command reference: [Commands › MCDR Commands](/en/commands/mcdr)

</details>
