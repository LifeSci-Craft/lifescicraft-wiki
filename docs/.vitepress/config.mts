import { defineConfig } from 'vitepress'

export default defineConfig({
  title: 'LifeSci-Craft',
  description: 'LifeSci-Craft 服务器 Wiki — 玩法说明、服务器规则与常见问题',
  // ⚠ 部署路径，两种情况二选一，配错会导致 CSS 与图片全部 404：
  //   · 已绑自定义域名（wiki.pau1am.xyz）→ '/'   ← 当前设置
  //   · 走默认 GitHub Pages 地址（lifesci-craft.github.io/lifescicraft-wiki/）→ 改成 '/lifescicraft-wiki/'
  base: '/',
  cleanUrls: true,
  lastUpdated: true,

  head: [
    ['link', { rel: 'icon', href: '/icons/item__knowledge_book.png' }],
    ['link', { rel: 'preload', href: '/fonts/fusion-pixel-12px-title.woff2', as: 'font', type: 'font/woff2', crossorigin: '' }],
    ['meta', { name: 'theme-color', content: '#2f6f4f' }],
    // 站点公开可见，但不希望被搜索引擎收录
    ['meta', { name: 'robots', content: 'noindex, nofollow' }],
  ],

  locales: {
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      title: 'LifeSci-Craft',
      description: 'LifeSci-Craft 服务器 Wiki — 玩法说明、服务器规则与常见问题',
      themeConfig: {
        siteTitle: 'LifeSci-Craft Wiki',
        nav: [],
        sidebar: [
          {
            text: '开始游玩',
            items: [
              { text: 'Wiki 主页', link: '/' },
              { text: '新玩家指南', link: '/guide/newbie' },
              { text: '服务器规则', link: '/guide/rules' },
            ],
          },
          {
            text: '游戏内功能',
            items: [
              {
                text: '特殊功能',
                link: '/features/',
                collapsed: false,
                items: [
                  { text: 'Mod 功能', link: '/features/mods' },
                  { text: '数据包功能', link: '/features/datapacks' },
                  { text: 'MCDR 插件', link: '/features/mcdr' },
                ],
              },
              {
                text: '常用指令',
                link: '/commands',
                collapsed: false,
                items: [
                  { text: '基础指令', link: '/commands/basic' },
                  { text: 'MCDR 相关命令', link: '/commands/mcdr' },
                ],
              },
            ],
          },
          {
            text: '帮助与动态',
            items: [
              { text: '常见问题 FAQ', link: '/guide/faq' },
              { text: '服务器更新动态', link: '/updates/server' },
              { text: '客户端更新动态', link: '/updates/client' },
            ],
          },
          {
            text: '其他',
            items: [{ text: '相关链接', link: '/links' }],
          },
        ],
        outline: { level: [2, 2], label: '本页目录' },
        docFooter: { prev: '上一篇', next: '下一篇' },
        returnToTopLabel: '回到顶部',
        sidebarMenuLabel: '目录',
        darkModeSwitchLabel: '主题',
        lightModeSwitchTitle: '切换到浅色模式',
        darkModeSwitchTitle: '切换到深色模式',
        lastUpdated: { text: '最后更新于' },
        footer: {
          message: 'LifeSci-Craft 邀请制原版生存社区 · 信息有误请联系管理组修订',
          copyright: '非 Minecraft 官方产品，未经 Mojang 或 Microsoft 认可或与其相关联。',
        },
      },
    },
    en: {
      label: 'English',
      lang: 'en-US',
      link: '/en/',
      title: 'LifeSci-Craft',
      description: 'LifeSci-Craft Server Wiki — Getting Started, Rules, Features, Commands & Updates',
      themeConfig: {
        siteTitle: 'LifeSci-Craft Wiki',
        nav: [],
        sidebar: [
          {
            text: 'Getting Started',
            items: [
              { text: 'Wiki Home', link: '/en/' },
              { text: 'New Player Guide', link: '/en/guide/newbie' },
              { text: 'Server Rules', link: '/en/guide/rules' },
            ],
          },
          {
            text: 'In-Game Features',
            items: [
              {
                text: 'Special Features',
                link: '/en/features/',
                collapsed: false,
                items: [
                  { text: 'Server Mods', link: '/en/features/mods' },
                  { text: 'Datapacks', link: '/en/features/datapacks' },
                  { text: 'MCDR Plugins', link: '/en/features/mcdr' },
                ],
              },
              {
                text: 'Commands',
                link: '/en/commands',
                collapsed: false,
                items: [
                  { text: 'Basic Commands', link: '/en/commands/basic' },
                  { text: 'MCDR Commands', link: '/en/commands/mcdr' },
                ],
              },
            ],
          },
          {
            text: 'Help & Updates',
            items: [
              { text: 'FAQ', link: '/en/guide/faq' },
              { text: 'Server Changelog', link: '/en/updates/server' },
              { text: 'Client Changelog', link: '/en/updates/client' },
            ],
          },
          {
            text: 'More',
            items: [{ text: 'Links', link: '/en/links' }],
          },
        ],
        outline: { level: [2, 2], label: 'On this page' },
        docFooter: { prev: 'Previous page', next: 'Next page' },
        returnToTopLabel: 'Return to top',
        sidebarMenuLabel: 'Menu',
        darkModeSwitchLabel: 'Appearance',
        lightModeSwitchTitle: 'Switch to light mode',
        darkModeSwitchTitle: 'Switch to dark mode',
        lastUpdated: { text: 'Last updated' },
        footer: {
          message: 'LifeSci-Craft Invite-Only Vanilla Survival Community · Contact staff for corrections',
          copyright: 'NOT AN OFFICIAL MINECRAFT PRODUCT. NOT APPROVED BY OR ASSOCIATED WITH MOJANG OR MICROSOFT.',
        },
      },
    },
  },

  themeConfig: {
    logo: '/icons/item__knowledge_book.png',
    siteTitle: 'LifeSci-Craft Wiki',

    // 顶部快捷导航已由左侧栏完整覆盖，此处留空以腾出空间放置唱片机音乐播放器
    nav: [],

    /*
     * 本页目录只收 h2（切勿改为 [2, 3]，避免把折叠块内的 h3 收入目录导致高亮错乱）。
     */
    outline: { level: [2, 2], label: '本页目录' },

    search: {
      provider: 'local',
      options: {
        locales: {
          root: {
            translations: {
              button: {
                buttonText: '搜索文档',
                buttonAriaLabel: '搜索文档',
              },
              modal: {
                noResultsText: '无法找到相关结果',
                resetButtonTitle: '清除查询条件',
                footer: {
                  selectText: '选择',
                  navigateText: '切换',
                  closeText: '关闭',
                },
              },
            },
          },
          en: {
            translations: {
              button: {
                buttonText: 'Search',
                buttonAriaLabel: 'Search docs',
              },
              modal: {
                noResultsText: 'No results found',
                resetButtonTitle: 'Reset search',
                footer: {
                  selectText: 'Select',
                  navigateText: 'Navigate',
                  closeText: 'Close',
                },
              },
            },
          },
        },
      },
    },
  },
})
