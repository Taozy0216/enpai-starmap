// js/markers.js
// ====== 标记点管理模块 ======

// 加载所有标记
function loadAllMarkers() {
    if (!markersLayer) {
        console.warn('markersLayer 未初始化，跳过加载');
        return;
    }
    markersLayer.clearLayers();
    entrepreneurData.forEach(entrepreneur => {
        addMarker(entrepreneur);
    });
    updateStats();
}

// 添加单个标记
function addMarker(entrepreneur) {
    const color = CONFIG.DOMAIN_COLORS[entrepreneur.domain] || CONFIG.DOMAIN_COLORS['其他'];
    const pulseClass = entrepreneur.active ? ' pulse' : '';

    const icon = L.divIcon({
        className: 'custom-marker',
        html: `<div class="marker-dot${pulseClass}" style="background:${color};"></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
    });

    const marker = L.marker([entrepreneur.lat, entrepreneur.lng], { icon: icon });

    marker.bindTooltip(`
        <strong>${entrepreneur.name}</strong><br>
        <small>${entrepreneur.organization}</small><br>
        <small>📍 ${entrepreneur.city}</small>
    `, {
        direction: 'top',
        offset: [0, -15]
    });

    marker.on('click', () => {
        showDetail(entrepreneur);
    });

    marker._entrepreneurData = entrepreneur;
    markersLayer.addLayer(marker);
}

// 显示筛选后的标记
function displayFilteredMarkers(dataArray) {
    markersLayer.clearLayers();
    dataArray.forEach(e => addMarker(e));
    updateStats(dataArray.length);
    if (dataArray.length > 0) {
        const bounds = dataArray.map(e => [e.lat, e.lng]);
        map.fitBounds(bounds, { padding: [60, 60], maxZoom: 8 });
    }
}

// 定位到创业者
function locateEntrepreneur(id) {
    const entrepreneur = entrepreneurData.find(e => e.id === id);
    if (entrepreneur) showDetail(entrepreneur);
}

// 重置所有
function resetAll() {
    document.getElementById('areaInput').value = '';
    document.getElementById('keywordInput').value = '';
    document.getElementById('domainFilter').value = '';
    document.getElementById('stageFilter').value = '';
    loadAllMarkers();
    map.setView(CONFIG.MAP_DEFAULT_CENTER, CONFIG.MAP_DEFAULT_ZOOM);
    closeDetail();
    showToast('已重置为全部数据');
}

// 关联线
function drawConnectionLines(entrepreneur) {
    clearConnectionLines();
    if (!entrepreneur.relatedIds) return;

    entrepreneur.relatedIds.forEach(rid => {
        const related = entrepreneurData.find(e => e.id === rid);
        if (related) {
            const line = L.polyline(
                [[entrepreneur.lat, entrepreneur.lng], [related.lat, related.lng]],
                { color: '#6366f1', weight: 2, opacity: 0.5, dashArray: '8, 8', className: 'connection-line' }
            ).addTo(map);
            line.bringToBack();
            connectionLines.push(line);
        }
    });
}

function clearConnectionLines() {
    connectionLines.forEach(line => map.removeLayer(line));
    connectionLines = [];
}