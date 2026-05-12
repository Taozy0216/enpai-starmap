// ====== 主入口模块 ======

// 全局变量

let isInitialized = false;

// Toast提示
function showToast(message, type = '') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    // 设置图标
    let icon = '';
    switch (type) {
        case 'success': icon = '✅ '; break;
        case 'error': icon = '❌ '; break;
        case 'warning': icon = '⚠️ '; break;
        default: icon = '💬 ';
    }

    toast.textContent = icon + message;
    toast.className = 'toast';
    if (type) toast.classList.add(`toast-${type}`);
    toast.classList.remove('hidden');

    clearTimeout(toast._timeout);
    toast._timeout = setTimeout(() => {
        toast.classList.add('hidden');
    }, 2500);
}

// 初始化事件绑定
function initEventBindings() {
    // 搜索标签切换
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const tabName = tab.dataset.tab;
            document.getElementById('tabArea')?.classList.toggle('hidden', tabName !== 'area');
            document.getElementById('tabKeyword')?.classList.toggle('hidden', tabName !== 'keyword');
        });
    });

    // 回车搜索
    document.getElementById('areaInput')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchByArea();
    });

    document.getElementById('keywordInput')?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') searchByKeyword();
    });

    // 全局搜索
    const globalSearch = document.getElementById('globalSearch');
    if (globalSearch) {
        globalSearch.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                keywordSearch(globalSearch.value.trim());
            }
        });

        // 实时搜索建议
        globalSearch.addEventListener('input', debounce((e) => {
            const value = e.target.value.trim();
            if (value.length >= 2) {
                // 可以在这里添加搜索建议功能
            }
        }, 300));
    }

    // 模态框点击外部关闭
    document.getElementById('dataModal')?.addEventListener('click', function (e) {
        if (e.target === this) closeModal();
    });

    // 修复登录按钮事件绑定
    const loginBtn = document.getElementById('loginBtn');
    if (loginBtn) {
        loginBtn.addEventListener('click', (e) => {
            if (Auth.isLoggedIn()) {
                showUserMenu();
            } else {
                showLoginModal();
            }
        });
    }

    // 修复注册按钮事件绑定
    const registerBtn = document.getElementById('registerBtn');
    if (registerBtn) {
        registerBtn.addEventListener('click', (e) => {
            if (Auth.isLoggedIn()) {
                Auth.logout();
            } else {
                showRegisterModal();
            }
        });
    }

    // 添加数据按钮事件
    const addDataBtn = document.getElementById('addDataBtn');
    if (addDataBtn) {
        addDataBtn.addEventListener('click', openAddForm);
    }

    // 键盘快捷键
    document.addEventListener('keydown', (e) => {
        // Ctrl+K 聚焦搜索
        if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
            e.preventDefault();
            document.getElementById('globalSearch')?.focus();
        }
        // Escape 关闭详情面板
        if (e.key === 'Escape') {
            closeDetail();
            closeModal();
            // 关闭用户菜单
            const userMenu = document.querySelector('.user-dropdown');
            if (userMenu) {
                userMenu.remove();
            }
        }
    });

    // 窗口大小改变时更新地图
    window.addEventListener('resize', debounce(() => {
        if (map) {
            map.invalidateSize();
        }
    }, 200));
}

// 防抖函数
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 节流函数
function throttle(func, limit) {
    let inThrottle;
    return function (...args) {
        if (!inThrottle) {
            func.apply(this, args);
            inThrottle = true;
            setTimeout(() => inThrottle = false, limit);
        }
    };
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', async () => {
    // 防止重复初始化
    if (isInitialized) return;

    console.log('🌟 恩派公益星图 - 正在启动...');

    try {
        // 1. 验证令牌
        if (Auth.isLoggedIn()) {
            const isValid = await Auth.verifyToken();
            if (isValid) {
                currentUser = Auth.getUser();
                console.log(`👤 已登录用户: ${currentUser.name}`);
            } else {
                console.log('🔒 令牌已过期，请重新登录');
            }
        }

        // 2. 更新UI
        updateAuthUI();

        // 3. 初始化事件
        initEventBindings();

        // 4. 初始化地图
        await initMap();

        // 标记初始化完成
        isInitialized = true;

        console.log('✅ 恩派公益星图 - 启动完成！');
        console.log(`   📍 ${entrepreneurData.length} 位创业家已就绪`);
        console.log('   🗺️  点击地图标记查看详情');
        console.log('   🔍 使用顶部搜索栏或左侧面板筛选');
        console.log('   ⌨️  快捷键: Ctrl+K 聚焦搜索, Esc 关闭面板');

        // 恢复地图状态
        restoreMapState();

    } catch (error) {
        console.error('❌ 初始化失败:', error);
        showToast('系统初始化失败，请刷新页面重试', 'error');
    }
});

// 恢复地图状态
function restoreMapState() {
    try {
        const savedState = localStorage.getItem('map_state');
        if (savedState && map) {
            const state = JSON.parse(savedState);
            map.setView([state.lat, state.lng], state.zoom, { animate: false });
        }
    } catch (error) {
        console.warn('恢复地图状态失败:', error);
    }
}

// 页面卸载前保存状态
window.addEventListener('beforeunload', () => {
    if (map) {
        const center = map.getCenter();
        const zoom = map.getZoom();
        localStorage.setItem('map_state', JSON.stringify({
            lat: center.lat,
            lng: center.lng,
            zoom
        }));
    }
});

// 导出供外部使用
window.showToast = showToast;
window.refreshData = refreshData;
window.reloadMapData = reloadMapData;