# MyTSA Admin Vue3 Iframe

[![Deploy static site to GitHub Pages](https://github.com/initearth/mytsa-admin-vue3-iframe/actions/workflows/deploy.yml/badge.svg)](https://github.com/initearth/mytsa-admin-vue3-iframe/actions/workflows/deploy.yml)

**在线演示：https://initearth.github.io/mytsa-admin-vue3-iframe**

演示账号：`admin` / `123456`

一个基于 Vue 3 + Vite + layui 的后台管理模板。主框架使用 Vue 3 构建，业务页面保持纯 layui HTML，通过 iframe 嵌入，并由父页面统一注入主题。

## 特性

- Vue 3 管理主框架，Vite 构建，产物输出到 `dist/`
- 仅 `index.html` 参与构建；`login.html`、`iframe/layui.html` 保持纯 layui 页面
- 多标签页，支持关闭、关闭其它、关闭右侧、关闭全部及右键菜单
- 左侧菜单支持折叠、悬停展开飞出菜单
- 主题系统：主题色、暗黑模式、显示标签页，配置持久化到 `localStorage`
- 主题通过 `postMessage` 同步到 iframe，并覆盖 layui 常用组件暗黑样式
- 配置 GitHub Actions，推送 `main` 自动构建并发布到 GitHub Pages

## 技术栈

- Vue 3
- Vite 6
- layui 2
- vite-plugin-static-copy

## 目录结构

```text
.
├── index.html                  # Vue 入口（唯一参与构建的 HTML）
├── public/
│   ├── login.html              # 纯 layui 登录页
│   └── iframe/layui.html       # 纯 layui iframe 示例页
├── src/
│   ├── components/             # 顶栏、侧栏、标签页、主题抽屉
│   ├── composables/            # 主题与标签页状态
│   ├── shared/                 # 主题、菜单、Tab 会话、鉴权
│   └── styles/                 # 变量、布局、主题样式
├── .github/workflows/deploy.yml # GitHub Pages 部署工作流
└── vite.config.js
```

构建后 `dist/` 中的主要页面：

```text
dist/index.html
dist/login.html
dist/iframe/layui.html
dist/vendor/layui/...
```

## 本地运行

需要 Node.js 20 或更高版本。

```bash
npm install
npm run dev
```

默认开发地址为 `http://localhost:5173/`。

## 构建与预览

```bash
npm run build
npm run preview
```

`npm run build` 会清理并重新生成 `dist/`。Vite 会提示 `vendor/layui` 下的静态资源未参与打包，这是预期行为：layui 资源由 `vite-plugin-static-copy` 复制到 `dist/vendor/layui/`。

## 主题机制

- 主题配置保存在 `localStorage` 的 `mytsa-theme`
- 登录态保存在 `localStorage` 的 `mytsa-token`
- `src/shared/theme.js` 负责生成 CSS 变量并写入 `html.style`
- 静态主题规则位于 `src/styles/theme.css`
- 父页面通过 `mytsa-theme` 消息向 iframe 注入主题
- iframe 就绪后通过 `mytsa-theme-ready` 通知父页面同步

## 部署

`.github/workflows/deploy.yml` 会在推送到 `main` 时执行：

1. 安装依赖 `npm ci`
2. 执行 `npm run build`
3. 上传 `dist/`
4. 部署到 GitHub Pages

首次使用时，请在仓库 `Settings → Pages → Build and deployment` 中将 Source 设置为 **GitHub Actions**。

`vite.config.js` 使用 `base: './'`，因此可以部署在 GitHub Pages 的仓库子路径下。
