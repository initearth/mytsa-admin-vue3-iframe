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
- 主题变量由父页面注入到 iframe，并提供静态 iframe 主题样式 `public/static/iframe/css/iframe-theme.css`
- `mytsa.config.json` 的加载路径由 `public/app.config.js` 指定，构建后仍可直接修改
- 站点信息、Logo、菜单地址、用户接口和路由统一由 `public/api/mytsa.config.json` 配置
- 菜单树与用户下拉菜单分别来自 `public/api/menu.data.json`、`public/api/user.json`
- 使用 axios 作为统一请求层，支持上传下载进度和请求/响应拦截器链
- Vue 端使用 npm axios，静态 iframe 页使用同版本 UMD axios，共用 `window.MYTSA_HTTP`
- iframe 页面统一鉴权守卫，支持登录校验、页面权限和 403 跳转
- 配置 GitHub Actions，推送 `main` 自动构建并发布到 GitHub Pages

## 技术栈

- Vue 3
- Vite 6
- layui 2
- axios
- vite-plugin-static-copy

## 目录结构

```text
.
├── index.html                      # 后台主框架 Vue 入口
├── login.html                      # 登录页 Vue 入口
├── public/
│   ├── app.config.js               # 配置文件路径与应用根路径
│   ├── api/
│   │   ├── mytsa.config.json       # 运行时总配置
│   │   ├── menu.data.json          # 菜单树与默认标签页
│   │   └── user.json               # 用户信息、下拉菜单与权限
│   ├── static/
│   │   ├── iframe/
│   │   │   └── css/
│   │   │       └── iframe-theme.css # 合并后的 iframe 静态主题样式
│   │   └── runtime/
│   │       ├── http.js             # axios 运行时封装
│   │       └── auth-guard.js       # iframe 页面鉴权守卫
│   └── iframe/
│       ├── layui.html              # 完整 layui 示例页
│       ├── home.html               # 空白 iframe 示例页
│       └── 403.html                # 无权限页面
├── src/
│   ├── components/                 # 顶栏、侧栏、标签页、主题抽屉
│   ├── composables/                # 主题与标签页状态
│   ├── shared/                     # 主题、请求、配置地址、Tab 会话、鉴权
│   │   ├── http.js                 # Vue 端 axios 请求模块
│   │   └── app.config.js           # 配置文件地址解析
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
dist/static/layui/...
dist/static/axios/...
dist/static/iframe/css/...
dist/static/runtime/...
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

`npm run build` 会清理并重新生成 `dist/`。Vite 会提示 `static/layui`、`static/axios` 下的静态资源未参与打包，这是预期行为：这些资源由 `vite-plugin-static-copy` 复制到 `dist/static/`。

## 运行时配置

`public/app.config.js` 是构建后仍可编辑的静态配置入口，集中管理配置地址、应用根路径、页面路由和静态资源路径：

```js
window.MYTSA_CONFIG = {
  configUrl: './api/mytsa.config.json',
  rootUrl: 'http://localhost:5173/',
  routes: {
    login: './login.html',
    index: './index.html'
  },
  assets: {
    menu: './api/menu.data.json',
    user: './api/user.json',
    logo: './static/images/logo.webp',
    avatar: './static/images/avatar.svg',
    forbidden: './iframe/403.html',
    iframeTheme: './static/iframe/css/iframe-theme.css',
    layuiCss: './static/layui/css/layui.css',
    layuiJs: './static/layui/layui.js',
    axios: './static/axios/axios.min.js',
    http: './static/runtime/http.js',
    authGuard: './static/runtime/auth-guard.js'
  }
}
```

`rootUrl` 由脚本自身路径自动计算，用于 iframe 页面正确解析应用根路径下的地址。`public/static/runtime/http.js` 加载 `mytsa.config.json` 后，会自动把这些 `routes` / `assets` 覆盖到运行时配置中，因此 Logo、头像、菜单/用户数据地址、403 页面等静态路径都在这里维护。

构建后可直接修改 `dist/app.config.js` 来调整这些静态路径，无需重新打包。若需要永久改变默认值，请同步修改 `public/app.config.js`。

`public/api/mytsa.config.json` 只保留动态配置：

- `site.title`：浏览器标题前缀
- `logo.title` / `logo.icon`：侧栏 Logo 文案与图标；图片路径来自 `app.config.js`
- `menu.method`：菜单数据请求方法；数据地址来自 `app.config.js`
- `user.method` / `user.fallback`：用户请求方法与默认用户信息
- `api`：请求基础配置、认证模式、Token 配置和后端接口
- `iframeAuth.enabled` / `redirectParam` / `hiddenClass`：iframe 鉴权开关与行为；403 路径来自 `app.config.js`

用户下拉菜单由 `user.menus` 驱动，支持的操作包括：

- `toggle`：折叠侧栏
- `refresh`：刷新当前标签页
- `open-theme`：打开主题抽屉
- `logout`：退出登录

## HTTP 请求与鉴权

项目使用 axios 作为统一请求层：

- `public/static/runtime/http.js` 暴露全局 `window.MYTSA_HTTP`，负责读取配置、创建 axios 实例、注册拦截器、Token 管理和鉴权判断
- Vue 端通过 `src/shared/http.js` 引入 npm axios，并调用 `MYTSA_HTTP.createInstance(axios)` 生成项目请求模块
- iframe 页面通过 `../static/axios/axios.min.js` 引入同版本 UMD axios，再加载 `static/runtime/http.js`
- 两端共享 `mytsa.config.json` 中的 `api` 配置，避免接口地址和认证方式分散

常用能力：

```js
await http.init()
await http.get(url, params)
await http.post(url, data)
await http.login(username, password)
await http.validateSession()
await http.upload(url, formData, { onProgress })
await http.download(url, params, { filename, onProgress })
```

请求拦截器负责 baseURL、超时、Token 注入和公共请求头；响应拦截器负责解包、业务错误归一化、401/403 处理和 `mytsa:unauthorized` 事件。

### iframe 鉴权

`public/static/runtime/auth-guard.js` 会在 iframe 页面启动时：

1. 初始化 HTTP 组件并读取配置
2. 检查登录态，未登录则跳转登录页并带上 `redirect`
3. 调用 `api.profile` 校验会话；未配置接口时按演示模式放行
4. 检查 `body[data-permission]` 与用户权限
5. 无权限时跳转 `public/iframe/403.html`
6. 通过后移除 `auth-pending`，显示页面

演示模式下登录接口为空，继续使用 `admin / 123456` 模拟登录；模拟登录后 iframe 守卫按演示模式放行。

## 主题机制

- 主题配置保存在 `localStorage` 的 `mytsa-theme`
- 登录态默认保存在 `localStorage` 的 `mytsa-token`，可通过 `api.tokenKey` 修改；如果使用 `authMode: 'cookie'`，则改用 HttpOnly Cookie
- `src/shared/theme.js` 负责生成 `--admin-*` CSS 变量，并写入 `html.style`
- `src/styles/variables.css` 提供 CSS 变量默认值
- `src/styles/theme.css` 提供主框架及 layui 组件的暗色样式
- 父页面通过 `injectThemeToIframe` 将 `data-theme`、`data-admin-theme` 和 CSS 变量写入 iframe 文档
- iframe 就绪后可通过 `mytsa-theme-ready` 通知父页面同步
- iframe 页面也可以实现 `window.__adminApplyTheme` 来自定义主题变量应用逻辑

静态 iframe 页面可以直接引用 `public/static/iframe/css/iframe-theme.css`。该文件由 `src/styles/variables.css` 和 `src/styles/theme.css` 合并而成，并补充了 iframe 页的基础样式。修改这两个源样式文件后，需要同步重新生成 `public/static/iframe/css/iframe-theme.css`。

## 部署

`.github/workflows/deploy.yml` 会在推送到 `main` 时执行：

1. 安装依赖 `npm ci`
2. 执行 `npm run build`
3. 添加 `dist/.nojekyll`
4. 上传 `dist/`
5. 部署到 GitHub Pages

首次使用时，请在仓库 `Settings → Pages → Build and deployment` 中将 Source 设置为 **GitHub Actions**。

`vite.config.js` 使用 `base: './'`，因此可以部署在 GitHub Pages 的仓库子路径下。
