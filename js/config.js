// ====== 全局配置 ======
const CONFIG = {
    // API基础地址 - 部署时修改为实际地址
    API_BASE_URL: window.location.origin + '/api',

    // 地图默认设置
    MAP_DEFAULT_CENTER: [32.5, 110.0],
    MAP_DEFAULT_ZOOM: 5,
    MAP_MIN_ZOOM: 3,
    MAP_MAX_ZOOM: 18,

    // 高德地图瓦片
    MAP_TILE_URL: 'https://webrd0{s}.is.autonavi.com/appmaptile?lang=zh_cn&size=1&scale=1&style=8&x={x}&y={y}&z={z}',
    MAP_TILE_SUBDOMAINS: ['1', '2', '3', '4'],

    // 领域颜色映射
    DOMAIN_COLORS: {
        '养老': '#e74c3c',
        '环保': '#2ecc71',
        '教育': '#3498db',
        '儿童': '#9b59b6',
        '社区': '#f39c12',
        '健康': '#1abc9c',
        '其他': '#95a5a6'
    },

    // 领域图标
    DOMAIN_ICONS: {
        '养老': '🏠',
        '环保': '🌿',
        '教育': '📚',
        '儿童': '👶',
        '社区': '🏘️',
        '健康': '💊',
        '其他': '🌟'
    },

    // 时间轴事件类型配置
    TIMELINE_TYPES: {
        'milestone': { icon: '🚩', label: '里程碑', color: '#3498db' },
        'achievement': { icon: '🏆', label: '成就', color: '#f39c12' },
        'challenge': { icon: '💪', label: '挑战', color: '#e74c3c' },
        'pivot': { icon: '🔄', label: '转型', color: '#9b59b6' },
        'decision': { icon: '✅', label: '决策', color: '#2ecc71' },
        'learning': { icon: '📖', label: '学习', color: '#1abc9c' },
        'personal': { icon: '🧘', label: '个人', color: '#95a5a6' }
    },

    // 城市坐标映射
    CITY_COORDINATES: {
        "上海": { lat: 31.2304, lng: 121.4737 },
        "北京": { lat: 39.9042, lng: 116.4074 },
        "深圳": { lat: 22.5431, lng: 114.0579 },
        "广州": { lat: 23.1291, lng: 113.2644 },
        "成都": { lat: 30.5728, lng: 104.0668 },
        "昆明": { lat: 25.0389, lng: 102.7035 },
        "长沙": { lat: 28.1941, lng: 112.9903 },
        "郑州": { lat: 34.7466, lng: 113.6253 },
        "武汉": { lat: 30.5928, lng: 114.3055 },
        "杭州": { lat: 30.2741, lng: 120.1551 },
        "南京": { lat: 32.0603, lng: 118.7969 },
        "重庆": { lat: 29.4316, lng: 106.9123 },
        "西安": { lat: 34.3416, lng: 108.9398 },
        "天津": { lat: 39.3434, lng: 117.3616 },
        "苏州": { lat: 31.2990, lng: 120.5853 },
        "厦门": { lat: 24.4798, lng: 118.0894 },
        "青岛": { lat: 36.0671, lng: 120.3826 },
        "大连": { lat: 38.9140, lng: 121.6147 },
        "东莞": { lat: 23.0208, lng: 113.7520 },
        "南宁": { lat: 22.8170, lng: 108.3665 },
        "西昌": { lat: 27.8945, lng: 102.2644 },
        "甘孜": { lat: 30.0553, lng: 101.9648 },
        "鄂尔多斯": { lat: 39.8223, lng: 109.9968 },
        "孝感": { lat: 30.9248, lng: 113.9267 },
        "香港": { lat: 22.3193, lng: 114.1694 }
    }
};

// 冻结配置对象，防止意外修改
Object.freeze(CONFIG);
Object.freeze(CONFIG.DOMAIN_COLORS);
Object.freeze(CONFIG.DOMAIN_ICONS);
Object.freeze(CONFIG.TIMELINE_TYPES);