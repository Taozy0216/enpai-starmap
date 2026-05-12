// ====== API交互模块 ======
const API = {
    // 通用请求方法
    async request(endpoint, options = {}) {
        const url = `${CONFIG.API_BASE_URL}${endpoint}`;
        const token = Auth.getToken();

        const headers = {
            'Content-Type': 'application/json',
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            ...options.headers
        };

        try {
            const response = await fetch(url, {
                ...options,
                headers
            });

            const data = await response.json();

            if (!response.ok) {
                // 如果是401，清除登录状态
                if (response.status === 401) {
                    Auth.logout();
                }
                throw new Error(data.message || '请求失败');
            }

            return data;
        } catch (error) {
            if (error.name === 'TypeError' && error.message === 'Failed to fetch') {
                throw new Error('网络连接失败，请检查网络');
            }
            throw error;
        }
    },

    // 获取所有创业者
    async getEntrepreneurs() {
        return this.request('/entrepreneurs');
    },

    // 获取单个创业者
    async getEntrepreneur(id) {
        return this.request(`/entrepreneurs/${id}`);
    },

    // 添加创业者
    async addEntrepreneur(data) {
        return this.request('/entrepreneurs', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    },

    // 更新创业者
    async updateEntrepreneur(id, data) {
        return this.request(`/entrepreneurs/${id}`, {
            method: 'PUT',
            body: JSON.stringify(data)
        });
    },

    // 删除创业者
    async deleteEntrepreneur(id) {
        return this.request(`/entrepreneurs/${id}`, {
            method: 'DELETE'
        });
    },

    // 添加时间轴事件
    async addTimelineEvent(id, eventData) {
        return this.request(`/entrepreneurs/${id}/timeline`, {
            method: 'POST',
            body: JSON.stringify(eventData)
        });
    }
};