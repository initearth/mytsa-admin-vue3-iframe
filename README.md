# MyTSA Admin Vue3 Iframe

[![Deploy static site to GitHub Pages](https://github.com/initearth/mytsa-admin-vue3-iframe/actions/workflows/deploy.yml/badge.svg)](https://github.com/initearth/mytsa-admin-vue3-iframe/actions/workflows/deploy.yml)

**在线演示：https://initearth.github.io/mytsa-admin-vue3-iframe**

演示账号：`admin` / `123456`

一个基于 Vue 3 + Vite + layui 的后台管理模板。主框架和登录页使用 Vue 3 构建，业务页面保持纯 layui HTML，通过 iframe 嵌入，并由父页面统一注入主题。

## 特性

- Vue 3 管理主框架，Vite 6 构建，产物输出到 `dist/`
- `index.html` 与 `login.html` 都是参与构建的 Vue 多页入口
- 业务页面放在 `public/iframe/`，保持纯 HTML，由 `vite-plugin-static-copy` 复制的 layui 资源直接运行
- 多标签页，支持关闭、关闭其它、关闭右侧、关闭全部及右键菜单
- 左侧菜单支持折叠、悬停展开飞出菜单
- 主题系统：主题色、暗黑模式、显示标签页，配置持久化到 `localStorage`
- 主题变量由父页面注入到 iframe，并提供静态 iframe 主题样式 `public/iframe/iframe-theme.css`
- `mytsa.config.json` 的加载路径由 `public/app.config.js` 指定，构建后仍可直接修改
- 站点信息、Logo、菜单地址、用户接口和路由统一由 `public/api/mytsa.config.json` 配置
- 菜单树与用户下拉菜单分别来自 `public/api/menu.data.json`、`public/api/user.json`
- 配置 GitHub Actions，推送 `main` 自动构建并发布到 GitHub Pages

## 技术栈

- Vue 3
- Vite 6
- layui 2
- vite-plugin-static-copy

## 目录结构

```text
.
├── index.html                      # 后台主框架 Vue 入口
├── login.html                      # 登录页 Vue 入口
├── public/
│   ├── app.config.js               # mytsa.config.json 加载路径配置
│   ├── api/
│   │   ├── mytsa.config.json       # 运行时总配置
│   │   ├── menu.data.json          # 菜单树与默认标签页
│   │   └── user.json               # 用户信息与用户下拉菜单
│   └── iframe/
│       ├── layui.html              # 完整 layui 示例页
│       ├── home.html               # 空白 iframe 示例页
│       └── iframe-theme.css        # 合并后的 iframe 静态主题样式
├── src/
│   ├── components/                 # 顶栏、侧栏、标签页、主题抽屉
│   ├── composables/                # 主题与标签页状态
│   ├── shared/                     # 主题、配置地址、Tab 会话、鉴权
│   ├── styles/                     # 变量、布局、主题样式
│   ├── views/Login.vue             # 登录页
│   ├── login.js                    # 登录页入口
│   └── main.js                     # 主框架入口
├── .github/workflows/deploy.yml    # GitHub Pages 部署工作流
└── vite.config.js
```

`public/` 下的文件会原样复制到构建产物。构建后 `dist/` 的主要文件包括：

```text
dist/index.html
dist/login.html
dist/app.config.js
dist/api/*.json
dist/iframe/*.html
dist/iframe/iframe-theme.css
dist/static/layui/...
dist/assets/...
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

`npm run build` 会清理并重新生成 `dist/`。Vite 会提示 `static/layui` 下的静态资源未参与打包，这是预期行为：layui 资源由 `vite-plugin-static-copy` 复制到 `dist/static/layui/`。

## 运行时配置

`mytsa.config.json` 的加载路径由 `public/app.config.js` 指定：

```js
window.MYTSA_CONFIG = {
  configUrl: './api/mytsa.config.json'
}
```

`index.html` 和 `login.html` 会在业务脚本前加载该文件，`src/shared/app.config.js` 在运行时读取 `window.MYTSA_CONFIG.configUrl`，缺省值为 `./api/mytsa.config.json`。

构建后可直接修改 `dist/app.config.js` 来切换配置文件路径，无需重新打包。若需要永久改变默认路径，请同步修改 `public/app.config.js`，避免下次构建被覆盖。

`public/api/mytsa.config.json` 包含：

- `site.title`：浏览器标题前缀
- `logo`：侧栏 Logo 标题、图标或图片
- `menu.data` / `menu.method`：菜单数据地址与请求方法
- `user.api` / `user.method`：用户信息地址与请求方法
- `user.fallback`：用户接口失败时的默认用户信息和下拉菜单
- `routes.login` / `routes.index`：退出登录与登录成功后的跳转地址

用户下拉菜单由 `user.menus` 驱动，支持的操作包括：

- `toggle`：折叠侧栏
- `refresh`：刷新当前标签页
- `open-theme`：打开主题抽屉
- `logout`：退出登录

## 主题机制

- 主题配置保存在 `localStorage` 的 `mytsa-theme`
- 登录态保存在 `localStorage` 的 `mytsa-token`
- `src/shared/theme.js` 负责生成 `--admin-*` CSS 变量，并写入 `html.style`
- `src/styles/variables.css` 提供 CSS 变量默认值
- `src/styles/theme.css` 提供主框架及 layui 组件的暗色样式
- 父页面通过 `injectThemeToIframe` 将 `data-theme`、`data-admin-theme` 和 CSS 变量写入 iframe 文档
- iframe 就绪后可通过 `mytsa-theme-ready` 通知父页面同步
- iframe 页面也可以实现 `window.__adminApplyTheme` 来自定义主题变量应用逻辑

静态 iframe 页面可以直接引用 `public/iframe/iframe-theme.css`。该文件由 `src/styles/variables.css` 和 `src/styles/theme.css` 合并而成，并补充了 iframe 页的基础样式。修改这两个源样式文件后，需要同步重新生成 `public/iframe/iframe-theme.css`。

## 部署

`.github/workflows/deploy.yml` 会在推送到 `main` 时执行：

1. 安装依赖 `npm ci`
2. 执行 `npm run build`
3. 添加 `dist/.nojekyll`
4. 上传 `dist/`
5. 部署到 GitHub Pages

首次使用时，请在仓库 `Settings → Pages → Build and deployment` 中将 Source 设置为 **GitHub Actions**。

`vite.config.js` 使用 `base: './'`，因此可以部署在 GitHub Pages 的仓库子路径下。
