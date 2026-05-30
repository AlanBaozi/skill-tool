# Claude Code Skill 可视化管理工具

一个面向 macOS 的本地工具项目，用于后续可视化查看和管理 Claude Code 已安装的 skills。

> 当前仓库只完成初始化，不包含功能实现。

## 目标功能

- 可视化查看当前本机已安装的 Claude Code skills。
- 区分并展示通过 plugin market 安装的 skills。
- 在前端页面中对 skill 进行查看、编辑、优化和删除等操作。
- 使用 Markdown 渲染 skill 内容。
- 通过列表或表格清晰展示 skill 名称和使用描述。
- 点击 skill 后查看具体流程、使用方式和配置细节。

## 初始目录

```text
.
├── README.md
├── docs/
│   └── PROJECT_PLAN.md
├── frontend/
│   └── .gitkeep
└── scripts/
    └── .gitkeep
```

## 建议技术方向

后续可以按实际需求选择实现方式：

- 前端：React、Vue、Svelte 或静态 HTML。
- 本地脚本：Node.js、Python 或 shell。
- Markdown 渲染：使用成熟 Markdown parser。
- macOS 本地访问：通过后端脚本读取 Claude Code skill 目录。

## 后续开发计划

1. 确认 Claude Code skills 和 plugin market skills 的本机安装路径。
2. 设计 skill 元数据解析规则。
3. 搭建前端页面和本地 API。
4. 实现 Markdown 渲染详情页。
5. 增加编辑、优化、删除等操作，并加入备份机制。

## 推送到 GitHub

创建远程仓库后，可执行：

```bash
git remote add origin git@github.com:<your-name>/<repo-name>.git
git push -u origin main
```

