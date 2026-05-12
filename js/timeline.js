// js/timeline.js
// ====== 时间轴模块 ======

// 生成时间轴HTML
function generateTimelineHTML(entrepreneur) {
    if (entrepreneur.timeline && entrepreneur.timeline.length > 0) {
        return `
        <div class="detail-section">
            <h4>📅 发展历程 
                <button class="btn btn-sm" onclick="openTimelineEdit('${entrepreneur.id}')" style="float:right;font-size:11px;">
                    <i class="fas fa-plus"></i> 添加
                </button>
            </h4>
            <div class="timeline-container">
                ${entrepreneur.timeline.sort((a, b) => new Date(b.date) - new Date(a.date)).map((item, index) => {
            const config = CONFIG.TIMELINE_TYPES[item.type] || CONFIG.TIMELINE_TYPES['milestone'];
            return `
                    <div class="timeline-item">
                        <div class="timeline-dot" style="background:${config.color};" title="${config.label}">
                            ${config.icon}
                        </div>
                        <div class="timeline-content">
                            <div class="timeline-date">${item.date}</div>
                            <div class="timeline-text">${item.event}</div>
                            <span class="timeline-type" style="background:${config.color}20;color:${config.color};">${config.label}</span>
                            ${Auth.isLoggedIn() ? `
                            <button class="btn btn-xs" onclick="editTimelineItem('${entrepreneur.id}', ${index})" style="font-size:10px;padding:2px 6px;margin-left:6px;" title="编辑">✏️</button>
                            <button class="btn btn-xs btn-danger" onclick="deleteTimelineItem('${entrepreneur.id}', ${index})" style="font-size:10px;padding:2px 6px;" title="删除">🗑️</button>
                            ` : ''}
                        </div>
                    </div>
                    `;
        }).join('')}
            </div>
        </div>`;
    } else {
        return `
        <div class="detail-section">
            <h4>📅 发展历程 
                ${Auth.isLoggedIn() ? `<button class="btn btn-sm" onclick="openTimelineEdit('${entrepreneur.id}')" style="float:right;font-size:11px;"><i class="fas fa-plus"></i> 添加第一个事件</button>` : ''}
            </h4>
            <p style="color:var(--text-muted); font-size:13px; text-align:center; padding:20px;">暂无时间轴数据</p>
        </div>`;
    }
}

// 打开时间轴编辑
function openTimelineEdit(entrepreneurId) {
    if (!Auth.isLoggedIn()) {
        showToast('请先登录后再添加事件', 'warning');
        showLoginModal();
        return;
    }

    const entrepreneur = entrepreneurData.find(e => e.id === entrepreneurId);
    if (!entrepreneur) return;

    const newEvent = prompt(
        '添加发展历程事件\n\n格式：日期,事件内容,类型\n日期如：2024-03\n类型可选：milestone/achievement/challenge/pivot/decision/learning/personal\n\n示例：\n2024-03,完成首轮融资,achievement',
        ''
    );

    if (!newEvent) return;

    const parts = newEvent.split(',');
    if (parts.length >= 2) {
        const date = parts[0].trim();
        const event = parts[1].trim();
        const type = parts[2] ? parts[2].trim() : 'milestone';

        // 通过API添加
        API.addTimelineEvent(entrepreneurId, { date, event, type }).then(() => {
            if (!entrepreneur.timeline) entrepreneur.timeline = [];
            entrepreneur.timeline.push({ date, event, type });
            entrepreneur.lastUpdate = new Date().toISOString().split('T')[0];
            showDetail(entrepreneur);
            showToast('✅ 时间轴事件已添加！');
        }).catch(err => {
            showToast('添加失败: ' + err.message, 'error');
        });
    }
}

// 编辑时间轴事件
function editTimelineItem(entrepreneurId, index) {
    if (!Auth.isLoggedIn()) {
        showToast('请先登录', 'warning');
        return;
    }

    const entrepreneur = entrepreneurData.find(e => e.id === entrepreneurId);
    if (!entrepreneur || !entrepreneur.timeline) return;

    const item = entrepreneur.timeline[index];
    const newEvent = prompt(
        `编辑事件\n\n当前：${item.date} - ${item.event} (${item.type})\n\n格式：日期,事件内容,类型`,
        `${item.date},${item.event},${item.type}`
    );

    if (!newEvent) return;

    const parts = newEvent.split(',');
    if (parts.length >= 2) {
        entrepreneur.timeline[index] = {
            date: parts[0].trim(),
            event: parts[1].trim(),
            type: parts[2] ? parts[2].trim() : item.type
        };
        entrepreneur.lastUpdate = new Date().toISOString().split('T')[0];

        // 通过API更新
        API.updateEntrepreneur(entrepreneurId, { timeline: entrepreneur.timeline }).then(() => {
            showDetail(entrepreneur);
            showToast('✅ 事件已更新！');
        }).catch(err => {
            showToast('更新失败: ' + err.message, 'error');
        });
    }
}

// 删除时间轴事件
function deleteTimelineItem(entrepreneurId, index) {
    if (!Auth.isLoggedIn()) {
        showToast('请先登录', 'warning');
        return;
    }

    if (!confirm('确定要删除这条事件吗？')) return;

    const entrepreneur = entrepreneurData.find(e => e.id === entrepreneurId);
    if (!entrepreneur || !entrepreneur.timeline) return;

    entrepreneur.timeline.splice(index, 1);
    entrepreneur.lastUpdate = new Date().toISOString().split('T')[0];

    // 通过API更新
    API.updateEntrepreneur(entrepreneurId, { timeline: entrepreneur.timeline }).then(() => {
        showDetail(entrepreneur);
        showToast('🗑️ 事件已删除');
    }).catch(err => {
        showToast('删除失败: ' + err.message, 'error');
    });
}