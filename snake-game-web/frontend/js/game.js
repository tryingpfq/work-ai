// 贪吃蛇游戏核心
const game = {
    // 游戏配置
    config: {
        gridSize: 20,      // 网格大小
        cellSize: 20,      // 每个格子的像素大小
        initialSpeed: 150, // 初始速度 (毫秒/帧)
        speedIncrement: 15, // 每次加速减少的毫秒数
        scorePerFood: 10,  // 每个食物得分
        speedUpThreshold: 50, // 每多少分加速一次
        maxSpeedUps: 5,    // 最大加速次数
    },

    // 游戏状态
    state: {
        snake: [],         // 蛇的身体 [{x, y}, ...]
        food: null,        // 食物位置 {x, y}
        direction: 'right', // 当前方向
        nextDirection: 'right', // 下一帧的方向
        score: 0,          // 当前分数
        isRunning: false,  // 是否运行中
        isPaused: false,   // 是否暂停
        isGameOver: false, // 是否游戏结束
        speed: 150,        // 当前速度
        speedUps: 0,       // 已加速次数
        startTime: null,   // 游戏开始时间
        gameLoop: null,    // 游戏循环 ID
    },

    // Canvas 相关
    canvas: null,
    ctx: null,

    // 初始化游戏
    init() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        // 设置画布大小
        const size = this.config.gridSize * this.config.cellSize;
        this.canvas.width = size;
        this.canvas.height = size;

        // 绑定事件
        this.bindEvents();

        // 显示开始界面
        this.showOverlay('贪吃蛇', '按 空格键 开始游戏');

        // 加载最高分
        this.loadBestScore();
    },

    // 加载最高分
    async loadBestScore() {
        if (auth.isLoggedIn()) {
            try {
                const stats = await api.getStats();
                document.getElementById('bestScore').textContent = stats.highestScore || 0;
            } catch (e) {
                console.log('加载最高分失败');
            }
        }
    },

    // 开始新游戏
    start() {
        // 重置状态
        this.state.snake = [
            { x: 5, y: 10 },
            { x: 4, y: 10 },
            { x: 3, y: 10 }
        ];
        this.state.direction = 'right';
        this.state.nextDirection = 'right';
        this.state.score = 0;
        this.state.isRunning = true;
        this.state.isPaused = false;
        this.state.isGameOver = false;
        this.state.speed = this.config.initialSpeed;
        this.state.speedUps = 0;
        this.state.startTime = Date.now();

        // 更新分数显示
        document.getElementById('currentScore').textContent = 0;

        // 生成食物
        this.generateFood();

        // 隐藏覆盖层
        this.hideOverlay();

        // 更新按钮状态
        document.getElementById('startBtn').textContent = '重新开始';
        document.getElementById('pauseBtn').disabled = false;
        document.getElementById('pauseBtn').textContent = '暂停';

        // 开始游戏循环
        this.gameLoop();
    },

    // 游戏循环
    gameLoop() {
        if (!this.state.isRunning || this.state.isPaused) return;

        // 更新方向
        this.state.direction = this.state.nextDirection;

        // 移动蛇
        const head = { ...this.state.snake[0] };

        switch (this.state.direction) {
            case 'up': head.y--; break;
            case 'down': head.y++; break;
            case 'left': head.x--; break;
            case 'right': head.x++; break;
        }

        // 检测碰撞
        if (this.checkCollision(head)) {
            this.gameOver();
            return;
        }

        // 添加新头部
        this.state.snake.unshift(head);

        // 检测是否吃到食物
        if (head.x === this.state.food.x && head.y === this.state.food.y) {
            this.eatFood();
        } else {
            // 没吃到食物则移除尾巴
            this.state.snake.pop();
        }

        // 渲染
        this.render();

        // 继续循环
        this.state.gameLoop = setTimeout(() => this.gameLoop(), this.state.speed);
    },

    // 检测碰撞
    checkCollision(head) {
        const { gridSize } = this.config;

        // 墙壁碰撞
        if (head.x < 0 || head.x >= gridSize || head.y < 0 || head.y >= gridSize) {
            return true;
        }

        // 自身碰撞
        for (let i = 0; i < this.state.snake.length; i++) {
            if (this.state.snake[i].x === head.x && this.state.snake[i].y === head.y) {
                return true;
            }
        }

        return false;
    },

    // 吃到食物
    eatFood() {
        // 增加分数
        this.state.score += this.config.scorePerFood;
        document.getElementById('currentScore').textContent = this.state.score;

        // 检查是否需要加速
        const speedUpCount = Math.floor(this.state.score / this.config.speedUpThreshold);
        if (speedUpCount > this.state.speedUps && this.state.speedUps < this.config.maxSpeedUps) {
            this.state.speedUps = speedUpCount;
            this.state.speed = Math.max(
                50, // 最低速度限制
                this.config.initialSpeed - (this.state.speedUps * this.config.speedIncrement)
            );
        }

        // 生成新食物
        this.generateFood();
    },

    // 生成食物
    generateFood() {
        const { gridSize } = this.config;
        let newFood;

        // 确保食物不会出现在蛇身上
        do {
            newFood = {
                x: Math.floor(Math.random() * gridSize),
                y: Math.floor(Math.random() * gridSize)
            };
        } while (this.isOnSnake(newFood));

        this.state.food = newFood;
    },

    // 检查位置是否在蛇身上
    isOnSnake(pos) {
        return this.state.snake.some(segment =>
            segment.x === pos.x && segment.y === pos.y
        );
    },

    // 渲染游戏
    render() {
        const { ctx, canvas, config, state } = this;
        const { cellSize } = config;

        // 清空画布
        ctx.fillStyle = '#0d0d20';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // 绘制网格线（淡）
        ctx.strokeStyle = 'rgba(42, 42, 74, 0.5)';
        ctx.lineWidth = 1;
        for (let i = 0; i <= config.gridSize; i++) {
            ctx.beginPath();
            ctx.moveTo(i * cellSize, 0);
            ctx.lineTo(i * cellSize, canvas.height);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * cellSize);
            ctx.lineTo(canvas.width, i * cellSize);
            ctx.stroke();
        }

        // 绘制食物
        if (state.food) {
            const gradient = ctx.createRadialGradient(
                state.food.x * cellSize + cellSize / 2,
                state.food.y * cellSize + cellSize / 2,
                0,
                state.food.x * cellSize + cellSize / 2,
                state.food.y * cellSize + cellSize / 2,
                cellSize / 2
            );
            gradient.addColorStop(0, '#ff6b6b');
            gradient.addColorStop(1, '#ff4757');

            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(
                state.food.x * cellSize + cellSize / 2,
                state.food.y * cellSize + cellSize / 2,
                cellSize / 2 - 2,
                0,
                Math.PI * 2
            );
            ctx.fill();

            // 食物光晕效果
            ctx.shadowColor = '#ff6b6b';
            ctx.shadowBlur = 10;
            ctx.fill();
            ctx.shadowBlur = 0;
        }

        // 绘制蛇
        state.snake.forEach((segment, index) => {
            const isHead = index === 0;

            // 蛇身渐变色
            const hue = 180 - (index * 2) % 30; // 青色渐变
            const lightness = isHead ? 60 : 50 - (index % 20);
            ctx.fillStyle = `hsl(${hue}, 80%, ${lightness}%)`;

            // 圆角矩形
            const padding = 1;
            const x = segment.x * cellSize + padding;
            const y = segment.y * cellSize + padding;
            const size = cellSize - padding * 2;
            const radius = isHead ? 6 : 4;

            ctx.beginPath();
            ctx.roundRect(x, y, size, size, radius);
            ctx.fill();

            // 蛇头眼睛
            if (isHead) {
                ctx.fillStyle = '#fff';
                let eyeOffsetX1, eyeOffsetY1, eyeOffsetX2, eyeOffsetY2;
                const eyeSize = 3;
                const eyeOffset = 5;

                switch (state.direction) {
                    case 'right':
                        eyeOffsetX1 = eyeOffsetX2 = cellSize - 6;
                        eyeOffsetY1 = 5;
                        eyeOffsetY2 = cellSize - 8;
                        break;
                    case 'left':
                        eyeOffsetX1 = eyeOffsetX2 = 4;
                        eyeOffsetY1 = 5;
                        eyeOffsetY2 = cellSize - 8;
                        break;
                    case 'up':
                        eyeOffsetX1 = 5;
                        eyeOffsetX2 = cellSize - 8;
                        eyeOffsetY1 = eyeOffsetY2 = 4;
                        break;
                    case 'down':
                        eyeOffsetX1 = 5;
                        eyeOffsetX2 = cellSize - 8;
                        eyeOffsetY1 = eyeOffsetY2 = cellSize - 6;
                        break;
                }

                ctx.beginPath();
                ctx.arc(segment.x * cellSize + eyeOffsetX1, segment.y * cellSize + eyeOffsetY1, eyeSize, 0, Math.PI * 2);
                ctx.fill();
                ctx.beginPath();
                ctx.arc(segment.x * cellSize + eyeOffsetX2, segment.y * cellSize + eyeOffsetY2, eyeSize, 0, Math.PI * 2);
                ctx.fill();
            }
        });
    },

    // 游戏结束
    async gameOver() {
        this.state.isRunning = false;
        this.state.isGameOver = true;

        // 清除游戏循环
        if (this.state.gameLoop) {
            clearTimeout(this.state.gameLoop);
        }

        // 计算游戏时长
        const duration = Math.floor((Date.now() - this.state.startTime) / 1000);

        // 更新按钮状态
        document.getElementById('pauseBtn').disabled = true;

        // 显示游戏结束画面
        this.showOverlay('游戏结束', `得分: ${this.state.score}\n按 空格键 重新开始`);

        // 如果已登录，提交分数
        if (auth.isLoggedIn()) {
            try {
                const result = await api.submitScore(this.state.score, duration);
                // 更新最高分显示
                if (result.bestScore) {
                    document.getElementById('bestScore').textContent = result.bestScore;
                }
            } catch (error) {
                console.error('提交分数失败:', error);
            }
        }
    },

    // 暂停/继续
    togglePause() {
        if (!this.state.isRunning || this.state.isGameOver) return;

        this.state.isPaused = !this.state.isPaused;

        if (this.state.isPaused) {
            if (this.state.gameLoop) {
                clearTimeout(this.state.gameLoop);
            }
            this.showOverlay('暂停', '按 空格键 继续');
            document.getElementById('pauseBtn').textContent = '继续';
        } else {
            this.hideOverlay();
            document.getElementById('pauseBtn').textContent = '暂停';
            this.gameLoop();
        }
    },

    // 显示覆盖层
    showOverlay(title, message) {
        const overlay = document.getElementById('gameOverlay');
        const titleEl = document.getElementById('overlayTitle');
        const messageEl = document.getElementById('overlayMessage');

        titleEl.textContent = title;
        messageEl.textContent = message;
        overlay.classList.remove('hidden');
    },

    // 隐藏覆盖层
    hideOverlay() {
        document.getElementById('gameOverlay').classList.add('hidden');
    },

    // 设置方向
    setDirection(newDirection) {
        // 防止反向移动
        const opposites = {
            'up': 'down',
            'down': 'up',
            'left': 'right',
            'right': 'left'
        };

        if (opposites[newDirection] !== this.state.direction) {
            this.state.nextDirection = newDirection;
        }
    },

    // 绑定事件
    bindEvents() {
        // 键盘控制
        document.addEventListener('keydown', (e) => {
            // 方向键控制
            switch (e.key) {
                case 'ArrowUp':
                case 'w':
                case 'W':
                    e.preventDefault();
                    if (this.state.isRunning && !this.state.isPaused) {
                        this.setDirection('up');
                    }
                    break;
                case 'ArrowDown':
                case 's':
                case 'S':
                    e.preventDefault();
                    if (this.state.isRunning && !this.state.isPaused) {
                        this.setDirection('down');
                    }
                    break;
                case 'ArrowLeft':
                case 'a':
                case 'A':
                    e.preventDefault();
                    if (this.state.isRunning && !this.state.isPaused) {
                        this.setDirection('left');
                    }
                    break;
                case 'ArrowRight':
                case 'd':
                case 'D':
                    e.preventDefault();
                    if (this.state.isRunning && !this.state.isPaused) {
                        this.setDirection('right');
                    }
                    break;
                case ' ':
                    e.preventDefault();
                    // 只在游戏页面响应
                    if (ui.currentPage !== 'game') return;

                    if (this.state.isGameOver || !this.state.isRunning) {
                        this.start();
                    } else if (this.state.isPaused) {
                        this.togglePause();
                    }
                    break;
                case 'Escape':
                    if (this.state.isRunning && !this.state.isGameOver) {
                        this.togglePause();
                    }
                    break;
            }
        });

        // 开始按钮
        document.getElementById('startBtn').addEventListener('click', () => {
            this.start();
        });

        // 暂停按钮
        document.getElementById('pauseBtn').addEventListener('click', () => {
            this.togglePause();
        });
    }
};

// 导出到全局
window.game = game;
