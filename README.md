# Taskflow Desktop

基于 **Tauri v2** 的桌面端看板应用，功能与 [`taskflow`](../taskflow) Web 项目保持一致。

## 技术栈

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS v4 + `@dnd-kit` + `framer-motion`
- **Backend**: Rust + Tauri Commands + SQLite (`rusqlite`)

## 功能特性

- 📋 多看板管理（创建、编辑、删除、自定义 Emoji）
- 📝 智能列表（新建看板自动生成「待办 ✏️」「进行中 🚧」「已完成 ✨」）
- 🏷️ 颜色标记（8 种柔和配色）
- ⚡ 优先级（高 / 中 / 低）
- 📅 截止日期与任务指派
- 🔀 拖拽排序（列表间自由移动卡片）
- 🎨 列表主题色（粉 / 蓝 / 绿）

## 快速开始

### 环境要求

- [Node.js](https://nodejs.org/) 18+
- [Rust](https://www.rust-lang.org/) 1.70+

### 安装依赖

```bash
cd taskflow-desktop
npm install
```

### 开发模式

```bash
npm run tauri dev
```

### 生产构建

```bash
npm run tauri build
```

构建产物位于 `src-tauri/target/release/`（Windows 下生成 `.msi` 与 `.exe`）。

## 项目结构

```
taskflow-desktop/
├── src/                     # React 前端源码
│   ├── api/client.ts        # Tauri invoke 封装
│   ├── components/          # UI 组件（复用自 taskflow/frontend）
│   ├── types.ts             # 共享类型定义
│   └── ...
├── src-tauri/
│   ├── src/
│   │   ├── main.rs          # Rust 程序入口
│   │   ├── db.rs            # SQLite 数据库初始化
│   │   ├── models.rs        # 数据模型
│   │   └── commands.rs      # Tauri Commands（业务逻辑）
│   ├── Cargo.toml
│   └── tauri.conf.json
└── package.json
```

## 与 Web 项目的区别

| 项目 | 后端 | 运行方式 |
|------|------|----------|
| `taskflow` | FastAPI + SQLAlchemy | 浏览器访问，需同时运行前后端 |
| `taskflow-desktop` | Rust + rusqlite | 独立桌面程序，单二进制文件运行 |

前端 UI 代码最大程度复用自 `taskflow/frontend`，仅将 HTTP API 层替换为 Tauri `invoke` 调用。
