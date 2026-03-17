# KnowledgeHub - 个人知识管理系统

一个功能完整的个人知识管理系统，集成 AI 能力，支持知识图谱可视化和多平台同步。

![Dashboard](https://img.shields.io/badge/Frontend-React_19-61DAFB?logo=react)
![Backend](https://img.shields.io/badge/Backend-Express.js-000000?logo=express)
![Database](https://img.shields.io/badge/Database-SQLite-003B57?logo=sqlite)
![AI](https://img.shields.io/badge/AI-Claude_Haiku-7C3AED)
![Tailwind](https://img.shields.io/badge/Style-Tailwind_CSS_4-06B6D4?logo=tailwindcss)

## 功能概览

### 核心功能

- **笔记管理** - 完整的 CRUD 操作，支持 Markdown 渲染、标签分类、多来源管理
- **AI 智能功能** - 自动标签提取、内容摘要生成、语义搜索
- **知识图谱** - D3.js 力导向图，可视化笔记间的关联关系
- **语义搜索** - 基于 AI 的智能搜索，按相关度排序返回结果
- **多平台集成** - Notion 同步、GitHub 仓库导入、微信/QQ 机器人推送

### 页面一览

| 页面 | 功能 |
|------|------|
| Dashboard | 统计概览、最近笔记、标签云 |
| Notes | 笔记列表、搜索过滤、网格/列表视图 |
| Note Detail | 笔记详情、Markdown 编辑/预览、AI 标签/摘要 |
| Search | AI 语义搜索、相关度评分 |
| Knowledge Graph | D3.js 交互式知识图谱、标签过滤、缩放拖拽 |
| Integrations | Notion / GitHub / 微信 集成配置 |

## 技术栈

### 前端

- **React 19** + TypeScript
- **Tailwind CSS 4** - 暗色主题、玻璃拟态效果
- **Vite 6** - 极速构建
- **D3.js 7** - 知识图谱力导向图
- **React Router 7** - 客户端路由
- **Lucide React** - 图标库
- **React Markdown** - Markdown 渲染

### 后端

- **Express.js 4** - RESTful API
- **better-sqlite3** - 嵌入式数据库，WAL 模式
- **UUID** - 笔记 ID 生成

### AI

- **Claude Haiku 4.5** - 标签提取、摘要生成、语义搜索、关联推荐

## 项目结构

```
knowledge-hub/
├── client/                     # React 前端
│   ├── src/
│   │   ├── components/         # 可复用组件
│   │   │   ├── CreateNoteModal.tsx
│   │   │   ├── KnowledgeGraph.tsx   # D3.js 知识图谱
│   │   │   ├── NoteCard.tsx
│   │   │   ├── Sidebar.tsx
│   │   │   └── TagBadge.tsx
│   │   ├── pages/              # 页面组件
│   │   │   ├── Dashboard.tsx
│   │   │   ├── GraphPage.tsx
│   │   │   ├── IntegrationsPage.tsx
│   │   │   ├── NoteDetail.tsx
│   │   │   ├── NoteList.tsx
│   │   │   └── SearchPage.tsx
│   │   ├── services/
│   │   │   └── api.ts          # API 客户端
│   │   ├── types.ts            # TypeScript 类型定义
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   └── index.css           # Tailwind 主题配置
│   ├── index.html
│   ├── vite.config.ts
│   └── package.json
├── server/                     # Express 后端
│   └── src/
│       ├── db/
│       │   └── schema.js       # 数据库初始化 + 种子数据
│       ├── routes/
│       │   ├── notes.js        # 笔记 CRUD
│       │   ├── tags.js         # 标签管理
│       │   ├── search.js       # 语义搜索
│       │   ├── graph.js        # 知识图谱数据
│       │   ├── ai.js           # AI 功能接口
│       │   └── integrations.js # 集成管理
│       ├── services/
│       │   └── ai.js           # AI Gateway 服务
│       └── index.js            # 服务入口
└── package.json                # 根配置
```

## API 接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/notes` | 获取笔记列表（支持 `?q=` `?tag=` `?source=` 过滤） |
| GET | `/api/notes/:id` | 获取单条笔记详情 |
| POST | `/api/notes` | 创建笔记（自动 AI 提取标签和生成摘要） |
| PUT | `/api/notes/:id` | 更新笔记 |
| DELETE | `/api/notes/:id` | 删除笔记 |
| GET | `/api/tags` | 获取所有标签（含笔记数量） |
| POST | `/api/tags` | 创建标签 |
| DELETE | `/api/tags/:id` | 删除标签 |
| POST | `/api/search` | AI 语义搜索 `{ query: string }` |
| GET | `/api/graph` | 获取知识图谱数据（nodes + links） |
| POST | `/api/ai/extract-tags` | AI 提取标签 |
| POST | `/api/ai/summarize` | AI 生成摘要 |
| POST | `/api/ai/suggest-links` | AI 推荐关联笔记 |
| GET | `/api/integrations/status` | 集成状态 |
| POST | `/api/integrations/notion/sync` | Notion 同步 |
| POST | `/api/integrations/github/sync` | GitHub 同步 |
| POST | `/api/integrations/wechat/push` | 微信推送 |

## 快速开始

### 环境要求

- Node.js >= 18
- npm >= 9

### 安装

```bash
# 克隆仓库
git clone https://github.com/sdzjoy/knowledge-hub.git
cd knowledge-hub

# 安装后端依赖
npm install

# 安装前端依赖
cd client && npm install && cd ..
```

### 开发模式

```bash
# 同时启动前端和后端（需要 AI_GATEWAY_API_KEY 启用 AI 功能）
export AI_GATEWAY_API_KEY=your_api_key
npm run dev
```

前端运行在 `http://localhost:5173`，后端 API 运行在 `http://localhost:8080`，Vite 自动代理 `/api` 请求。

### 生产部署

```bash
# 构建前端
npm run build

# 启动服务（Express 同时提供 API 和静态文件）
export AI_GATEWAY_API_KEY=your_api_key
npm start
```

服务运行在 `http://localhost:8080`。

### 环境变量

| 变量 | 说明 | 必需 |
|------|------|------|
| `AI_GATEWAY_API_KEY` | AI Gateway API 密钥（用于标签提取、摘要生成、语义搜索） | 可选（缺失时 AI 功能降级为文本匹配） |
| `PORT` | 服务端口，默认 `8080` | 可选 |

## 数据库

使用 SQLite 嵌入式数据库，数据文件存储在 `server/data/knowledge.db`。

### 表结构

- **notes** - 笔记（id, title, content, summary, source, source_url, created_at, updated_at, is_archived）
- **tags** - 标签（id, name, color）
- **note_tags** - 笔记-标签关联（多对多）
- **note_links** - 笔记间关联（用于知识图谱）

首次启动自动创建表并插入 6 条中文示例笔记和 8 个标签。

## 集成配置

### Notion

在 Integrations 页面填入 Notion API Key 和 Database ID，点击 Sync Now 同步笔记。

### GitHub

填入仓库 URL 和 Personal Access Token，从 GitHub 仓库导入 Markdown 文件作为笔记。

### 微信/QQ

配置机器人 Webhook URL，可将笔记推送到微信或 QQ 群。

## License

MIT
