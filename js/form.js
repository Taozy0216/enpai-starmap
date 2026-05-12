// ====== 表单处理模块 ======

// 打开添加表单
function openAddForm() {
    if (!Auth.isLoggedIn()) {
        showToast('请先登录后再添加数据', 'warning');
        showLoginModal();
        return;
    }

    document.getElementById('modalTitle').textContent = '添加创业家数据';
    document.getElementById('formId').value = '';
    document.getElementById('dataForm').reset();
    document.getElementById('dataModal').classList.remove('hidden');
}

// 打开编辑表单
function openEditForm(id) {
    if (!Auth.isLoggedIn()) {
        showToast('请先登录后再编辑数据', 'warning');
        return;
    }

    const entrepreneur = entrepreneurData.find(e => e.id === id);
    if (!entrepreneur) return;

    document.getElementById('modalTitle').textContent = `编辑 - ${entrepreneur.name}`;
    document.getElementById('formId').value = entrepreneur.id;
    document.getElementById('formName').value = entrepreneur.name || '';
    document.getElementById('formOrg').value = entrepreneur.organization || '';
    document.getElementById('formPosition').value = entrepreneur.position || '';
    document.getElementById('formCity').value = entrepreneur.city || '';
    document.getElementById('formPhone').value = entrepreneur.phone || '';
    document.getElementById('formDomain').value = entrepreneur.domain || '';
    document.getElementById('formDesc').value = entrepreneur.description || '';
    document.getElementById('formProjects').value = (entrepreneur.projects || []).join(', ');
    document.getElementById('formResources').value = (entrepreneur.resources || []).join(', ');
    document.getElementById('formNeeds').value = (entrepreneur.needs || []).join(', ');
    document.getElementById('formRelated').value = (entrepreneur.relatedIds || []).join(',');
    document.getElementById('dataModal').classList.remove('hidden');
}

// 保存数据
async function saveData() {
    const formId = document.getElementById('formId').value;
    const name = document.getElementById('formName').value.trim();
    const org = document.getElementById('formOrg').value.trim();
    const city = document.getElementById('formCity').value.trim();
    const domain = document.getElementById('formDomain').value;

    if (!name || !org || !city || !domain) {
        showToast('请填写必填字段（姓名、组织、城市、领域）');
        return;
    }

    const coords = CONFIG.CITY_COORDINATES[city] || {
        lat: 32.0 + Math.random() * 4,
        lng: 110.0 + Math.random() * 4
    };

    const data = {
        name,
        organization: org,
        position: document.getElementById('formPosition').value.trim(),
        city,
        district: '',
        lat: coords.lat + (Math.random() - 0.5) * 0.05,
        lng: coords.lng + (Math.random() - 0.5) * 0.05,
        phone: document.getElementById('formPhone').value.trim(),
        domain,
        tags: [domain],
        resources: document.getElementById('formResources').value.split(',').map(s => s.trim()).filter(Boolean),
        needs: document.getElementById('formNeeds').value.split(',').map(s => s.trim()).filter(Boolean),
        stage: '初创期',
        description: document.getElementById('formDesc').value.trim(),
        projects: document.getElementById('formProjects').value.split(',').map(s => s.trim()).filter(Boolean),
        relatedIds: document.getElementById('formRelated').value.split(',').map(s => s.trim()).filter(Boolean),
        lastUpdate: new Date().toISOString().split('T')[0],
        active: true,
        joinLxpt: false,
        skill: '',
        skillDetail: ''
    };

    try {
        if (formId) {
            // 更新
            const result = await API.updateEntrepreneur(formId, data);
            const index = entrepreneurData.findIndex(e => e.id === formId);
            if (index !== -1) {
                entrepreneurData[index] = result.data;
            }
            showToast('✅ 数据更新成功！');
        } else {
            // 新增
            const result = await API.addEntrepreneur(data);
            entrepreneurData.push(result.data);
            showToast('✅ 新数据添加成功！');
        }

        loadAllMarkers();
        closeModal();

        // 显示刚保存的数据
        const savedData = formId ?
            entrepreneurData.find(e => e.id === formId) :
            entrepreneurData[entrepreneurData.length - 1];
        if (savedData) showDetail(savedData);

    } catch (error) {
        showToast('保存失败: ' + error.message, 'error');
    }
}

// 删除数据
async function deleteData(id) {
    if (!Auth.isLoggedIn()) {
        showToast('请先登录', 'warning');
        return;
    }

    if (!confirm('确定要删除这条数据吗？此操作不可恢复。')) return;

    try {
        await API.deleteEntrepreneur(id);
        const index = entrepreneurData.findIndex(e => e.id === id);
        if (index !== -1) {
            const name = entrepreneurData[index].name;
            entrepreneurData.splice(index, 1);
            loadAllMarkers();
            closeDetail();
            showToast(`已删除 "${name}" 的数据`);
        }
    } catch (error) {
        showToast('删除失败: ' + error.message, 'error');
    }
}

// 导出数据
function exportData() {
    const jsonStr = JSON.stringify(entrepreneurData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `恩派公益星图_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('📥 数据已导出！');
}

// 关闭模态框
function closeModal() {
    document.getElementById('dataModal').classList.add('hidden');
}

// 生成ID
function generateId() {
    const now = new Date();
    return now.getFullYear().toString().slice(2) +
        String(now.getMonth() + 1).padStart(2, '0') +
        String(now.getDate()).padStart(2, '0') +
        String(Math.floor(Math.random() * 1000)).padStart(3, '0');
}