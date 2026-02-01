## 1. 项目初始化

- [x] 1.1 创建项目目录结构 (frontend/, backend/, 子目录)
- [x] 1.2 初始化 npm 项目并安装依赖 (express, bcrypt, jsonwebtoken, better-sqlite3, cors)
- [x] 1.3 创建基础 HTML 页面框架 (index.html)
- [x] 1.4 创建基础 CSS 样式文件 (style.css)

## 2. 数据库设置

- [x] 2.1 创建 SQLite 数据库初始化脚本
- [x] 2.2 创建 users 表 (id, username, password_hash, created_at, last_login)
- [x] 2.3 创建 game_records 表 (id, user_id, score, duration, played_at)
- [x] 2.4 创建数据库连接模块

## 3. 后端 - 用户认证

- [x] 3.1 创建 Express 服务器入口 (server.js)
- [x] 3.2 实现用户注册 API (POST /api/auth/register)
- [x] 3.3 实现用户登录 API (POST /api/auth/login)
- [x] 3.4 实现 JWT 中间件进行身份验证
- [x] 3.5 实现获取当前用户信息 API (GET /api/auth/me)

## 4. 后端 - 游戏数据 API

- [x] 4.1 实现分数提交 API (POST /api/game/submit)
- [x] 4.2 实现游戏历史查询 API (GET /api/game/history)
- [x] 4.3 实现个人统计 API (GET /api/stats/me)
- [x] 4.4 实现排行榜 API (GET /api/leaderboard)

## 5. 前端 - 用户界面

- [x] 5.1 创建登录/注册表单页面
- [x] 5.2 实现用户认证相关的 JavaScript (auth.js)
- [x] 5.3 实现 API 调用封装模块 (api.js)
- [x] 5.4 创建导航栏和用户状态显示
- [x] 5.5 实现登出功能

## 6. 前端 - 贪吃蛇游戏核心

- [x] 6.1 创建 Canvas 游戏画布
- [x] 6.2 实现蛇的数据结构和渲染
- [x] 6.3 实现蛇的移动逻辑
- [x] 6.4 实现键盘控制 (方向键)
- [x] 6.5 实现食物生成和渲染
- [x] 6.6 实现碰撞检测 (墙壁和自身)
- [x] 6.7 实现吃食物和蛇身增长逻辑
- [x] 6.8 实现分数计算和显示

## 7. 前端 - 游戏状态管理

- [x] 7.1 实现游戏开始/暂停/结束状态
- [x] 7.2 实现游戏速度递增逻辑
- [x] 7.3 实现游戏结束画面
- [x] 7.4 实现重新开始功能
- [x] 7.5 实现分数自动提交到服务器

## 8. 前端 - 排行榜和统计

- [x] 8.1 创建排行榜页面/组件
- [x] 8.2 实现时间筛选 (今日/本周/全部)
- [x] 8.3 创建个人统计面板
- [x] 8.4 显示个人最高分和排名

## 9. 样式美化

- [x] 9.1 设计游戏主题配色 (深色模式)
- [x] 9.2 美化登录/注册表单
- [x] 9.3 添加游戏动画效果
- [x] 9.4 实现响应式布局 (支持移动端)
- [x] 9.5 添加游戏音效 (可选)

## 10. 测试和优化

- [x] 10.1 测试用户注册/登录流程
- [x] 10.2 测试游戏核心逻辑
- [x] 10.3 测试分数提交和排行榜
- [x] 10.4 修复发现的 bug
- [x] 10.5 性能优化 (Canvas 渲染)
