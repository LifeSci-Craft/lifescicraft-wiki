---
title: Server Mods
---

<div class="mc-hero">
<img src="/covers/3_feature__TechnicallyUpdated.webp" alt="Server Mods" class="hero-cover" width="1140" height="565" decoding="async" />
<div class="mc-hero-overlay">
<h1 class="mc-hero-title">Server Mods</h1>
<p class="mc-hero-sub">Carpet, Syncmatica, Simple Voice Chat & 5 More Mod Features</p>
</div>
</div>

<div class="mc-note">
<img src="/icons/item__golden_apple.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />
<div>

This page covers the **mods and server-side plugins** installed on LifeSci-Craft.

Most pair best with the **official client pack** (Syncmatica, Simple Voice Chat, etc.), while pure server-side mods (RankBoard, cross-server chat, etc.) **work seamlessly on vanilla clients too**. Every section explains what it does and how to use it.

For zero-mod server-side datapacks, see [Datapacks](/en/features/datapacks); for MCDR tools, see [MCDR Plugins](/en/features/mcdr).

</div>
</div>

<McExpandAll />

## 1. Carpet (with TIS & GCA Addons)

<details class="mc-section">
<summary><span class="mc-t"><img src="https://minecraft.wiki/images/Red_Carpet_JE1_BE1.png" class="mc-icon" alt="" loading="lazy" decoding="async" />Technical Server Mod Suite</span></summary>

### What It Is

Carpet adds technical tools, performance optimizations, and convenient commands without altering core vanilla gameplay. We also run two extensions: **Carpet TIS Addition** (extra rules, loggers, and debugging utilities) and **Gugle's Carpet Addition (GCA)** (fake player inventory management and QoL utilities).

<figure class="feature-shot">
<img src="/features/carpet_gca.webp" alt="Right-click a fake player to open its inventory directly (GCA)" width="704" height="882" loading="lazy" decoding="async" />
<figcaption>Right-click a fake player to open its inventory directly (GCA)</figcaption>
</figure>

### Features Ready to Use

- **Fake Players `/player` (Carpet + GCA)**: spawn bots to AFK, load chunks, or run mob farms.
  - `/player <name> spawn` spawn　`/player <name> kill` remove
  - `/player <name> use` use held item　`/player <name> attack` continuous attack　`/player <name> stop` stop
  - Right-click any bot to open its inventory (GCA enabled)
  - Bots **auto-restock** consumables automatically (GCA enabled)
- **Coordinate Broadcast `/here` (GCA)**: share your exact coordinates in chat with a Glowing effect; output is compatible with Xaero's Minimap waypoints.
- **Player Pings (GCA)**: type `@ <player>` (gentle arrow-hit ping) or `@@ <player>` (urgent bell chime + center-screen title).
- **Item Frame Pass-Through (GCA)**: right-clicking an item frame interacts with the container behind it (e.g., open a chest through its label frame).
- **Flipping Cactus `flippinCactus` (Carpet)**: right-click stairs, logs, or directional blocks with an empty hand (or cactus) to rotate them.
- **Lag-Free Spawning `lagFreeSpawning` (Carpet)**: smooths mob spawning logic for reliable farm rates.
- **Hopper Counters `hopperCounters` (Carpet)**: measure item rates with `/counter` (permission required).
- **TNT & Redstone Optimizations (Carpet)**: smoother large blasts and complex redstone contraptions.
- **Performance Loggers**: `/log tps` and `/log mobcaps` (permission required).

The **in-game calculator** has moved to an MCDR plugin — see [Commands › MCDR Commands](/en/commands/mcdr).

</details>

## 2. Syncmatica (with Litematica)

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/block__glass.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />Shared Server Schematics</span></summary>

### What It Is

Litematica projects building blueprints directly into the world. Syncmatica lets players **share those schematics directly on the server** so everyone collaborates on the exact same blueprint without passing files around.

<figure class="feature-shot">
<img src="/features/syncmatica.webp" alt="Server schematic list for browsing and downloading shared placements" width="1400" height="900" loading="lazy" decoding="async" />
<figcaption>Server schematic list for browsing and downloading shared placements</figcaption>
</figure>

### How to Use

1. After joining, Litematica's menu displays server sync options
2. **Download shared schematics**: open the **Server Placements** list and download the schematic locally
3. **Upload your own**: in Litematica's **Placements** menu, hold **Shift** on a placement to upload/share it with the server
4. **Loading**: you must be in the same dimension as the placement to render it
5. **Editing**: unlock the shared placement → adjust → lock again to sync changes to everyone

### Resources

- Official Litematica documentation on GitHub (`maruohon/litematica`)

</details>

## 3. Image2Map

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/item__painting.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />Turn Any Image into Pixel Map Art</span></summary>

### What It Is

Renders any image URL onto **vanilla Minecraft maps** that can be framed as wall murals or posters — fully visible even to unmodded vanilla clients.

<figure class="feature-shot">
<img src="/features/image2map.webp" alt="Custom map art created from an image and mounted in item frames" width="1400" height="740" loading="lazy" decoding="async" />
<figcaption>Custom map art created from an image and mounted in item frames</figcaption>
</figure>

### How to Use

1. Copy a **direct URL** to the image
2. Run one of these chat commands:
   - `/image2map preview <imageURL>` — live preview & tuning (recommended)
   - `/image2map create <width> <height> <imageURL>` — generate directly at exact pixel dimensions
3. Inside preview mode:
   - `/dither` toggle dithering for smoother color gradients
   - `/size` check current dimensions　`/size <pixels>` resize
   - `/grid` toggle map grid overlay
   - `/save` save as map items　`/exit` discard without saving

### Large Multi-Tile Maps (> 128×128 px)

- Larger murals are bundled into a single **Bundle** containing all map tiles
- Right-click the **top-left** item frame while holding the bundle to auto-place every tile across walls, floors, or ceilings

### Tips

- Preview your dimensions first to avoid oversized renders
- Mod page: [Image2Map on Modrinth](https://modrinth.com/mod/image2map)

</details>

## 4. QuickShulker

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/item__shulker_shell.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />Open Containers Right from Your Inventory</span></summary>

### What It Is

No need to place shulker boxes down — **open them directly in hand or inside your inventory** for effortless storage management on the go.

Works not only on Shulker Boxes, but also **Crafting Tables, Stonecutters, Ender Chests, Anvils, and Bundles**.

<figure class="feature-shot">
<img src="/features/quickshulker.webp" alt="Opening a shulker box directly without placing it on the ground" width="1400" height="704" loading="lazy" decoding="async" />
<figcaption>Opening a shulker box directly without placing it on the ground</figcaption>
</figure>

### How to Use

- **Press `K`** (default keybind) while holding the container
- **Right-click** while holding it (enabled by default)
- **In inventory**: hover over the container and press `K` or right-click

### Bundle-Style Quick Stashing

- Right-click a shulker box, then right-click an item → **stash** it inside
- Right-click a shulker box, then right-click an empty slot → **pull** an item out
- Hold right-click and drag → **batch** deposit or withdraw

### Tips

- Every interaction mode can be toggled individually via Mod Menu or Numpad `+`
- Keep an eye on free inventory slots while reorganizing to avoid accidental drops
- Mod page: [QuickShulker Multi on Modrinth](https://modrinth.com/mod/quickshulker-multi)

</details>

## 5. RankBoard

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/item__gold_ingot.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />17 Metrics × 5 Time Periods</span></summary>

### What It Is

A pure server-side leaderboard mod tracking player statistics in-game and on the web — **zero client mods required**.

### Metrics & Boards

- Covers 17 statistics across 5 periods: Daily / Weekly / Monthly / Yearly / All-Time
- Vanilla sidebar boards (personal, server-wide, rotating) automatically restore your preference on login
- Companion web portal supports custom date ranges, online filtering, and theme switching

### Common Commands

- `/leaderboard` — open clickable interactive menu (recommended starting point)
- `/leaderboard mine` — view all of your own scores
- `/leaderboard display show all playtime` — pin All-Time Playtime to your sidebar
- `/leaderboard help` — list all commands

### Links

- **Web Leaderboard**: [https://mcrank.pau1am.xyz](https://mcrank.pau1am.xyz)
- Mod page: [RankBoard on Modrinth](https://modrinth.com/mod/rankboard)

</details>

## 6. Simple Voice Chat

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/item__goat_horn.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />3D Positional Proximity Voice Chat</span></summary>

### What It Is

In-game proximity voice chat with **distance falloff and 3D spatial audio**, plus private group channels for talking with teammates anywhere in the world.

<figure class="feature-shot">
<img src="/features/voicechat.webp" alt="Voice chat settings menu opened by pressing V" width="1400" height="788" loading="lazy" decoding="async" />
<figcaption>Voice chat settings menu opened by pressing V</figcaption>
</figure>

### How to Use

1. Press **`V`** in-game to open the Voice Chat menu
2. Select your microphone/output devices, switch between **Push-to-Talk** and **Voice Activation**, test audio, or mute/deafen
3. Nearby players (default ~48 blocks) hear you spatially; a speaker icon appears above talking players
4. For long-distance voice → **create a group** (optional password) or run `/voicechat invite <player>`
5. Adjust individual player volumes right inside the menu

### Quick Troubleshooting

- **"Not connected / Voice unavailable"**: make sure you're running the latest official QQ group client; if it persists, ask staff to check the server voice UDP port
- **Others can't hear you**: verify the selected input device and OS microphone permissions for Minecraft
- **Choppy audio**: usually caused by network jitter; try wired headphones or notify staff

### Info

- Runs over an independent UDP channel without impacting game ticks
- Mod page: [Simple Voice Chat on Modrinth](https://modrinth.com/plugin/simple-voice-chat)

</details>

## 7. Cross-Server Chat (ChatHub)

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/item__oak_sign.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />Real-Time Sync Across All 3 Sub-Servers</span></summary>

### What It Is

Installed on the Velocity proxy, ChatHub **bridges chat messages across Survival, Creative, and Mirror in real time** so everyone can stay in touch no matter which sub-server they are on.

### What You'll See

- Every message carries a **sub-server tag** so you know where each player is (e.g., `[Survival] Steve: Anyone up for mining?`)
- Join, leave, and server-switch events broadcast across the network (e.g., `[Survival] ➟ [Creative]`)

### Commands

- `/chathub list` — list online players across **all sub-servers**
- `/chathub msg <player> <message>` — private message a player on any sub-server

### Info

- Works automatically out of the box with zero client setup
- Prefer talking only with nearby teammates? Use Simple Voice Chat (Section 6)

</details>

## 8. WorldEdit (Creative Only)

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/item__wooden_axe.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />Bulk Building Toolkit</span></summary>

### What It Is

An exclusive mass-editing toolkit on the Creative sub-server for filling, replacing, copying, pasting, and sculpting large builds dramatically faster.

### Getting Started

1. Run `//wand` to receive the selection wand (wooden axe by default)
2. **Left-click** corner 1 and **Right-click** corner 2 to define a region
   - Or use `//pos1` / `//pos2` at your feet, and `//hpos1` / `//hpos2` at your crosshair

### Common Commands

- `//set <block>` — fill selection (e.g. `//set stone`, `//set oak_planks`)
- `//replace <from> <to>` — replace blocks in selection
- `//copy` / `//paste` — copy & paste (`//paste -a` skips air blocks)
- `//walls` / `//hollow` / `//sphere` / `//cyl` — generate walls, hollow boxes, spheres, cylinders
- `//schem save <name>` / `//schem load <name>` — save & load schematics
- `//brush sphere <block>` — terrain painting brush
- `//undo` / `//redo` — undo & redo (**your best friend after a misclick!**)

### Notes

- Available exclusively on Creative (see [Commands › Basic Commands](/en/commands/basic) to switch)
- Huge edits can spike TPS — use `//limit <blocks>` to set a safety cap
- Official docs: [worldedit.enginehub.org](https://worldedit.enginehub.org/en/latest/)

</details>
