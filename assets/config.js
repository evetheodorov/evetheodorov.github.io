/**
 * 整站配置文件 (JSON 风格的 JS 配置对象)
 * ------------------------------------------------------------
 * 统一管理所有页面的 SEO、文案、背景图（支持本地相对路径与网页 URL）、
 * 开场加载动画、页脚运行时间与页面跳转清单。
 */
window.SITE_CONFIG = {
  /* ==========================================================================
     1. 页面 SEO 配置 (Title & Description)
     与各页面 <body data-page="..."> 对应
     ========================================================================== */
  "seo": {
    "home": {
      "title": "evetheodorov · 项目制作集锦",
      "description": "项目制作集锦，这里会存放一些日常的 idea，渐进式更新中..."
    },
    "countdown": {
      "title": "倒计时工具 | evetheodorov Countdown",
      "description": "倒计时工具，默认展示距离新的一年的倒计时，也可以自由选择倒计时时间。"
    },
    "inspirations": {
      "title": "灵感参考 | evetheodorov Inspirations",
      "description": "记录制作 evetheodorov 各页面过程中参考或使用的互联网资源。"
    },
    "demo": {
      "title": "Demo | evetheodorov",
      "description": "这是一个 demo 页面，用来复制创建新页面使用"
    }
  },

  /* ==========================================================================
     2. 首页站点配置 (Homepage)
     ========================================================================== */
  "site": {
    "name": "evetheodorov",
    "topLeft": "Hello world!",
    "topRight": "你好世界！",
    "headline": "evetheodorov",
    "subtitle": "项目制作集锦",
    "description": "这里会存放一些日常的 idea，渐进式更新中...",
    /* 支持本地相对路径（如 "assets/home-bg.jpg"）或网页图片地址（如 "https://..."），留空则使用默认浅蓝渐变背景 */
    "backgroundImage": "",

    /* 页脚协作与外链配置 */
    "collaborator": {
      "prefix": "Co-created with AI & ",
      "name": "xingshi_012",
      "url": "https://github.com/xingshi012",
      "repoLabel": "GitHub",
      "repoUrl": "https://github.com/evetheodorov/evetheodorov.github.io",
      "inspirationsLabel": "灵感参考",
      "inspirationsHref": "./inspirations/",
      "inspirationsNewTab": true
    },

    /* 页脚站点运行时间统计 */
    "uptime": {
      "enabled": true,
      "prefix": "本站已运行 ",
      "startTime": "2026-12-06 12:30:00"
    }
  },

  /* ==========================================================================
     3. 首页全屏开场加载遮罩配置 (Preloader)
     ========================================================================== */
  "preloader": {
    "enabled": true,
    "oncePerSession": false,
    "minDurationMs": 1400,
    "topLeft": "LOADING",
    "skipText": "SKIP →",
    "brand": "Hello World",
    "message": "即将与 evetheodorov 相见",
    "percentRightText": "SPACE"
  },

  /* ==========================================================================
     4. Countdown 子页面配置 (/countdown/)
     ========================================================================== */
  "countdown": {
    "headerTag": "COUNTDOWN",
    /* 支持本地相对路径（如 "assets/countdown-bg.jpg"）或网页图片地址（如 "https://..."） */
    "backgroundImage": "https://github.com/evetheodorov/images/blob/main/countdown/countdown-bg.webp?raw=true"
  },

  /* ==========================================================================
     5. Inspirations 子页面配置 (/inspirations/)
     ========================================================================== */
  "inspirations": {
    "headerTag": "REFERENCES",
    "title": "灵感参考",
    "subtitle": "记录制作 evetheodorov 各页面过程中参考或使用的互联网资源",
    /* 支持本地相对路径或网页图片地址，留空则使用默认浅蓝渐变背景 */
    "backgroundImage": "",
    "noticePrefix": "以上列举了使用到的互联网资源，如有侵权，请联系 ",
    "contactEmail": "evetheodorov@gmail.com",
    "noticeSuffix": " 删除",
    "items": [
      {
        "index": "01",
        "name": "Liquid Glass",
        "url": "https://liquid-glass.ybouane.com/",
        "displayUrl": "liquid-glass.ybouane.com",
        "appliedTo": "Liquid Glass Effort",
        "note": "参考了此网站的通透液态玻璃质感、边缘高光折射与大圆角卡片层次，使用在 /countdown 页面"
      },
      {
        "index": "02",
        "name": "Countdown 背景图",
        "url": "https://pixabay.com/photos/boat-ocean-nature-sea-fishing-boat-10467526/",
        "displayUrl": "pixabay.com/photos/boat-ocean-nature-sea-fishing-boat-10467526/",
        "appliedTo": "Background image",
        "note": "使用了 Pixpay 站的这张图片做 /countdown 页面的背景"
      },
      {
        "index": "03",
        "name": "Xingshi Blog",
        "url": "https://xingshi.blog/",
        "displayUrl": "xingshi.blog/",
        "appliedTo": "Font",
        "note": "字体参考自己的博客网站"
      },
      {
        "index": "04",
        "name": "Google Antigravity",
        "url": "https://antigravity.google/",
        "displayUrl": "antigravity.googleg/",
        "appliedTo": "IDE",
        "note": "编码的 IDE"
      }
    ]
  },

  /* ==========================================================================
     6. Demo 子页面配置 (/demo/ 新页面复制模板)
     ========================================================================== */
  "demo": {
    "headerTag": "DEMO",
    "heading": "demo",
    "desc": "这是一个 demo 页面，用来复制创建新页面使用",
    /* 支持本地相对路径或网页图片地址，留空则使用默认浅蓝渐变背景 */
    "backgroundImage": "",
    "footerLeft": "evetheodorov template",
    "footerRight": "evetheodorov / demo"
  },

  /* ==========================================================================
     7. 首页项目跳转清单 (Directory Links)
     ========================================================================== */
  "links": [
    {
      "index": "01",
      "title": "Countdown",
      "pathText": "/countdown",
      "description": "倒计时工具，默认展示距离新的一年的倒计时，也可以自由选择倒计时时间",
      "href": "./countdown/",
      "newTab": true
    },
    {
      "index": "02",
      "title": "蓝海导航",
      "pathText": "/site",
      "description": "个人常用网站汇总导航页",
      "href": "https://evetheodorov.github.io/site/",
      "newTab": true
    },
    {
      "index": "03",
      "title": "Demo",
      "pathText": "/demo",
      "description": "这是一个 demo 页面，用来复制创建新页面使用",
      "href": "./demo/",
      "newTab": true
    }
  ]
};
