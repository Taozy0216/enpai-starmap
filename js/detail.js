// js/detail.js
// ====== 详情面板模块 ======
let currentDetailId = null;

// 显示详情
function showDetail(entrepreneur) {
    currentDetailId = entrepreneur.id;
    const panel = document.getElementById('detailPanel');
    const title = document.getElementById('detailTitle');
    const body = document.getElementById('detailBody');

    panel.classList.remove('hidden');

    const domainIcon = CONFIG.DOMAIN_ICONS[entrepreneur.domain] || CONFIG.DOMAIN_ICONS['其他'];

    title.innerHTML = `${domainIcon} ${entrepreneur.name}`;

    // 关联人
    const relatedPeople = (entrepreneur.relatedIds || []).map(rid => {
        const person = entrepreneurData.find(e => e.id === rid);
        return person ? { id: rid, name: person.name, org: person.organization } : null;
    }).filter(Boolean);

    // 生成时间轴HTML
    const timelineHTML = generateTimelineHTML(entrepreneur);

    // 完整详情HTML
    body.innerHTML = `
        <div class="detail-section">
            <h4>📋 基本信息</h4>
            <div class="info-grid">
                <div class="info-item">
                    <label>组织</label>
                    <span>${entrepreneur.organization}</span>
                </div>
                <div class="info-item">
                    <label>职位</label>
                    <span>${entrepreneur.position || '未填写'}</span>
                </div>
                <div class="info-item">
                    <label>城市</label>
                    <span>📍 ${entrepreneur.city} ${entrepreneur.district || ''}</span>
                </div>
                <div class="info-item">
                    <label>领域</label>
                    <span style="color:${CONFIG.DOMAIN_COLORS[entrepreneur.domain]};">● ${entrepreneur.domain}</span>
                </div>
                <div class="info-item">
                    <label>联系电话</label>
                    <span>${entrepreneur.phone || '未填写'}</span>
                </div>
                <div class="info-item">
                    <label>最后更新</label>
                    <span>${entrepreneur.lastUpdate}</span>
                </div>
                <div class="info-item">
                    <label>发展阶段</label>
                    <span>${entrepreneur.stage}</span>
                </div>
                <div class="info-item">
                    <label>乐享平台</label>
                    <span>${entrepreneur.joinLxpt ? '✅ 已加入' : '⭕ 未加入'}</span>
                </div>
            </div>
        </div>
        
        ${entrepreneur.description ? `
        <div class="detail-section">
            <h4>📝 组织简介</h4>
            <p style="font-size:13px; line-height:1.8; color:#475569;">${entrepreneur.description}</p>
        </div>` : ''}
        
        ${entrepreneur.skill ? `
        <div class="detail-section" style="background:var(--warning-bg); border-radius:8px; padding:12px;">
            <h4>⭐ 可提炼的核心Skill</h4>
            <p style="font-weight:600; color:#92400e;">${entrepreneur.skill}</p>
            <p style="font-size:12px; color:#a16207;">${entrepreneur.skillDetail}</p>
        </div>` : ''}
        
        <div class="detail-section">
            <h4>🏷️ 业务标签</h4>
            <div class="resource-chips">
                ${(entrepreneur.tags || []).map(t => `<span class="chip-blue">${t}</span>`).join('')}
            </div>
        </div>
        
        ${entrepreneur.resources && entrepreneur.resources.length > 0 ? `
        <div class="detail-section">
            <h4>💎 拥有资源</h4>
            <div class="resource-chips">
                ${entrepreneur.resources.map(r => `<span class="chip-green">${r}</span>`).join('')}
            </div>
        </div>` : ''}
        
        ${entrepreneur.needs && entrepreneur.needs.length > 0 ? `
        <div class="detail-section">
            <h4>🔴 当前需求/瓶颈</h4>
            <div class="resource-chips">
                ${entrepreneur.needs.map(n => `<span class="chip-red">${n}</span>`).join('')}
            </div>
        </div>` : ''}
        
        <div class="detail-section">
            <h4>📁 参与项目</h4>
            <div class="resource-chips">
                ${(entrepreneur.projects || []).map(p => `<span class="chip-blue">${p}</span>`).join('')}
            </div>
        </div>
        
        ${timelineHTML}
        
        <div class="detail-section">
            <h4>🔗 关联创业者 (${relatedPeople.length})</h4>
            ${relatedPeople.length > 0 ? relatedPeople.map(rp => `
                <div class="relation-card" onclick="locateEntrepreneur('${rp.id}')">
                    <strong>${rp.name}</strong> - ${rp.org}
                    <br><small style="color:var(--text-secondary);">点击查看详情</small>
                </div>
            `).join('') : '<p style="color:var(--text-muted); font-size:13px;">暂无关联数据</p>'}
        </div>
    `;

    drawConnectionLines(entrepreneur);
    map.setView([entrepreneur.lat, entrepreneur.lng], 10, { animate: true });
}

// 关闭详情
function closeDetail() {
    document.getElementById('detailPanel').classList.add('hidden');
    currentDetailId = null;
    clearConnectionLines();
}