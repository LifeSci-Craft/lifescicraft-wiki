---
title: Datapacks
---

<div class="mc-hero">
<img src="/covers/misc.webp" alt="Datapacks" class="hero-cover" width="1140" height="565" decoding="async" />
<div class="mc-hero-overlay">
<h1 class="mc-hero-title">Datapacks</h1>
<p class="mc-hero-sub">5 Pure Server-Side Enhancements Ready Out of the Box</p>
</div>
</div>

<div class="mc-note">
<img src="/icons/item__bundle.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />
<div>

This page introduces the **datapacks** loaded on LifeSci-Craft — they run 100% server-side with **zero client mods required**.

For mod-based features, see [Server Mods](/en/features/mods).

</div>
</div>

<McExpandAll />

## 1. Custom Player Head Crafting (Survival Only)

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/head__wither_skeleton_face.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />Custom Server Datapack</span></summary>

### What It Is

A custom-built datapack that converts a **Wither Skeleton Skull** into any player's head — great for statues, trophy walls, and interior decoration.

### How to Use

1. Take a **Book and Quill**, set the **title to the desired Minecraft username** (case-sensitive), and **sign** it
2. Drop both the **Written Book** and a **Wither Skeleton Skull** together on the ground (press `Q`)
3. They fuse into that player's head

### Tips

- Misspelled or nonexistent usernames produce a default skin head
- Each craft consumes 1 Wither Skeleton Skull + 1 Written Book

</details>

## 2. Weapon Racks (Survival Only)

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/item__iron_sword.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />Display Your Tools & Weapons</span></summary>

### What It Is

Give your favorite tools and weapons a proper display stand instead of hiding them in chests — holds up to 2 items on the floor or 1 on walls, with customizable poses.

<figure class="feature-shot">
<img src="/features/racks.webp" alt="Weapon racks displaying tools and weapons" width="1400" height="736" loading="lazy" decoding="async" />
<figcaption>Weapon racks displaying tools and weapons</figcaption>
</figure>

### How to Use

1. **Craft**: 2 Sticks + 3 Planks (any wood) → Weapon Rack
2. **Place**: right-click a floor or wall while holding the rack
3. **Mount**: right-click the rack while holding an eligible item
4. **Retrieve**: right-click with an empty main hand
5. **Change Pose**: Sneak + Right-click to cycle angles (6 floor poses, 4 wall poses)

### Supported Items

- Floor racks: Axes, Hoes, Pickaxes, Shovels, Swords, Fishing Rods, Carrot/Warped Fungus on a Stick, Mace, Spear
- Wall racks: all of the above plus Bows, Crossbows, Tridents, Shields, Shears, Brushes, Spyglasses

### Tips

- Enchantments and custom item names are preserved intact
- First-time crafting of a wood type fetches its skin online; if it shows as a default player head, restart your client
- Modrinth page: [Racks](https://modrinth.com/project/racks)

</details>

## 3. Better Hanging Signs (Survival Only)

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/item__oak_hanging_sign.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />Mount Items on Hanging Signs</span></summary>

### What It Is

Go beyond plain text on hanging signs — mount items right onto them for shop signs, directional markers, and memory walls.

<figure class="feature-shot">
<img src="/features/hangsigns.webp" alt="Item frames mounted directly on hanging signs" width="1400" height="501" loading="lazy" decoding="async" />
<figcaption>Item frames mounted directly on hanging signs</figcaption>
</figure>

### How to Use

- Place a regular **Item Frame** or **Glow Item Frame** directly onto a hanging sign, then put any item inside
- Compatible with any resource pack with zero setup

### Tips

- Use a **Glow Item Frame** so your shop icon stays bright at night
- Modrinth page: [Better Hanging Signs](https://modrinth.com/datapack/better-hanging-signs)

</details>

## 4. Better Armour Stands (Survival Only)

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/item__armor_stand.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />Pose, Resize & Sculpt Armor Stands</span></summary>

### What It Is

The classic Gamemode 4 module allowing full posing, arm toggles, resizing, invisibility, and detailed armor-stand statues right in Survival.

### How to Use

1. Write command keywords into a **Book and Quill** (**one keyword per page**; multiple pages apply together)
2. Right-click an armor stand while holding the book to apply
   - **No need to sign** the book; pages containing extra text beyond a keyword are ignored

### Common Keywords

- `arms` toggle arms　`base` toggle base plate
- `size` toggle small/normal　`gravity` toggle gravity
- `visible` toggle invisibility　`turn` toggle slow rotation
- `lock` / `unlock` lock or unlock interaction
- `pose` enter interactive posing (right-click a limb, move mouse to angle, sneak to snap to grid, right-click again to finish)
- `move` adjust position　`rotate` rotate facing　`flip` flip pose　`mirror` mirror pose
- `copy` / `paste` copy & paste poses (with an armor stand in offhand)
- `equip` equip offhand item onto selected slot
- `default` reset pose (sneak to reset selected limb only)

### Tips

- All armor stands spawn with arms enabled by default
- Hold a book containing `visible` or `unlock` to highlight nearby invisible/locked stands
- Walk away or unequip the book mid-edit to cancel changes
- Official Wiki: [Better Armour Stands](https://wiki.gm4.co/Better_Armor_Stands)

</details>

## 5. Better Item Frames

<details class="mc-section">
<summary><span class="mc-t"><img src="/icons/block__glass.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />Invisible & Rotation-Locked Frames</span></summary>

### What It Is

A KawaMood datapack letting you make normal or glow item frames **invisible** and **lock item rotation** right in Survival — ideal for clean decor, displays, and map walls.

### How to Use

- **Turn Invisible**: hold **Shears** in main hand and **Sneak + Right-click** an item frame
- **Restore Visibility**: break & replace the frame, or **Sneak + Right-click** with a **Brush**
- **Lock Rotation**: hold a **Glass Pane** in main hand and **Sneak + Right-click** — consumes 1 glass pane and prevents accidental rotation (items can still be swapped; break & replace to unlock)

### Tips

- Shears and Brushes take durability damage and respect the Unbreaking enchantment
- Locking requires a **Glass Pane**, not a full Glass Block
- Modrinth page: [Better Item Frames](https://modrinth.com/datapack/kawamood-better-item-frames)

</details>
