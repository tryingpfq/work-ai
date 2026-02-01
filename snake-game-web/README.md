# 🐍 贪吃蛇网页游戏

一个功能完整的网页版贪吃蛇游戏，包含用户认证、分数记录和排行榜功能。

## 🚀 快速开始

### 1. 安装依赖

```bash
cd snake-game-web
npm install
```

### 2. 启动服务器

```bash
npm start
```

### 3. 访问游戏

打开浏览器访问: **http://localhost:3000**

## 🎮 游戏操作

| 按键 | 功能 |
|------|------|
| `↑` `↓` `←` `→` | 控制蛇的移动方向 |
| `W` `S` `A` `D` | 控制蛇的移动方向（备选） |
| `空格键` | 开始游戏 / 重新开始 |
| `ESC` | 暂停游戏 |

## ✨ 功能特点

- 🎯 **经典贪吃蛇游戏** - 流畅的 Canvas 渲染
- 👤 **用户系统** - 注册、登录、登出
- 📊 **分数记录** - 自动保存游戏分数
- 🏆 **排行榜** - 全局排名，支持今日/本周/全部筛选
- 📈 **个人统计** - 查看游戏次数、最高分、平均分、总时长
- 🌙 **深色主题** - 护眼的游戏界面
- 📱 **响应式设计** - 支持移动端访问

## 🛠 技术栈

| 层级 | 技术 |
|------|------|
| 前端 | HTML5 Canvas + 原生 JavaScript + CSS3 |
| 后端 | Node.js + Express |
| 数据库 | SQLite (sql.js) |
| 认证 | JWT (JSON Web Tokens) |

## 📁 项目结构

```
snake-game-web/
├── frontend/                # 前端文件
│   ├── index.html          # 主页面
│   ├── css/
│   │   └── style.css       # 样式文件
│   └── js/
│       ├── api.js          # API 调用封装
│       ├── auth.js         # 用户认证
│       ├── game.js         # 游戏核心逻辑
│       └── ui.js           # UI 管理
├── backend/                 # 后端文件
│   ├── server.js           # Express 服务器
│   ├── database.js         # SQLite 数据库
│   ├── routes/
│   │   ├── auth.js         # 认证 API
│   │   ├── game.js         # 游戏数据 API
│   │   └── leaderboard.js  # 排行榜 API
│   └── middleware/
│       └── auth.js         # JWT 中间件
├── package.json
└── README.md
```

## 🔌 API 接口

### 用户认证
| 方法 | 端点 | 描述 |
|------|------|------|
| POST | `/api/auth/register` | 用户注册 |
| POST | `/api/auth/login` | 用户登录 |
| GET | `/api/auth/me` | 获取当前用户信息 |

### 游戏数据
| 方法 | 端点 | 描述 |
|------|------|------|
| POST | `/api/game/submit` | 提交游戏分数 |
| GET | `/api/game/history` | 获取游戏历史 |
| GET | `/api/stats/me` | 获取个人统计 |
| GET | `/api/leaderboard` | 获取排行榜 |

## 📝 开发说明

- 数据库文件存储在 `backend/database.sqlite`
- JWT 密钥可通过环境变量 `JWT_SECRET` 配置
- 默认端口 3000，可通过环境变量 `PORT` 修改

## 📜 License

MIT
