# evetheodorov

> 项目制作集锦 —— 纯静态零构建，托管于 GitHub Pages，一些日常的 idea，渐进式更新中... 

在线访问：<https://evetheodorov.github.io/>

---

## 页面

| 页面 | 路径 | 简介 |
| --- | --- | --- |
| **首页** | `/` | 可配置全屏开场加载动画（支持跳过与单次会话开关）；`config.js` 驱动的项目跳转索引；页脚协作信息、灵感参考入口与实时站点运行时间统计 |
| **Countdown** | `/countdown/` | 默认倒计时至下一个公历新年零点，实时进度条；支持 `YYYY-MM-DD` 输入/日历选日与 24 小时制 `HH:mm:ss` 分段输入；页脚实时时钟 + 中国传统干支纪年/月/日（含二十四节气）与农历日期；倒计时归零瞬间触发礼花与脉冲动画 |
| **灵感参考** | `/inspirations/` | 从 `config.js` 读取并展示各页面设计、动效与素材资源来源 |
| **Demo 模板** | `/demo/` | 精简三文件样板页面（含统一页头、heading + desc 主体、页脚），用于复制创建新页面 |
| **蓝海导航** | `/site` | 跳转至 <https://evetheodorov.github.io/site/>，个人常用网站汇总导航页 |

---

## 目录结构

```text
├── index.html              # 主页入口
├── favicon.ico             # 网站图标（多尺寸 ICO）
├── assets/
│   ├── config.js           # 整站配置文件（SEO、各页背景图、文案、加载遮罩、运行时间、灵感清单、跳转列表）
│   ├── style.css           # 整站通用样式（字体、1200px 版心、通用页头/返回按钮/Hero/页脚/背景层）与首页样式
│   └── main.js             # 整站通用脚本（SEO 注入、背景图解析、工具函数）与首页逻辑
├── countdown/              # 子页面：倒计时工具
│   ├── index.html
│   ├── style.css
│   └── main.js
├── demo/                   # 新页面模板：复制此目录创建新子页面
│   ├── index.html
│   ├── style.css
│   └── main.js
├── inspirations/           # 子页面：灵感与资源参考
│   ├── index.html
│   ├── style.css
│   └── main.js
└── README.md
```

---

## 配置说明

### 1. `assets/config.js` 统一配置
* `seo`：按 `home` / `countdown` / `inspirations` 配置 `<title>` 与 `<meta name="description">`，由页面 `<body data-page="...">` 自动注入。
* `site.backgroundImage` / `countdown.backgroundImage` / `inspirations.backgroundImage` / `demo.backgroundImage`：均支持配置 **本地相对路径**（如 `"assets/bg.jpg"`）或 **网页图片地址**（如 `"https://..."`），留空则展示默认浅蓝背景。
* `preloader`：控制首页全屏开场动画开关、持续时间与展示文案。
* `site.uptime`：配置站点运行起始时间与前缀。
* `inspirations` / `links`：维护灵感参考卡片与首页项目跳转条目（同时建议保持对应 HTML 中的静态兜底内容同步）。

### 2. 新增子页面步骤
1. 直接复制根目录的 `demo/` 文件夹并重命名为新页面目录（例如 `my-tool/`），内含 `index.html`、`style.css`、`main.js`。
2. 在新页面 `index.html` 的 `<body>` 上将 `data-page="demo"` 改为 `data-page="my-tool"`（保持 `data-root="../"`）。
3. 在 `assets/config.js` 的 `seo`、`my-tool`（含可选 `backgroundImage`）与 `links` 中补充对应配置。

---

## 本地预览

使用 [Live Server](https://github.com/ritwickdey/vscode-live-server-plus-plus) 插件，安装后在 `index.html` 文件右键 `Open with Live Serve` 将会自动在浏览器使用 5050 端口打开页面

---

## 协作信息

Co-created with AI & [xingshi_012](https://github.com/xingshi012)
