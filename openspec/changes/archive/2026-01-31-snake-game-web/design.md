## Context

这是一个全新的网页版贪吃蛇游戏项目，需要从零开始构建。项目将包含前端游戏界面、用户认证系统和数据持久化存储。目标是创建一个现代化、响应式的 Web 游戏，具备完整的用户系统和数据统计功能。

**当前状态**: 无现有代码，需要全栈开发
**约束条件**: 
- 项目部署在 work-ai 目录下
- 需要支持本地开发和运行
- 优先考虑简单易用的技术栈

## Goals / Non-Goals

**Goals:**
- 创建流畅、响应式的贪吃蛇游戏体验
- 实现安全可靠的用户认证系统
- 持久化存储用户数据和游戏记录
- 提供直观的排行榜和个人统计
- 支持移动端和桌面端访问

**Non-Goals:**
- 多人实时对战功能（后续版本考虑）
- 第三方社交登录（如 Google、GitHub）
- 复杂的成就系统
- 游戏皮肤/主题商店

## Decisions

### 1. 前端技术栈：原生 HTML/CSS/JavaScript

**选择**: 使用原生技术，不引入框架

**理由**:
- 游戏逻辑相对简单，不需要复杂的状态管理
- 减少构建和依赖复杂度
- 更好的性能，无框架运行时开销
- 便于学习和维护

**备选方案**:
- React/Vue：过度复杂，对于这个规模的项目不必要
- Phaser.js：专业游戏框架，但学习曲线陡峭

### 2. 后端技术栈：Node.js + Express

**选择**: Node.js with Express 框架

**理由**:
- JavaScript 全栈，与前端一致的语言
- Express 轻量灵活，适合 API 开发
- 丰富的 npm 生态系统
- 易于部署和维护

**备选方案**:
- Python Flask：也是轻量选择，但会引入另一种语言
- Go：性能更好，但开发速度较慢

### 3. 数据存储：SQLite

**选择**: SQLite 文件数据库

**理由**:
- 零配置，开箱即用
- 文件存储，无需独立数据库服务
- 完全支持 SQL 查询
- 适合中小规模应用
- 便于备份和迁移

**备选方案**:
- PostgreSQL/MySQL：需要额外部署数据库服务
- MongoDB：NoSQL 对于结构化数据不是最佳选择

### 4. 用户认证：JWT (JSON Web Tokens)

**选择**: 使用 JWT 实现无状态认证

**理由**:
- 无状态，服务器不需要存储 session
- 易于扩展到多服务器环境
- 跨域支持良好
- 标准化实现，安全可靠

**备选方案**:
- Session-based：需要服务器端存储，扩展性差
- OAuth2：过于复杂，不适合简单应用

### 5. 游戏渲染：HTML5 Canvas

**选择**: 使用 Canvas 2D API 渲染游戏

**理由**:
- 原生支持，无需额外库
- 高性能帧渲染
- 完全控制像素级绘制
- 广泛的浏览器支持

**备选方案**:
- DOM 元素：性能较差，不适合动画密集型应用
- WebGL：对于 2D 游戏过于复杂

## Risks / Trade-offs

| 风险 | 影响 | 缓解措施 |
|------|------|----------|
| SQLite 并发写入限制 | 高并发时可能出现锁定 | 对于目前规模足够；未来可迁移到 PostgreSQL |
| JWT 无法即时撤销 | 被盗 token 在过期前有效 | 设置较短过期时间（1小时），实现 token 刷新机制 |
| 原生 JS 代码组织 | 大型项目难以维护 | 使用 ES6 模块化，清晰的文件结构 |
| 无 HTTPS 本地开发 | 生产环境需要加密 | 本地开发使用 HTTP，部署时配置 HTTPS |

## Project Structure

```
snake-game-web/
├── frontend/
│   ├── index.html          # 主入口
│   ├── css/
│   │   └── style.css       # 样式文件
│   └── js/
│       ├── game.js         # 游戏核心逻辑
│       ├── auth.js         # 认证相关
│       ├── api.js          # API 调用封装
│       └── ui.js           # UI 交互
├── backend/
│   ├── server.js           # Express 服务器入口
│   ├── routes/
│   │   ├── auth.js         # 认证路由
│   │   ├── game.js         # 游戏数据路由
│   │   └── leaderboard.js  # 排行榜路由
│   ├── models/
│   │   ├── user.js         # 用户模型
│   │   └── gameRecord.js   # 游戏记录模型
│   ├── middleware/
│   │   └── auth.js         # JWT 验证中间件
│   └── database.sqlite     # SQLite 数据库文件
└── package.json
```

## API Design

| 端点 | 方法 | 描述 | 认证 |
|------|------|------|------|
| `/api/auth/register` | POST | 用户注册 | 否 |
| `/api/auth/login` | POST | 用户登录 | 否 |
| `/api/auth/me` | GET | 获取当前用户信息 | 是 |
| `/api/game/submit` | POST | 提交游戏分数 | 是 |
| `/api/game/history` | GET | 获取个人游戏历史 | 是 |
| `/api/leaderboard` | GET | 获取排行榜 | 否 |
| `/api/stats/me` | GET | 获取个人统计 | 是 |

## Database Schema

### users 表
| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键，自增 |
| username | TEXT | 用户名，唯一 |
| password_hash | TEXT | 密码哈希 |
| created_at | DATETIME | 注册时间 |
| last_login | DATETIME | 最后登录时间 |

### game_records 表
| 字段 | 类型 | 描述 |
|------|------|------|
| id | INTEGER | 主键，自增 |
| user_id | INTEGER | 外键关联 users |
| score | INTEGER | 游戏得分 |
| duration | INTEGER | 游戏时长（秒） |
| played_at | DATETIME | 游戏时间 |
