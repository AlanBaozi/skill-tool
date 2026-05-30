# Claude Code Skill 可视化管理工具

一个面向 macOS 的本地可视化工具，用于查看和管理 Claude Code 已安装的 skills/plugins。

## 功能

- **可视化 Skill 列表** — 以卡片或表格形式展示所有已安装 skill，显示名称、描述、类型标签
- **Plugin Market 来源标识** — 区分显示 marketplace 来源、安装范围（user/project）
- **Skill 详情渲染** — 点击 skill 查看完整 Markdown 渲染的详情页，包括具体流程和使用方式
- **编辑与优化** — 在线编辑 skill 内容，修改后自动备份原文件
- **删除管理** — 删除不需要的 skill，删除前自动创建备份
- **搜索过滤** — 按名称或描述快速搜索定位 skill

## 技术栈

| 层       | 技术                              |
|---------|----------------------------------|
| 前端     | React + TypeScript + Vite         |
| API 服务 | Node.js + Express + TypeScript    |
| Markdown | react-markdown + remark-gfm     |

## 项目结构

```
.
├── package.json          # 根目录脚本（dev/build）
├── server/               # 后端 API
│   ├── src/
│   │   ├── index.ts      # Express 服务入口
│   │   ├── routes.ts     # API 路由（CRUD）
│   │   ├── scanner.ts    # 扫描 ~/.claude/plugins 逻辑
│   │   ├── config.ts     # 路径与端口配置
│   │   └── types.ts      # TypeScript 类型定义
│   ├── package.json
│   └── tsconfig.json
├── frontend/             # 前端页面
│   ├── src/
│   │   ├── main.tsx
│   │   ├── App.tsx
│   │   ├── api/client.ts
│   │   ├── components/Layout.tsx
│   │   ├── pages/PluginList.tsx
│   │   ├── pages/SkillDetail.tsx
│   │   └── styles/
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
└── docs/
    └── PROJECT_PLAN.md
```

## 快速开始

### 前置条件

- Node.js >= 18
- 已安装 Claude Code 且有 plugin 安装记录（`~/.claude/plugins/installed_plugins.json` 存在）

### 安装依赖

```bash
npm run install:all
```

### 启动开发模式

```bash
npm run dev
```

这会同时启动：
- 后端 API：http://localhost:3456
- 前端页面：http://localhost:5173

打开 http://localhost:5173 即可使用。

### 单独启动

```bash
# 仅启动后端
npm run dev:server

# 仅启动前端
npm run dev:frontend
```

### 构建生产版本

```bash
npm run build
```

## API 接口

| 方法   | 路径               | 说明                     |
|--------|-------------------|--------------------------|
| GET    | /api/plugins      | 获取所有已安装 plugin 及其 skill 列表 |
| GET    | /api/skill/content?path=... | 读取指定 skill 文件内容 |
| PUT    | /api/skill/content | 更新 skill 内容（自动备份） |
| DELETE | /api/skill?path=... | 删除 skill 文件（自动备份） |

## 数据来源

工具读取以下路径获取 skill 信息：

- `~/.claude/plugins/installed_plugins.json` — 已安装 plugin 注册表
- `~/.claude/plugins/cache/<marketplace>/<plugin>/<version>/` — plugin 缓存目录
  - `.claude-plugin/plugin.json` — plugin 元信息
  - `skills/` — skill markdown 文件
  - `commands/` — command markdown 文件
  - `agents/` — agent markdown 文件

## 备份机制

所有编辑和删除操作执行前，原文件会自动备份到 `~/.claude/backups/` 目录，文件名包含时间戳便于恢复。
