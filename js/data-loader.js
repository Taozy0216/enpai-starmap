// ====== 数据加载器 ======

async function loadDataFromServer() {
    try {
        const response = await fetch('/api/entrepreneurs');
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const result = await response.json();
        if (result && result.success && result.data && result.data.length > 0) {
            entrepreneurData = result.data;
            console.log('✅ 从服务器加载了 ' + entrepreneurData.length + ' 条数据');
            return true;
        }
        return false;
    } catch (error) {
        console.warn('⚠️ 无法连接服务器:', error.message);
        return false;
    }
}

async function initData() {
    updateStatsText('加载中...');
    const ok = await loadDataFromServer();
    if (!ok) {
        updateStatsText('无数据');
        console.error('❌ 无法加载数据');
    }
    updateStats();
    return entrepreneurData;
}

async function refreshData() {
    updateStatsText('刷新中...');
    const ok = await loadDataFromServer();
    if (ok) {
        loadAllMarkers();
        updateStats();
        showToast('✅ 数据已刷新', 'success');
    } else {
        showToast('⚠️ 无法连接服务器', 'warning');
    }
}

function updateStatsText(text) {
    const el = document.getElementById('statsCount');
    if (el) el.innerHTML = text;
}

function updateStats(count) {
    const cnt = count !== undefined ? count : (entrepreneurData ? entrepreneurData.length : 0);
    const el = document.getElementById('statsCount');
    if (el) el.innerHTML = '共 <strong>' + cnt + '</strong> 位创业家';
}
