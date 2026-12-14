# 开发与发布交接

本项目为 DSH Nekojishi VN 的公开源码版本。公开构建默认使用原创演示资源，原版游戏资源只通过用户显式本机导入获得。

发布前执行 npm ci、npm run build、npm test、npm run release:check。如果本机导入过游戏，先 node scripts/generate-demo.mjs --force，再构建。不要提交 assets/、skills/*/references/、凭据、profile 或缓存。

Windows 默认安装使用 install.ps1 与预构建文件，无需另装编译工具。兼容范围和验证状态见 docs/VALIDATION.md。

## 2026-11-30 第三轮：DSH 0.2.2-rc.5 兼容修复（0.4.1）

### 根因

1. DSH 0.2.2 把 `[data-slot="main"]` 移进 `mainPanel` 内（`display:contents`），不再是 `[data-neko-center]` 的直接子级，旧的主列选择器失效。
2. 侧栏重排为 logoRow / newSessionRow / scrollRegion / footArea 四段。播放器原先插在"新建会话"按钮之后，0.2.2 中被压进该行：折叠时挤成 35px 宽，展开时把行撑到 304px 并盖住导航与新建按钮（实测点击超时）。
3. `engines.dsh: "0.2.1-rc.2"` 让 `dsh-app-boot` 以"Incompatible with dsh 0.2.2-rc.5"整包跳过，新版安装后根本不会加载。
4. 0.2.2 composer 工具栏控件为 28px 高、6px 圆角；插件注入的 26px 按钮与其不一致。
5. 0.2.2 用 `data-animating` + `grid-template-columns` 过渡（`--ds-transition-duration-slow` = .3s）动画侧栏，而人物/状态座位由 JS 测量，过渡期间会瞬移。

### 修复

- `src/client.jsx`：音乐锚点改为插到整条 new-session 行之后（`[class*="newSessionRow"]`，找不到时退回按钮后）；`makeMood` 对 `sessions.list` / `SessionBinding` / `faceOf('goal')` 全部做可选与 try 保护；`layout.toggleSidebar`、`sidebarRight.toggleExpanded`、`uiWorkspace.openSession/startSession` 改可选链。
- `src/theme.css`：新增 `[data-neko-center] > :not([data-neko-stage])` 主列规则；播放器挂载点加内边距并在侧栏折叠时隐藏；工具栏按钮 28px / 6px 圆角 / hover 底；`[data-neko-frame][data-animating]` 下给人物与状态座位加同曲线过渡。
- `package.json`：0.4.1，`engines.dsh: ">=0.2.2-rc.5 <0.3.0"`。
- `scripts/build.mjs`：`lib/build-info.json` 写入 `engines.dsh` 而非固定的 0.2.1-rc.2。

### 验证

- `node --test tests/*.test.mjs`：10/10 通过。
- `node tests/public-browser.mjs`（隔离 DSH_HOME + 官方 0.2.2-rc.5 web 宿主，demo 0.4.1）：7/7 通过，含新增的"播放器位于新会话行之后、折叠时隐藏"断言。
- 游戏资源版 0.4.1（195 文件）在隔离 0.2.2-rc.5 宿主实测：人物、场景、播放器、工具栏按钮、明暗切换均正常，无控制台错误。
- 本地桌面 profile 实测已装入 0.4.1，安装前后保留原有配置备份以便随时回滚。

### 下一步

- 若日后 DSH 升到 0.3.x，先复核 `[data-neko-center]`/侧栏行结构，再放宽 `engines.dsh`。

## 2026-12-14 第四轮：v0.5.0 通用 VN 引擎化 + 四语 UI + 跨平台安装

- 新增 `src/i18n.mjs`：完整四语（`zh-CN`/`zh-TW`/`ja`/`en`）实时切换与自动语言识别。
- 新增 `src/custom-pack.mjs` 与 `scripts/import-custom-pack.mjs`：通用自定义 VN 资源包引擎（魔数校验、SVG XSS 拦截、路径穿越防护、自定义角色轮廓避让与自定义角色口吻注入）。
- 新增 `install.sh`（macOS/Linux）、`README.en.md` 与 `CHANGELOG.md`。
- 验证：`npm run build`、`npm test`（13/13 PASS）、`npm run release:check` 通过并推送发布 GitHub Release `v0.5.0`。

