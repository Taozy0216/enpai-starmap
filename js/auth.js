// ====== 认证模块 ======
const Auth = {
    // 存储键名
    STORAGE_KEYS: {
        TOKEN: 'enpai_star_map_token',
        USER: 'enpai_star_map_user'
    },

    // 获取令牌
    getToken() {
        return localStorage.getItem(this.STORAGE_KEYS.TOKEN);
    },

    // 获取用户信息
    getUser() {
        const userStr = localStorage.getItem(this.STORAGE_KEYS.USER);
        return userStr ? JSON.parse(userStr) : null;
    },

    // 保存认证信息
    saveAuth(token, user) {
        localStorage.setItem(this.STORAGE_KEYS.TOKEN, token);
        localStorage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(user));
    },

    // 检查是否已登录
    isLoggedIn() {
        return !!this.getToken();
    },

    // 登录
    async login(email, password) {
        const response = await fetch(`${CONFIG.API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || '登录失败');
        }

        this.saveAuth(data.token, data.user);
        return data;
    },

    // 注册
    async register(name, email, password, organization) {
        const response = await fetch(`${CONFIG.API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, email, password, organization })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || '注册失败');
        }

        this.saveAuth(data.token, data.user);
        return data;
    },

    // 退出登录
    logout() {
        localStorage.removeItem(this.STORAGE_KEYS.TOKEN);
        localStorage.removeItem(this.STORAGE_KEYS.USER);
        currentUser = null;
        updateAuthUI();
        showToast('已退出登录');
    },

    // 验证当前令牌
    async verifyToken() {
        if (!this.isLoggedIn()) return false;

        try {
            const response = await fetch(`${CONFIG.API_BASE_URL}/auth/me`, {
                headers: {
                    'Authorization': `Bearer ${this.getToken()}`
                }
            });

            if (!response.ok) {
                this.logout();
                return false;
            }

            const data = await response.json();
            localStorage.setItem(this.STORAGE_KEYS.USER, JSON.stringify(data.user));
            return true;
        } catch (error) {
            return false;
        }
    }
};

// 当前登录用户
let currentUser = Auth.getUser();

// 更新认证UI
function updateAuthUI() {
    const loginBtn = document.getElementById('loginBtn');
    const registerBtn = document.getElementById('registerBtn');
    const addDataBtn = document.getElementById('addDataBtn');

    if (Auth.isLoggedIn() && currentUser) {
        // 已登录状态
        if (loginBtn) {
            loginBtn.innerHTML = `<i class="fas fa-user"></i> ${currentUser.name}`;
            loginBtn.className = 'btn btn-icon';
            loginBtn.onclick = showUserMenu;
        }
        if (registerBtn) {
            registerBtn.innerHTML = '<i class="fas fa-sign-out-alt"></i> 退出';
            registerBtn.className = 'btn btn-outline';
            registerBtn.onclick = () => Auth.logout();
        }
        if (addDataBtn) {
            addDataBtn.style.display = 'inline-flex';
        }
    } else {
        // 未登录状态
        if (loginBtn) {
            loginBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> 登录';
            loginBtn.className = 'btn btn-outline';
            loginBtn.onclick = showLoginModal;
        }
        if (registerBtn) {
            registerBtn.innerHTML = '<i class="fas fa-user-plus"></i> 注册';
            registerBtn.className = 'btn btn-primary';
            registerBtn.onclick = showRegisterModal;
        }
        if (addDataBtn) {
            addDataBtn.style.display = 'none';
        }
    }
}

// 显示用户菜单
function showUserMenu() {
    // 移除已存在的菜单
    const existingMenu = document.querySelector('.user-dropdown');
    if (existingMenu) {
        existingMenu.remove();
        return;
    }

    const menu = document.createElement('div');
    menu.className = 'user-dropdown';
    menu.innerHTML = `
        <div class="user-dropdown-item">
            <i class="fas fa-user-circle"></i> ${currentUser.name}
        </div>
        <div class="user-dropdown-item">
            <i class="fas fa-envelope"></i> ${currentUser.email}
        </div>
        ${currentUser.organization ? `
        <div class="user-dropdown-item">
            <i class="fas fa-building"></i> ${currentUser.organization}
        </div>` : ''}
        <div class="user-dropdown-divider"></div>
        <div class="user-dropdown-item" onclick="showChangePasswordModal()">
            <i class="fas fa-key"></i> 修改密码
        </div>
        <div class="user-dropdown-item danger" onclick="Auth.logout()">
            <i class="fas fa-sign-out-alt"></i> 退出登录
        </div>
    `;

    const loginBtn = document.getElementById('loginBtn');
    loginBtn.parentElement.style.position = 'relative';
    loginBtn.parentElement.appendChild(menu);

    // 点击其他地方关闭菜单
    setTimeout(() => {
        document.addEventListener('click', function closeMenu(e) {
            if (!menu.contains(e.target) && e.target !== loginBtn) {
                menu.remove();
                document.removeEventListener('click', closeMenu);
            }
        });
    }, 100);
}

// 显示登录模态框
function showLoginModal() {
    const existingModal = document.querySelector('.auth-modal');
    if (existingModal) existingModal.remove();

    const modal = document.createElement('div');
    modal.className = 'modal-overlay auth-modal';
    modal.innerHTML = `
        <div class="modal-container">
            <div class="modal-header">
                <h3><i class="fas fa-sign-in-alt"></i> 登录</h3>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="auth-error" id="loginError"></div>
                <form id="loginForm" onsubmit="handleLogin(event)">
                    <div class="form-group">
                        <label>邮箱地址</label>
                        <input type="email" id="loginEmail" required placeholder="请输入邮箱" />
                    </div>
                    <div class="form-group">
                        <label>密码</label>
                        <input type="password" id="loginPassword" required placeholder="请输入密码" minlength="6" />
                    </div>
                    <button type="submit" class="btn btn-primary btn-block" id="loginSubmitBtn">
                        <i class="fas fa-sign-in-alt"></i> 登录
                    </button>
                </form>
                <div class="auth-footer">
                    还没有账号？<a onclick="switchToRegister()">立即注册</a>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener('click', function (e) {
        if (e.target === modal) modal.remove();
    });
}

// 显示注册模态框
function showRegisterModal() {
    const existingModal = document.querySelector('.auth-modal');
    if (existingModal) existingModal.remove();

    const modal = document.createElement('div');
    modal.className = 'modal-overlay auth-modal';
    modal.innerHTML = `
        <div class="modal-container">
            <div class="modal-header">
                <h3><i class="fas fa-user-plus"></i> 注册</h3>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="auth-error" id="registerError"></div>
                <form id="registerForm" onsubmit="handleRegister(event)">
                    <div class="form-group">
                        <label>姓名 *</label>
                        <input type="text" id="registerName" required placeholder="请输入您的姓名" />
                    </div>
                    <div class="form-group">
                        <label>邮箱地址 *</label>
                        <input type="email" id="registerEmail" required placeholder="请输入邮箱" />
                    </div>
                    <div class="form-group">
                        <label>所属组织</label>
                        <input type="text" id="registerOrg" placeholder="可选" />
                    </div>
                    <div class="form-group">
                        <label>密码 *</label>
                        <input type="password" id="registerPassword" required placeholder="至少6位密码" minlength="6" />
                    </div>
                    <div class="form-group">
                        <label>确认密码 *</label>
                        <input type="password" id="registerConfirmPassword" required placeholder="再次输入密码" minlength="6" />
                    </div>
                    <button type="submit" class="btn btn-primary btn-block" id="registerSubmitBtn">
                        <i class="fas fa-user-plus"></i> 注册
                    </button>
                </form>
                <div class="auth-footer">
                    已有账号？<a onclick="switchToLogin()">立即登录</a>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener('click', function (e) {
        if (e.target === modal) modal.remove();
    });
}

// 处理登录
async function handleLogin(event) {
    event.preventDefault();

    const email = document.getElementById('loginEmail').value.trim();
    const password = document.getElementById('loginPassword').value;
    const errorDiv = document.getElementById('loginError');
    const submitBtn = document.getElementById('loginSubmitBtn');

    errorDiv.classList.remove('show');
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 登录中...';

    try {
        const result = await Auth.login(email, password);
        currentUser = result.user;
        updateAuthUI();
        document.querySelector('.auth-modal')?.remove();
        showToast(`欢迎回来，${result.user.name}！`, 'success');

        // 重新加载数据
        loadEntrepreneursFromServer();
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.classList.add('show');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> 登录';
    }
}

// 处理注册
async function handleRegister(event) {
    event.preventDefault();

    const name = document.getElementById('registerName').value.trim();
    const email = document.getElementById('registerEmail').value.trim();
    const organization = document.getElementById('registerOrg').value.trim();
    const password = document.getElementById('registerPassword').value;
    const confirmPassword = document.getElementById('registerConfirmPassword').value;
    const errorDiv = document.getElementById('registerError');
    const submitBtn = document.getElementById('registerSubmitBtn');

    errorDiv.classList.remove('show');

    // 验证密码一致性
    if (password !== confirmPassword) {
        errorDiv.textContent = '两次输入的密码不一致';
        errorDiv.classList.add('show');
        return;
    }

    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> 注册中...';

    try {
        const result = await Auth.register(name, email, password, organization);
        currentUser = result.user;
        updateAuthUI();
        document.querySelector('.auth-modal')?.remove();
        showToast(`注册成功！欢迎加入，${result.user.name}！`, 'success');

        // 重新加载数据
        loadEntrepreneursFromServer();
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.classList.add('show');
    } finally {
        submitBtn.disabled = false;
        submitBtn.innerHTML = '<i class="fas fa-user-plus"></i> 注册';
    }
}

// 切换到注册
function switchToRegister() {
    document.querySelector('.auth-modal')?.remove();
    showRegisterModal();
}

// 切换到登录
function switchToLogin() {
    document.querySelector('.auth-modal')?.remove();
    showLoginModal();
}

// 显示修改密码模态框
function showChangePasswordModal() {
    document.querySelector('.user-dropdown')?.remove();

    const modal = document.createElement('div');
    modal.className = 'modal-overlay';
    modal.innerHTML = `
        <div class="modal-container" style="max-width:400px;">
            <div class="modal-header">
                <h3><i class="fas fa-key"></i> 修改密码</h3>
                <button class="modal-close" onclick="this.closest('.modal-overlay').remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="modal-body">
                <div class="auth-error" id="changePwdError"></div>
                <form onsubmit="handleChangePassword(event)">
                    <div class="form-group">
                        <label>原密码</label>
                        <input type="password" id="oldPassword" required placeholder="请输入原密码" />
                    </div>
                    <div class="form-group">
                        <label>新密码</label>
                        <input type="password" id="newPassword" required placeholder="请输入新密码" minlength="6" />
                    </div>
                    <div class="form-group">
                        <label>确认新密码</label>
                        <input type="password" id="confirmNewPassword" required placeholder="再次输入新密码" minlength="6" />
                    </div>
                    <button type="submit" class="btn btn-primary btn-block">
                        <i class="fas fa-save"></i> 保存修改
                    </button>
                </form>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    modal.addEventListener('click', function (e) {
        if (e.target === modal) modal.remove();
    });
}

// 处理修改密码
async function handleChangePassword(event) {
    event.preventDefault();

    const oldPassword = document.getElementById('oldPassword').value;
    const newPassword = document.getElementById('newPassword').value;
    const confirmNewPassword = document.getElementById('confirmNewPassword').value;
    const errorDiv = document.getElementById('changePwdError');

    errorDiv.classList.remove('show');

    if (newPassword !== confirmNewPassword) {
        errorDiv.textContent = '两次输入的新密码不一致';
        errorDiv.classList.add('show');
        return;
    }

    try {
        const response = await fetch(`${CONFIG.API_BASE_URL}/auth/password`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${Auth.getToken()}`
            },
            body: JSON.stringify({ oldPassword, newPassword })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || '修改失败');
        }

        document.querySelector('.modal-overlay')?.remove();
        showToast('密码修改成功！', 'success');
    } catch (error) {
        errorDiv.textContent = error.message;
        errorDiv.classList.add('show');
    }
}