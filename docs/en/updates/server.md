---
title: Server Changelog
---

<div class="mc-hero">
<img src="/covers/6_svnews__1.20Banner.webp" alt="Server Changelog" class="hero-cover" width="2000" height="855" decoding="async" />
<div class="mc-hero-overlay">
<h1 class="mc-hero-title">Server Changelog</h1>
<p class="mc-hero-sub">Server Stack, Gameplay Features & Maintenance Logs</p>
</div>
</div>

<div class="mc-note">
<img src="/icons/item__oak_sign.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />
<div>

Tracks server-side updates and events on LifeSci-Craft. **Each version is collapsible, with the newest release at the top.**

</div>
</div>

<div class="mc-head">
<img src="/icons/item__firework_rocket.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />

## Release History

</div>

<details class="version" open>
<summary><span class="mc-t">1.1 — January 1, 2027</span></summary>

- **Core Upgrade**: All sub-servers (Survival, Mirror, Creative) upgraded from **26.3 to 26.4.1**
- **New Features & Improvements**:
  - Launched in-chat **`[i]` item showcase** (paired with Client 1.1)
  - Improved Mirror server experience: start/stop notifications (clickable server-switch prompt, actionbar toast, and chime on ready), live status check, and **auto-shutdown after 30 minutes idle**
  - Replaced whitelist backend with a lightweight custom proxy whitelist — manage whitelists in-game without external permission plugins
- **Bug Fixes**:
  - Fixed unexpected incremental backup failures and improved old backup pruning
  - Fixed missing Chinese tag for the Creative sub-server in cross-server chat
  - Fixed post-upgrade datapack errors and world save quirks (preventing custom gamerules like 1-player sleep from resetting)
- **Network & Maintenance**:
  - Migrated to a new relay server for improved stability and cleaned up legacy relay configs/files
  - Tuned proxy networking and memory allocation, and removed unused web admin plugins and legacy leftovers
  - Routine updates across server mods, MCDR plugins, proxy plugins, and datapacks

</details>

<details class="version">
<summary><span class="mc-t">1.0 — September 20, 2026</span></summary>

- **Official Server Launch**
- Deployed the full Velocity proxy architecture (Survival / Creative / Mirror sub-servers) along with most core special features
- **Note**: Newly added features going forward will note their corresponding server version on the Wiki

</details>
