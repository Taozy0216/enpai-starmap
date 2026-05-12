const fs = require('fs');
const path = require('path');

const mapDir = '/Users/taozeyu/Desktop/map';

const domainMap = {
    '养老': '养老', '养老服务': '养老', '社区养老': '养老',
    '教育': '教育', '教育公平': '教育',
    '儿童': '儿童', '困境儿童': '儿童', '儿童服务': '儿童',
    '环保': '环保', '绿色环保': '环保', '环境保护': '环保',
    '社区': '社区', '社区发展': '社区', '社区营造': '社区',
    '健康': '健康', '医疗健康': '健康',
    '残障融合': '残障', '青年发展': '青年', '乡村振兴': '乡村',
    '文化保育': '文化', '动物福利': '其他', '科技向善': '科技',
    '就业创业': '就业', '减灾防灾': '安全', '其他': '其他',
    '专业志愿服务': '志愿', '社区餐饮': '社区', '志愿参与': '志愿',
    '救灾': '安全', '创新创业': '就业', '空间运营': '社区',
    '公益传播': '传播'
};

const cityCoords = {
    "上海": { lat: 31.23, lng: 121.47 }, "北京": { lat: 39.90, lng: 116.41 },
    "深圳": { lat: 22.54, lng: 114.06 }, "广州": { lat: 23.13, lng: 113.26 },
    "成都": { lat: 30.57, lng: 104.07 }, "昆明": { lat: 25.04, lng: 102.70 },
    "长沙": { lat: 28.19, lng: 112.99 }, "武汉": { lat: 30.59, lng: 114.31 },
    "杭州": { lat: 30.27, lng: 120.16 }, "南京": { lat: 32.06, lng: 118.80 },
    "重庆": { lat: 29.43, lng: 106.91 }, "西安": { lat: 34.34, lng: 108.94 },
    "东莞": { lat: 23.02, lng: 113.75 }, "苏州": { lat: 31.30, lng: 120.59 },
    "天津": { lat: 39.34, lng: 117.36 }, "合肥": { lat: 31.82, lng: 117.23 },
    "宁波": { lat: 29.87, lng: 121.54 }, "无锡": { lat: 31.57, lng: 120.30 },
    "济南": { lat: 36.65, lng: 117.00 }, "厦门": { lat: 24.48, lng: 118.09 },
    "珠海": { lat: 22.27, lng: 113.58 }, "佛山": { lat: 23.02, lng: 113.12 },
    "惠州": { lat: 23.11, lng: 114.42 }, "兰州": { lat: 36.06, lng: 103.83 },
    "郑州": { lat: 34.75, lng: 113.63 }, "青岛": { lat: 36.07, lng: 120.38 },
    "大连": { lat: 38.91, lng: 121.61 }, "福州": { lat: 26.07, lng: 119.30 },
    "南宁": { lat: 22.82, lng: 108.37 }, "南昌": { lat: 28.68, lng: 115.86 },
    "温州": { lat: 28.00, lng: 120.70 }, "常州": { lat: 31.81, lng: 119.97 },
    "湖州": { lat: 30.87, lng: 120.09 }, "台州": { lat: 28.66, lng: 121.42 },
    "太仓": { lat: 31.45, lng: 121.10 }, "昆山": { lat: 31.38, lng: 120.98 },
    "镇江": { lat: 32.19, lng: 119.43 }, "扬州": { lat: 32.39, lng: 119.42 },
    "西昌": { lat: 27.89, lng: 102.26 }, "甘孜": { lat: 30.05, lng: 101.96 },
    "鄂尔多斯": { lat: 39.82, lng: 110.00 }, "孝感": { lat: 30.92, lng: 113.93 },
    "海口": { lat: 20.02, lng: 110.35 }, "香港": { lat: 22.32, lng: 114.17 },
    "威海": { lat: 37.51, lng: 122.12 }, "烟台": { lat: 37.54, lng: 121.39 },
    "临沂": { lat: 35.10, lng: 118.36 }, "济宁": { lat: 35.41, lng: 116.59 },
    "潍坊": { lat: 36.71, lng: 119.16 }, "淄博": { lat: 36.81, lng: 118.05 },
    "洛阳": { lat: 34.62, lng: 112.45 }, "宜昌": { lat: 30.69, lng: 111.29 },
    "襄阳": { lat: 32.01, lng: 112.12 }, "株洲": { lat: 27.83, lng: 113.13 },
    "九江": { lat: 29.71, lng: 116.00 }, "赣州": { lat: 25.83, lng: 114.93 },
    "宜春": { lat: 27.82, lng: 114.42 }, "绵阳": { lat: 31.47, lng: 104.68 },
    "德阳": { lat: 31.13, lng: 104.40 }, "宜宾": { lat: 28.75, lng: 104.62 },
    "南充": { lat: 30.80, lng: 106.11 }, "泸州": { lat: 28.87, lng: 105.44 },
    "桂林": { lat: 25.27, lng: 110.29 }, "柳州": { lat: 24.31, lng: 109.41 },
    "三亚": { lat: 18.25, lng: 109.51 }, "大理": { lat: 25.61, lng: 100.27 },
    "丽江": { lat: 26.86, lng: 100.23 }, "拉萨": { lat: 29.65, lng: 91.17 },
    "银川": { lat: 38.49, lng: 106.23 }, "西宁": { lat: 36.62, lng: 101.78 },
    "榆林": { lat: 38.29, lng: 109.73 }, "日照": { lat: 35.42, lng: 119.53 },
    "滨州": { lat: 37.38, lng: 118.02 }, "枣庄": { lat: 34.86, lng: 117.55 },
    "聊城": { lat: 36.46, lng: 115.99 }, "菏泽": { lat: 35.23, lng: 115.48 },
    "曲靖": { lat: 25.49, lng: 103.80 }, "毕节": { lat: 27.28, lng: 105.29 },
    "铜仁": { lat: 27.69, lng: 109.19 }, "陇南": { lat: 33.40, lng: 104.93 },
    "延边": { lat: 42.91, lng: 129.51 }, "赤峰": { lat: 42.26, lng: 118.89 },
    "黄山": { lat: 29.72, lng: 118.34 }, "芜湖": { lat: 31.35, lng: 118.43 },
    "长治": { lat: 36.20, lng: 113.12 }, "新乡": { lat: 35.30, lng: 113.93 },
    "荆州": { lat: 30.33, lng: 112.24 }, "黄冈": { lat: 30.45, lng: 114.88 },
    "十堰": { lat: 32.65, lng: 110.80 }, "永州": { lat: 26.42, lng: 111.61 },
    "潮州": { lat: 23.66, lng: 116.63 }, "清远": { lat: 23.68, lng: 113.06 },
    "湛江": { lat: 21.27, lng: 110.36 }, "萍乡": { lat: 27.62, lng: 113.85 },
    "澄迈": { lat: 19.74, lng: 110.00 }, "阳江": { lat: 21.86, lng: 111.98 },
    "彭州": { lat: 30.99, lng: 103.94 }, "阿坝": { lat: 31.90, lng: 102.22 },
    "昌江": { lat: 19.25, lng: 109.06 }, "阳西": { lat: 21.75, lng: 111.62 },
    "楚雄": { lat: 25.04, lng: 101.55 }, "普洱": { lat: 22.78, lng: 100.97 },
    "景洪": { lat: 22.01, lng: 100.80 }, "蒙自": { lat: 23.37, lng: 103.39 },
    "昭通": { lat: 27.34, lng: 103.72 }, "运城": { lat: 35.03, lng: 111.01 },
    "盐城": { lat: 33.35, lng: 120.16 }, "泰州": { lat: 32.46, lng: 119.92 },
    "宜兴": { lat: 31.36, lng: 119.82 }, "江阴": { lat: 31.92, lng: 120.26 },
    "常州": { lat: 31.81, lng: 119.97 }, "嘉兴": { lat: 30.77, lng: 120.76 },
    "金华": { lat: 29.08, lng: 119.65 }, "绍兴": { lat: 30.03, lng: 120.58 },
    "舟山": { lat: 30.02, lng: 122.21 }, "滁州": { lat: 32.26, lng: 118.33 },
    "淮南": { lat: 32.63, lng: 117.02 }, "铜陵": { lat: 30.93, lng: 117.82 },
    "拉萨": { lat: 29.65, lng: 91.17 }, "林芝": { lat: 29.65, lng: 94.36 }
};

function getCoord(cityRaw) {
    if (!cityRaw) return { lat: 32 + Math.random()*4, lng: 110 + Math.random()*4 };
    const city = cityRaw.replace(/[　\s]/g,'').split(',')[0].split('（')[0].split('(')[0];
    for (const [k, v] of Object.entries(cityCoords)) {
        if (city.includes(k) || k.includes(city)) {
            return { lat: v.lat + (Math.random()-0.5)*0.08, lng: v.lng + (Math.random()-0.5)*0.08 };
        }
    }
    // 尝试模糊匹配
    for (const [k, v] of Object.entries(cityCoords)) {
        if (city.length >= 2 && (city.substring(0,2) === k.substring(0,2))) {
            return { lat: v.lat + (Math.random()-0.5)*0.15, lng: v.lng + (Math.random()-0.5)*0.15 };
        }
    }
    return { lat: 32 + Math.random()*4, lng: 110 + Math.random()*4 };
}

function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    let inField = false;
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            inQuotes = !inQuotes;
            inField = true;
        } else if (char === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
            inField = false;
        } else {
            current += char;
            inField = true;
        }
    }
    result.push(current.trim());
    return result;
}

function parseCSV(content) {
    const lines = content.split('\n').filter(l => l.trim());
    if (lines.length < 2) return [];
    const headers = parseCSVLine(lines[0]).map(h => h.trim().replace(/﻿/g,'').replace(/\uFEFF/g,''));
    
    console.log('  列头:', headers.join(' | '));
    
    // 找到关键列的索引
    const idIdx = headers.findIndex(h => h === '用户ID');
    const nameIdx = headers.findIndex(h => h === '姓名');
    const orgIdx = headers.findIndex(h => h === '组织名字');
    const posIdx = headers.findIndex(h => h === '职位');
    const cityIdx = headers.findIndex(h => h.includes('区域') && h.includes('市'));
    const domainIdx = headers.findIndex(h => h === '领域/议题');
    const descIdx = headers.findIndex(h => h === '组织简介');
    const projectsIdx = headers.findIndex(h => h === '参与项目');
    const phoneIdx = headers.findIndex(h => h === '联系电话');
    const lxptIdx = headers.findIndex(h => h === '是否加入乐享平台');
    const revenueIdx = headers.findIndex(h => h.includes('营收'));
    const stageIdx = headers.findIndex(h => h.includes('参与程度') || h.includes('参与'));
    
    const result = [];
    for (let i = 1; i < lines.length; i++) {
        const vals = parseCSVLine(lines[i]);
        if (vals.length < 2) continue;
        
        const id = idIdx >= 0 ? vals[idIdx]?.trim() : '';
        const name = nameIdx >= 0 ? vals[nameIdx]?.trim() : '';
        
        if (!id || !name) continue;
        
        const row = {
            id,
            name,
            organization: orgIdx >= 0 ? vals[orgIdx]?.trim() : '',
            position: posIdx >= 0 ? vals[posIdx]?.trim() : '',
            city: cityIdx >= 0 ? vals[cityIdx]?.trim().replace(/[　\s]/g,'').split(',')[0] : '',
            domainStr: domainIdx >= 0 ? vals[domainIdx]?.trim() : '',
            description: descIdx >= 0 ? vals[descIdx]?.trim().replace(/[\n\r]/g,' ') : '',
            projectsStr: projectsIdx >= 0 ? vals[projectsIdx]?.trim() : '',
            phone: phoneIdx >= 0 ? vals[phoneIdx]?.trim() : '',
            joinLxpt: lxptIdx >= 0 ? vals[lxptIdx]?.trim() === '是' : false,
            revenue: revenueIdx >= 0 ? vals[revenueIdx]?.trim() : '',
        };
        
        result.push(row);
    }
    return result;
}

const csvFiles = [
    { file: '1号组.csv', label: '1号组' },
    { file: '3号组.csv', label: '3号组' },
    { file: '5号组.csv', label: '5号组' },
    { file: '2026社会创业家数据库_社会创业家数据库_机构信息.csv', label: '社会创业家数据库' }
];

let all = [];
const seen = new Set();
let totalCount = 0, skippedDup = 0, skippedNoOrg = 0;

csvFiles.forEach(({ file, label }) => {
    const fp = path.join(mapDir, file);
    console.log(`\n📂 读取: ${label} (${file})`);
    
    if (!fs.existsSync(fp)) {
        console.log(`  ❌ 文件不存在`);
        return;
    }
    
    const content = fs.readFileSync(fp, 'utf8');
    const rows = parseCSV(content);
    console.log(`  📊 解析到 ${rows.length} 行数据`);
    
    rows.forEach(row => {
        totalCount++;
        
        if (!row.id || !row.name) {
            skippedNoOrg++;
            return;
        }
        if (seen.has(row.id)) {
            skippedDup++;
            return;
        }
        seen.add(row.id);
        
        const city = row.city || '未知';
        const coord = getCoord(row.city);
        const domain = domainMap[row.domainStr] || '其他';
        
        // 标签
        const tags = [domain];
        if (row.domainStr) {
            row.domainStr.split(/[,，]/).forEach(t => {
                const tag = t.trim();
                if (tag && tag !== domain && !tags.includes(tag)) tags.push(tag);
            });
        }
        
        // 参与项目
        const projects = row.projectsStr ? 
            row.projectsStr.split(/[,，]/).map(p => p.trim()).filter(Boolean) : [];
        
        // 组织名称：如果为空但CSV中有，就用CSV的
        let orgName = row.organization || '';
        // 清理组织名称中不应该出现的内容
        orgName = orgName.replace(/[\\|]/g, '/').trim();
        
        // 职位清理
        let position = row.position || '';
        position = position.replace(/[\\|]/g, '/').trim();
        
        // 发展阶段
        let stage = '成熟期';
        if (row.revenue && row.revenue.includes('300万以上')) stage = '成熟期';
        else if (row.revenue && row.revenue.includes('50万以内')) stage = '初创期';
        else if (row.revenue && row.revenue.includes('50-300万')) stage = '成长期';
        
        all.push({
            id: row.id,
            name: row.name,
            organization: orgName || '未填写',
            position: position,
            city: city,
            district: '',
            lat: coord.lat,
            lng: coord.lng,
            phone: row.phone || '',
            domain: domain,
            tags: tags,
            resources: [],
            needs: [],
            stage: stage,
            description: (row.description || "").substring(0, 500),
            projects: projects,
            relatedIds: [],
            timeline: [],
            lastUpdate: new Date().toISOString().split('T')[0],
            active: true,
            joinLxpt: row.joinLxpt,
            skill: '',
            skillDetail: ''
        });
    });
});

console.log(`\n========================================`);
console.log(`📊 统计:`);
console.log(`  总行数: ${totalCount}`);
console.log(`  有效导入: ${all.length}`);
console.log(`  重复跳过: ${skippedDup}`);
console.log(`  无效跳过: ${skippedNoOrg}`);
console.log(`========================================`);

// 检查数据质量
const noOrg = all.filter(e => e.organization === '未填写' || !e.organization);
const noCity = all.filter(e => e.city === '未知' || !e.city);
const noProjects = all.filter(e => e.projects.length === 0);

console.log(`\n🔍 数据质量:`);
console.log(`  无组织名称: ${noOrg.length} 条`);
console.log(`  无城市: ${noCity.length} 条`);
console.log(`  无参与项目: ${noProjects.length} 条`);

if (noOrg.length > 0 && noOrg.length < 10) {
    console.log(`  无组织名称的ID: ${noOrg.map(e => e.id).join(', ')}`);
}

// 检查组织名称中是否包含项目名称
const suspicious = all.filter(e => 
    e.organization.includes('渣打社企') || 
    e.organization.includes('私董会') ||
    e.organization.includes('理想者大会') ||
    e.organization.includes('社创夜话')
);
if (suspicious.length > 0) {
    console.log(`\n⚠️ 组织名称中可能包含项目名的: ${suspicious.length} 条`);
    suspicious.forEach(e => {
        console.log(`  ${e.id} ${e.name}: org="${e.organization}" projects="${e.projects.join(', ')}"`);
    });
}

// 写入JSON
const outputPath = path.join(__dirname, '..', 'data', 'entrepreneurs.json');
fs.writeFileSync(outputPath, JSON.stringify(all, null, 2), 'utf8');
console.log(`\n✅ 写入: ${outputPath}`);
console.log(`📁 共 ${all.length} 条真实数据`);
