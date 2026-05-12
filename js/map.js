// ====== 地图核心模块 ======
let map;
let markersLayer;
let connectionLines = [];

// 初始化地图
async function initMap() {
    // 创建地图实例
    map = L.map('map', {
        center: CONFIG.MAP_DEFAULT_CENTER,
        zoom: CONFIG.MAP_DEFAULT_ZOOM,
        zoomControl: false,
        attributionControl: false
    });

    // 添加瓦片图层
    L.tileLayer(CONFIG.MAP_TILE_URL, {
        subdomains: CONFIG.MAP_TILE_SUBDOMAINS,
        maxZoom: CONFIG.MAP_MAX_ZOOM,
        minZoom: CONFIG.MAP_MIN_ZOOM,
        attribution: '&copy; 高德地图'
    }).addTo(map);

    // 创建标记图层
    markersLayer = L.layerGroup().addTo(map);

    // 加载数据
    await initData();

    // 渲染标记
    loadAllMarkers();
    updateStats();

    // 绑定地图事件
    map.on('moveend', () => {
        // 可以在这里做按视野范围过滤等操作
    });

    console.log(`✅ 地图初始化完成！共 ${entrepreneurData.length} 位创业家`);
}

// 重新加载地图数据
async function reloadMapData() {
    await refreshData();
    loadAllMarkers();
    updateStats();
}

// 显示地图加载状态
function showMapLoading() {
    const loadingEl = document.createElement('div');
    loadingEl.className = 'map-loading';
    loadingEl.id = 'mapLoading';
    loadingEl.innerHTML = `
        <div class="spinner"></div>
        <span>加载中...</span>
    `;
    document.querySelector('.map-wrapper').appendChild(loadingEl);
}

function hideMapLoading() {
    const loadingEl = document.getElementById('mapLoading');
    if (loadingEl) {
        loadingEl.remove();
    }
}

// 更新统计
function updateStats(count) {
    const cnt = count !== undefined ? count : entrepreneurData.length;
    const statsEl = document.getElementById('statsCount');
    if (statsEl) {
        statsEl.innerHTML = `共 <strong>${cnt}</strong> 位创业家`;
    }
}

// 获取地图当前视野范围
function getMapBounds() {
    const bounds = map.getBounds();
    return {
        north: bounds.getNorth(),
        south: bounds.getSouth(),
        east: bounds.getEast(),
        west: bounds.getWest()
    };
}

// 按视野范围过滤
function filterByViewport() {
    const bounds = getMapBounds();
    const visible = entrepreneurData.filter(e => {
        return e.lat >= bounds.south &&
            e.lat <= bounds.north &&
            e.lng >= bounds.west &&
            e.lng <= bounds.east;
    });
    return visible;
}