// UI 管理模块
const ui = {
    currentPage: 'game',

    // 初始化
    init() {
        this.bindEvents();
        this.switchPage('game');
    },

    // 切换页面
    switchPage(pageName) {
        // 更新导航链接状态
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
            if (link.dataset.page === pageName) {
                link.classList.add('active');
            }
        });

        // 切换页面显示
        document.querySelectorAll('.page').forEach(page => {
            page.classList.remove('active');
        });

        const targetPage = document.getElementById(`${pageName}Page`);
        if (targetPage) {
            targetPage.classList.add('active');
            this.currentPage = pageName;

            // 页面切换后加载数据
            if (pageName === 'leaderboard') {
                this.loadLeaderboard();
            } else if (pageName === 'stats') {
                this.loadStats();
            }
        }
    },

    // 加载排行榜
    async loadLeaderboard(filter = 'all') {
        const leaderboardBody = document.getElementById('leaderboardBody');
        const myRankEl = document.getElementById('myRank');

        try {
            const data = await api.getLeaderboard(filter, 10);

            // 渲染排行榜
            if (data.leaderboard.length === 0) {
                leaderboardBody.innerHTML = '<div class="table-row"><span style="grid-column: 1/-1; text-align: center; color: var(--text-muted);">暂无数据</span></div>';
            } else {
                leaderboardBody.innerHTML = data.leaderboard.map(entry => `
                    <div class="table-row ${auth.currentUser && auth.currentUser.username === entry.username ? 'highlight' : ''}">
                        <span class="col-rank rank-${entry.rank <= 3 ? entry.rank : ''}">#${entry.rank}</span>
                        <span class="col-name">${this.escapeHtml(entry.username)}</span>
                        <span class="col-score">${entry.score}</span>
                        <span class="col-date">${this.formatDate(entry.achievedAt)}</span>
                    </div>
                `).join('');
            }

            // 显示我的排名
            if (data.myRank) {
                myRankEl.innerHTML = `
                    <strong>我的排名:</strong> 第 ${data.myRank.rank} 名 | 
                    <strong>最高分:</strong> ${data.myRank.score}
                `;
                myRankEl.style.display = 'block';
            } else if (auth.isLoggedIn()) {
                myRankEl.innerHTML = '开始游戏来获得排名吧！';
                myRankEl.style.display = 'block';
            } else {
                myRankEl.style.display = 'none';
            }

        } catch (error) {
            console.error('加载排行榜错误:', error);
            leaderboardBody.innerHTML = '<div class="table-row"><span style="grid-column: 1/-1; text-align: center; color: var(--error-color);">加载失败</span></div>';
        }
    },

    // 加载个人统计
    async loadStats() {
        if (!auth.isLoggedIn()) {
            document.getElementById('statsGrid').innerHTML = `
                <div style="grid-column: 1/-1; text-align: center; padding: 2rem;">
                    <p style="color: var(--text-secondary); margin-bottom: 1rem;">请先登录查看统计数据</p>
                    <button class="btn btn-primary" onclick="auth.showModal('login')">登录</button>
                </div>
            `;
            document.getElementById('historyList').innerHTML = '';
            return;
        }

        try {
            // 加载统计数据
            const stats = await api.getStats();

            document.getElementById('totalGames').textContent = stats.totalGames;
            document.getElementById('highestScore').textContent = stats.highestScore;
            document.getElementById('avgScore').textContent = Math.round(stats.avgScore);
            document.getElementById('totalTime').textContent = this.formatDuration(stats.totalTime);

            // 恢复统计卡片
            document.getElementById('statsGrid').innerHTML = `
                <div class="stat-card">
                    <div class="stat-icon">🎮</div>
                    <div class="stat-value" id="totalGames">${stats.totalGames}</div>
                    <div class="stat-label">总游戏次数</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">🏆</div>
                    <div class="stat-value" id="highestScore">${stats.highestScore}</div>
                    <div class="stat-label">最高分</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">📈</div>
                    <div class="stat-value" id="avgScore">${Math.round(stats.avgScore)}</div>
                    <div class="stat-label">平均分</div>
                </div>
                <div class="stat-card">
                    <div class="stat-icon">⏱️</div>
                    <div class="stat-value" id="totalTime">${this.formatDuration(stats.totalTime)}</div>
                    <div class="stat-label">总游戏时长</div>
                </div>
            `;

            // 加载游戏历史
            const history = await api.getHistory(1, 10);
            const historyList = document.getElementById('historyList');

            if (history.records.length === 0) {
                historyList.innerHTML = '<div class="history-item"><span style="color: var(--text-muted);">暂无游戏记录</span></div>';
            } else {
                historyList.innerHTML = history.records.map(record => `
                    <div class="history-item">
                        <span class="history-score">${record.score} 分</span>
                        <span class="history-duration">${Math.floor(record.duration / 60)}分${record.duration % 60}秒</span>
                        <span class="history-date">${this.formatDate(record.played_at)}</span>
                    </div>
                `).join('');
            }

        } catch (error) {
            console.error('加载统计错误:', error);
        }
    },

    // 更新最高分显示
    updateBestScore(score) {
        const bestScoreEl = document.getElementById('bestScore');
        const current = parseInt(bestScoreEl.textContent) || 0;
        if (score > current) {
            bestScoreEl.textContent = score;
        }
    },

    // 格式化日期
    formatDate(dateStr) {
        if (!dateStr) return '-';
        const date = new Date(dateStr);
        const now = new Date();
        const diff = now - date;

        // 今天
        if (diff < 24 * 60 * 60 * 1000 && date.getDate() === now.getDate()) {
            return `今天 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
        }

        // 昨天
        const yesterday = new Date(now);
        yesterday.setDate(yesterday.getDate() - 1);
        if (date.getDate() === yesterday.getDate() && date.getMonth() === yesterday.getMonth()) {
            return `昨天 ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
        }

        // 其他日期
        return `${date.getMonth() + 1}/${date.getDate()} ${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`;
    },

    // 格式化时长
    formatDuration(seconds) {
        if (!seconds) return '0分钟';
        const hours = Math.floor(seconds / 3600);
        const minutes = Math.floor((seconds % 3600) / 60);

        if (hours > 0) {
            return `${hours}小时${minutes}分钟`;
        }
        return `${minutes}分钟`;
    },

    // HTML 转义
    escapeHtml(str) {
        const div = document.createElement('div');
        div.textContent = str;
        return div.innerHTML;
    },

    // 绑定事件
    bindEvents() {
        // 导航链接点击
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const page = link.dataset.page;

                // 统计页面需要登录
                if (page === 'stats' && !auth.isLoggedIn()) {
                    auth.showModal('login');
                    return;
                }

                this.switchPage(page);
            });
        });

        // 排行榜筛选
        document.querySelectorAll('.filter-tab').forEach(tab => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('.filter-tab').forEach(t => t.classList.remove('active'));
                tab.classList.add('active');
                this.loadLeaderboard(tab.dataset.filter);
            });
        });
    }
};

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', async () => {
    // 初始化认证
    auth.bindEvents();
    await auth.init();

    // 初始化 UI
    ui.init();

    // 初始化游戏
    if (window.game) {
        game.init();
    }
});

// 导出到全局
window.ui = ui;
