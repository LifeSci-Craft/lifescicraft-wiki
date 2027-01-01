---
title: 服务器更新动态
---

<div class="mc-hero">
<img src="/covers/6_svnews__1.20Banner.webp" alt="服务器更新动态" class="hero-cover" width="2000" height="855" decoding="async" />
<div class="mc-hero-overlay">
<h1 class="mc-hero-title">服务器更新动态</h1>
<p class="mc-hero-sub">服务端架构、玩法与活动变更记录</p>
</div>
</div>

<div class="mc-note">
<img src="/icons/item__oak_sign.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />
<div>

记录 LifeSci-Craft 服务器端的更新与活动。**每个版本一个折叠块，最新的排在最上面。**

</div>
</div>

<div class="mc-head">
<img src="/icons/item__firework_rocket.png" class="mc-icon" alt="" width="128" height="128" loading="lazy" decoding="async" />

## 更新记录

</div>

<details class="version" open>
<summary><span class="mc-t">1.1 —— 2027 年 1 月 1 日</span></summary>

- **核心版本**：群组全部子服（生存服、镜像服、创造服）由 **26.3 升级至 26.4.1**
- **新增与功能优化**：
  - 正式上线聊天框输入 **`[i]` 展示物品**功能（配合客户端 1.1）
  - 升级镜像服体验：新增启停成功提示（开服就绪附带可点击转服按钮、物品栏上方浮字与提示音）、实时状态查询，并开启**闲置 30 分钟自动关闭**
  - 替换为自研轻量群组白名单，无需再依赖额外权限插件即可在游戏内管理白名单
- **问题修复**：
  - 修复增量备份存档异常失败的问题，并优化旧备份清除逻辑
  - 修复创造服在聊天框中的标注不显示中文的问题
  - 修复升级后部分数据包报错与存档异常（避免单人睡觉等自定义游戏规则失效）
- **网络与维护**：
  - 更换中转服务器（优化连接稳定性），清理旧中转残余参数及文件
  - 优化群组服网络传输与内存配置，清理不再使用的网页管理插件与旧版残留文件
  - 常规服务端模组、MCDR 插件、代理端插件与数据包统一更新至适配版本

</details>

<details class="version">
<summary><span class="mc-t">1.0 —— 2026 年 9 月 20 日</span></summary>

- **服务器正式开启**
- 本服的服务器架构（Velocity 群组 + 生存 / 创造 / 镜像三个子服务器）与大部分特殊功能，都是在这一天上线的
- **说明**：后续新增的特殊功能，会在 Wiki 里**标明所属的服务器版本**，方便大家对照

</details>
