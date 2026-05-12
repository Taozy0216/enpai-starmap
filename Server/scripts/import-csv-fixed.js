const fs = require('fs');
const path = require('path');

const mapDir = '/Users/taozeyu/Desktop/map';

const domainMap = {
    '养老': '养老', '养老服务': '养老',
    '教育': '教育', '教育公平': '教育',
    '儿童': '儿童', '困境儿童': '儿童',
    '环保': '环保', '绿色环保': '环保',
    '社区': '社区', '社区发展': '社区', '社区营造': '社区',
    '健康': '健康', '医疗健康': '健康',
    '残障融合': '残障', '青年发展': '教育', '乡村振兴': '社区',
    '文化保育': '文化', '动物福利': '环保', '科技向善': '科技',
    '就业创业': '就业', '减灾防灾': '安全', '其他': '其他',
    '专业志愿服务': '社区', '社区餐饮': '社区', '志愿参与': '社区',
    '救灾': '安全', '创新创业': '就业', '空间运营': '社区',
    '公益传播': '传播', '文化艺术': '文化'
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
    "南宁": { lat: 22.82, lng: 108.37 }, "南昌": { lat: 28.68, lng: 115.86 },
    "温州": { lat: 28.00, lng: 120.70 }, "常州": { lat: 31.81, lng: 119.97 },
    "海口": { lat: 20.02, lng: 110.35 }, "香港": { lat: 22.32, lng: 114.17 },
    "西昌": { lat: 27.89, lng: 102.26 }, "甘孜": { lat: 30.05, lng: 101.96 },
    "鄂尔多斯": { lat: 39.82, lng: 110.00 }, "孝感": { lat: 30.92, lng: 113.93 },
    "太仓": { lat: 31.45, lng: 121.10 }, "昆山": { lat: 31.38, lng: 120.98 },
    "湖州": { lat: 30.87, lng: 120.09 }, "台州": { lat: 28.66, lng: 121.42 },
    "榆林": { lat: 38.29, lng: 109.73 }, "赤峰": { lat: 42.26, lng: 118.89 },
    "延边": { lat: 42.91, lng: 129.51 }, "曲靖": { lat: 25.49, lng: 103.80 },
    "毕节": { lat: 27.28, lng: 105.29 }, "铜仁": { lat: 27.69, lng: 109.19 },
    "陇南": { lat: 33.40, lng: 104.93 }, "黄山": { lat: 29.72, lng: 118.34 },
    "滁州": { lat: 32.26, lng: 118.33 }, "萍乡": { lat: 27.62, lng: 113.85 },
    "澄迈": { lat: 19.74, lng: 110.00 }, "彭州": { lat: 30.99, lng: 103.94 },
    "阿坝": { lat: 31.90, lng: 102.22 }, "潮州": { lat: 23.66, lng: 116.63 },
    "湛江": { lat: 21.27, lng: 110.36 }, "宜昌": { lat: 30.69, lng: 111.29 },
    "赣州": { lat: 25.83, lng: 114.93 }, "绵阳": { lat: 31.47, lng: 104.68 },
    "宜宾": { lat: 28.75, lng: 104.62 }, "南充": { lat: 30.80, lng: 106.11 },
    "桂林": { lat: 25.27, lng: 110.29 }, "大理": { lat: 25.61, lng: 100.27 },
    "银川": { lat: 38.49, lng: 106.23 }, "西宁": { lat: 36.62, lng: 101.78 },
    "运城": { lat: 35.03, lng: 111.01 }, "盐城": { lat: 33.35, lng: 120.16 },
    "泰州": { lat: 32.46, lng: 119.92 }, "扬州": { lat: 32.39, lng: 119.42 },
    "镇江": { lat: 32.19, lng: 119.43 }, "威海": { lat: 37.51, lng: 122.12 },
    "临沂": { lat: 35.10, lng: 118.36 }, "济宁": { lat: 35.41, lng: 116.59 },
    "日照": { lat: 35.42, lng: 119.53 }, "淄博": { lat: 36.81, lng: 118.05 },
    "洛阳": { lat: 34.62, lng: 112.45 }, "宜昌": { lat: 30.69, lng: 111.29 },
    "襄阳": { lat: 32.01, lng: 112.12 }, "荆州": { lat: 30.33, lng: 112.24 },
    "十堰": { lat: 32.65, lng: 110.80 }, "九江": { lat: 29.71, lng: 116.00 },
    "德阳": { lat: 31.13, lng: 104.40 }, "泸州": { lat: 28.87, lng: 105.44 },
    "江门": { lat: 22.58, lng: 113.08 }, "拉萨": { lat: 29.65, lng: 91.17 }
};

// 不应该出现在组织名称中的关键词
const invalidOrgKeywords = [
    '渣打社企', '私董会', '理想者大会', '社创夜话',
    '她山之力', '社企助力', 'B Corp', '000小时',
    '三期渣打', '二期渣打', '一期渣打',
    '1号组', '3号组', '5号组', '社创AI'
];

function isValidOrg(orgName) {
    if (!orgName || orgName === '未填写' || orgName.length < 2) return false;
    // 组织名称是纯数字或包含明显非组织名的内容
    if (/^\d+$/.test(orgName)) return false;
    for (const kw of invalidOrgKeywords) {
        if (orgName.includes(kw)) return false;
    }
    return true;
}

function getCoord(cityRaw) {
    if (!cityRaw) return { lat: 32 + Math.random()*4, lng: 110 + Math.random()*4 };
    const city = cityRaw.replace(/[　\s]/g,'').split(',')[0].split('（')[0].split('(')[0];
    for (const [k, v] of Object.entries(cityCoords)) {
        if (city.includes(k) || k.includes(city)) {
            return { lat: v.lat + (Math.random()-0.5)*0.08, lng: v.lng + (Math.random()-0.5)*0.08 };
        }
    }
    if (city.length >= 2) {
        for (const [k, v] of Object.entries(cityCoords)) {
            if (city.substring(0,2) === k.substring(0,2)) {
                return { lat: v.lat + (Math.random()-0.5)*0.15, lng: v.lng + (Math.random()-0.5)*0.15 };
            }
        }
    }
    return { lat: 32 + Math.random()*4, lng: 110 + Math.random()*4 };
}

function parseCSVLine(line) {
    const result = [];
    let current = '';
    let inQuotes = false;
    for (let i = 0; i < line.length; i++) {
        const char = line[i];
        if (char === '"') {
            inQuotes = !inQuotes;
        } else if (char === ',' && !inQuotes) {
            result.push(current.trim());
            current = '';
        } else {
            current += char;
        }
    }
    result.push(current.trim());
    return result;
}

function parseCSV(content) {
    const lines = content.split('\n').filter(l => l.trim());
    if (lines.length < 2) return [];
    const headers = parseCSVLine(lines[0]).map(h => h.trim().replace(/﻿/g,'').replace(/\uFEFF/g,''));
    
    const fieldMap = {};
    headers.forEach((h, idx) => {
        const clean = h.trim();
        if (clean === '用户ID') fieldMap.id = idx;
        else if (clean === '姓名') fieldMap.name = idx;
        else if (clean === '组织名字') fieldMap.org = idx;
        else if (clean === '职位') fieldMap.position = idx;
        else if (clean === '区域（市）' || clean === '区域') fieldMap.city = idx;
        else if (clean === '领域/议题') fieldMap.domain = idx;
        else if (clean === '组织简介') fieldMap.desc = idx;
        else if (clean === '参与项目') fieldMap.projects = idx;
        else if (clean === '联系电话') fieldMap.phone = idx;
        else if (clean === '是否加入乐享平台') fieldMap.lxpt = idx;
        else if (clean === '营收规模（粗）' || clean.includes('营收')) fieldMap.revenue = idx;
    });
    
    const result = [];
    for (let i = 1; i < lines.length; i++) {
        const vals = parseCSVLine(lines[i]);
        if (vals.length < 3) continue;
        
        const id = fieldMap.id != null ? vals[fieldMap.id]?.trim() : '';
        const name = fieldMap.name != null ? vals[fieldMap.name]?.trim() : '';
        if (!id || !name || name.length < 2) continue;
        
        const org = fieldMap.org != null ? (vals[fieldMap.org] || '').trim() : '';
        
        result.push({
            id, name, org,
            position: fieldMap.position != null ? (vals[fieldMap.position] || '').trim() : '',
            city: fieldMap.city != null ? (vals[fieldMap.city] || '').trim().replace(/[　\s]/g,'').split(',')[0] : '',
            domainStr: fieldMap.domain != null ? (vals[fieldMap.domain] || '').trim() : '',
            description: fieldMap.desc != null ? (vals[fieldMap.desc] || '').trim().replace(/[\n\r]/g,' ') : '',
            projectsStr: fieldMap.projects != null ? (vals[fieldMap.projects] || '').trim() : '',
            phone: fieldMap.phone != null ? (vals[fieldMap.phone] || '').trim() : '',
            joinLxpt: fieldMap.lxpt != null ? vals[fieldMap.lxpt]?.trim() === '是' : false,
            revenue: fieldMap.revenue != null ? (vals[fieldMap.revenue] || '').trim() : '',
        });
    }
    return result;
}

const csvFiles = ['1号组.csv', '3号组.csv', '5号组.csv', '2026社会创业家数据库_社会创业家数据库_机构信息.csv'];
let all = [];
const seen = new Set();
let skippedOrg = 0, skippedDup = 0, skippedBadOrg = 0;

csvFiles.forEach(file => {
    const fp = path.join(mapDir, file);
    if (!fs.existsSync(fp)) { console.log('❌ 文件不存在: ' + file); return; }
    
    const content = fs.readFileSync(fp, 'utf8');
    const rows = parseCSV(content);
    console.log(`📂 ${file}: ${rows.length} 条`);
    
    rows.forEach(row => {
        if (!row.org || row.org === '未填写') { skippedOrg++; return; }
        if (!isValidOrg(row.org)) { skippedBadOrg++; return; }
        if (seen.has(row.id)) { skippedDup++; return; }
        seen.add(row.id);
        
        const city = row.city || '未知';
        const coord = getCoord(row.city);
        const domain = domainMap[row.domainStr] || '其他';
        const tags = [domain];
        if (row.domainStr) {
            row.domainStr.split(/[,，]/).forEach(t => {
                const tag = t.trim();
                if (tag && tag !== domain && !tags.includes(tag)) tags.push(tag);
            });
        }
        const projects = row.projectsStr ? row.projectsStr.split(/[,，]/).map(p => p.trim()).filter(Boolean) : [];
        let stage = '成熟期';
        if (row.revenue && row.revenue.includes('50万以内')) stage = '初创期';
        else if (row.revenue && row.revenue.includes('50-300万')) stage = '成长期';
        else if (row.revenue && row.revenue.includes('300万以上')) stage = '成熟期';
        
        all.push({
            id: row.id, name: row.name,
            organization: row.org,
            position: row.position,
            city: city, district: '',
            lat: coord.lat, lng: coord.lng,
            phone: row.phone || '',
            domain: domain, tags: tags,
            resources: [], needs: [],
            stage: stage,
            description: (row.description || '').substring(0, 500),
            projects: projects,
            relatedIds: [], timeline: [],
            lastUpdate: new Date().toISOString().split('T')[0],
            active: true, joinLxpt: row.joinLxpt,
            skill: '', skillDetail: ''
        });
    });
});

console.log(`\n✅ 导入: ${all.length} 条`);
console.log(`⏭️ 跳过(无组织名): ${skippedOrg}`);
console.log(`⏭️ 跳过(组织名异常): ${skippedBadOrg}`);
console.log(`⏭️ 跳过(重复): ${skippedDup}`);

fs.writeFileSync(path.join(__dirname, '..', 'data', 'entrepreneurs.json'), JSON.stringify(all, null, 2));
console.log('📁 写入完成');
