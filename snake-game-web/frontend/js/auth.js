// 用户认证管理
const auth = {
    currentUser: null,

    // 初始化 - 检查是否已登录
    async init() {
        const token = api.getToken();
        if (token) {
            try {
                const data = await api.getMe();
                this.currentUser = data.user;
                this.updateUI();
            } catch (error) {
                console.log('Token 无效，清除登录状态');
                this.logout();
            }
        } else {
            this.updateUI();
        }
    },

    // 更新 UI 显示
    updateUI() {
        const userNav = document.getElementById('userNav');
        const authNav = document.getElementById('authNav');
        const displayUsername = document.getElementById('displayUsername');

        if (this.currentUser) {
            userNav.classList.add('show');
            authNav.classList.add('hidden');
            displayUsername.textContent = this.currentUser.username;
        } else {
            userNav.classList.remove('show');
            authNav.classList.remove('hidden');
            displayUsername.textContent = '';
        }
    },

    // 登录
    async login(username, password) {
        const data = await api.login(username, password);
        api.setToken(data.token);
        this.currentUser = data.user;
        this.updateUI();
        this.hideModal();
        return data;
    },

    // 注册
    async register(username, password) {
        const data = await api.register(username, password);
        api.setToken(data.token);
        this.currentUser = data.user;
        this.updateUI();
        this.hideModal();
        return data;
    },

    // 登出
    logout() {
        api.clearToken();
        this.currentUser = null;
        this.updateUI();
        // 切换到游戏页面
        if (window.ui) {
            ui.switchPage('game');
        }
    },

    // 显示模态框
    showModal(type = 'login') {
        const modal = document.getElementById('authModal');
        const loginForm = document.getElementById('loginForm');
        const registerForm = document.getElementById('registerForm');

        modal.classList.add('show');

        if (type === 'login') {
            loginForm.classList.remove('hidden');
            registerForm.classList.add('hidden');
        } else {
            loginForm.classList.add('hidden');
            registerForm.classList.remove('hidden');
        }

        // 清除错误信息
        document.getElementById('loginError').textContent = '';
        document.getElementById('registerError').textContent = '';
    },

    // 隐藏模态框
    hideModal() {
        const modal = document.getElementById('authModal');
        modal.classList.remove('show');

        // 清除表单
        document.getElementById('loginUsername').value = '';
        document.getElementById('loginPassword').value = '';
        document.getElementById('registerUsername').value = '';
        document.getElementById('registerPassword').value = '';
        document.getElementById('confirmPassword').value = '';
    },

    // 是否已登录
    isLoggedIn() {
        return this.currentUser !== null;
    },

    // 绑定事件
    bindEvents() {
        // 显示登录模态框
        document.getElementById('showLoginBtn').addEventListener('click', () => {
            this.showModal('login');
        });

        // 显示注册模态框
        document.getElementById('showRegisterBtn').addEventListener('click', () => {
            this.showModal('register');
        });

        // 关闭模态框
        document.getElementById('closeModal').addEventListener('click', () => {
            this.hideModal();
        });

        // 点击模态框外部关闭
        document.getElementById('authModal').addEventListener('click', (e) => {
            if (e.target.id === 'authModal') {
                this.hideModal();
            }
        });

        // 切换到注册
        document.getElementById('switchToRegister').addEventListener('click', (e) => {
            e.preventDefault();
            this.showModal('register');
        });

        // 切换到登录
        document.getElementById('switchToLogin').addEventListener('click', (e) => {
            e.preventDefault();
            this.showModal('login');
        });

        // 登录提交
        document.getElementById('loginSubmit').addEventListener('click', async () => {
            const username = document.getElementById('loginUsername').value.trim();
            const password = document.getElementById('loginPassword').value;
            const errorEl = document.getElementById('loginError');

            if (!username || !password) {
                errorEl.textContent = '请输入用户名和密码';
                return;
            }

            try {
                await this.login(username, password);
            } catch (error) {
                errorEl.textContent = error.message;
            }
        });

        // 注册提交
        document.getElementById('registerSubmit').addEventListener('click', async () => {
            const username = document.getElementById('registerUsername').value.trim();
            const password = document.getElementById('registerPassword').value;
            const confirmPassword = document.getElementById('confirmPassword').value;
            const errorEl = document.getElementById('registerError');

            if (!username || !password || !confirmPassword) {
                errorEl.textContent = '请填写所有字段';
                return;
            }

            if (password !== confirmPassword) {
                errorEl.textContent = '两次输入的密码不一致';
                return;
            }

            try {
                await this.register(username, password);
            } catch (error) {
                errorEl.textContent = error.message;
            }
        });

        // 登出
        document.getElementById('logoutBtn').addEventListener('click', () => {
            this.logout();
        });

        // 回车键提交
        ['loginUsername', 'loginPassword'].forEach(id => {
            document.getElementById(id).addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    document.getElementById('loginSubmit').click();
                }
            });
        });

        ['registerUsername', 'registerPassword', 'confirmPassword'].forEach(id => {
            document.getElementById(id).addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    document.getElementById('registerSubmit').click();
                }
            });
        });
    }
};

// 导出到全局
window.auth = auth;
