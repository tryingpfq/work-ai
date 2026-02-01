// API 基础 URL
const API_BASE = '/api';

// API 调用封装
const api = {
    // 获取存储的 token
    getToken() {
        return localStorage.getItem('token');
    },

    // 设置 token
    setToken(token) {
        localStorage.setItem('token', token);
    },

    // 清除 token
    clearToken() {
        localStorage.removeItem('token');
    },

    // 通用请求方法
    async request(endpoint, options = {}) {
        const token = this.getToken();

        const config = {
            ...options,
            headers: {
                'Content-Type': 'application/json',
                ...options.headers,
            },
        };

        if (token) {
            config.headers['Authorization'] = `Bearer ${token}`;
        }

        try {
            const response = await fetch(`${API_BASE}${endpoint}`, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || '请求失败');
            }

            return data;
        } catch (error) {
            console.error('API 请求错误:', error);
            throw error;
        }
    },

    // GET 请求
    get(endpoint) {
        return this.request(endpoint, { method: 'GET' });
    },

    // POST 请求
    post(endpoint, data) {
        return this.request(endpoint, {
            method: 'POST',
            body: JSON.stringify(data),
        });
    },

    // ============ 认证 API ============

    // 注册
    register(username, password) {
        return this.post('/auth/register', { username, password });
    },

    // 登录
    login(username, password) {
        return this.post('/auth/login', { username, password });
    },

    // 获取当前用户信息
    getMe() {
        return this.get('/auth/me');
    },

    // ============ 游戏 API ============

    // 提交分数
    submitScore(score, duration) {
        return this.post('/game/submit', { score, duration });
    },

    // 获取游戏历史
    getHistory(page = 1, limit = 20) {
        return this.get(`/game/history?page=${page}&limit=${limit}`);
    },

    // 获取个人统计
    getStats() {
        return this.get('/stats/me');
    },

    // ============ 排行榜 API ============

    // 获取排行榜
    getLeaderboard(filter = 'all', limit = 10) {
        return this.get(`/leaderboard?filter=${filter}&limit=${limit}`);
    },
};

// 导出到全局
window.api = api;
