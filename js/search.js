// ====== 搜索模块 ======

function searchByArea() {
    const area = document.getElementById('areaInput').value.trim();
    if (!area) { showToast('请输入城市名称'); return; }
    const filtered = entrepreneurData.filter(e =>
        e.city.includes(area) || (e.district && e.district.includes(area))
    );
    if (filtered.length === 0) { showToast('未找到"' + area + '"的创业者'); return; }
    displayFilteredMarkers(filtered);
    showToast('找到 ' + filtered.length + ' 位创业家');
}

function searchByKeyword() {
    const keyword = document.getElementById('keywordInput').value.trim();
    if (!keyword) { showToast('请输入搜索关键词'); return; }
    keywordSearch(keyword);
}

function quickSearch(keyword) {
    document.getElementById('keywordInput').value = keyword;
    keywordSearch(keyword);
}

function keywordSearch(keyword) {
    // 分割关键词：支持空格、逗号、顿号、中文逗号分隔
    const keywords = keyword
        .replace(/[,，、\s]+/g, ' ')  // 统一替换为空格
        .trim()
        .split(/\s+/)
        .filter(k => k.length > 0);
    
    const filtered = entrepreneurData.filter(e => {
        // 把所有文本拼接在一起
        const allText = [
            e.name, e.organization, e.description, e.domain, e.city, 
            e.position, e.skill, e.skillDetail,
            (e.tags || []).join(' '),
            (e.resources || []).join(' '),
            (e.needs || []).join(' '),
            (e.projects || []).join(' ')
        ].join(' ').toLowerCase();
        
        // 所有关键词都必须匹配（AND逻辑）
        return keywords.every(kw => allText.includes(kw.toLowerCase()));
    });
    
    if (filtered.length === 0) { 
        showToast('未找到与"' + keyword + '"相关的结果'); 
        return; 
    }
    displayFilteredMarkers(filtered);
    showToast('找到 ' + filtered.length + ' 条相关记录');
}

function applyFilter() {
    const domain = document.getElementById('domainFilter').value;
    const stage = document.getElementById('stageFilter').value;
    let filtered = entrepreneurData;
    if (domain) filtered = filtered.filter(e => e.domain === domain);
    if (stage) filtered = filtered.filter(e => e.stage === stage);
    if (filtered.length === 0) { showToast('没有符合筛选条件的结果'); return; }
    displayFilteredMarkers(filtered);
    showToast('筛选结果：' + filtered.length + ' 位创业家');
}

function globalSearch(keyword) {
    keywordSearch(keyword);
}
