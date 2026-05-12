// ====== 数据初始化脚本 ======
const fs = require('fs');
const path = require('path');

// 修复路径：从 scripts/ 向上两级到 Server/，再向上一级到 map/ 
const dataJsPath = path.join(__dirname, '..', '..', 'data.js');

console.log('正在读取数据文件:', dataJsPath);

if (!fs.existsSync(dataJsPath)) {
    console.error('❌ data.js 文件不存在:', dataJsPath);
    process.exit(1);
}

const dataJsContent = fs.readFileSync(dataJsPath, 'utf8');

// 使用 Function 构造器安全执行
const extractData = new Function(dataJsContent + '; return typeof entrepreneurData !== "undefined" ? entrepreneurData : [];');
const result = extractData();

// 写入JSON文件
const outputPath = path.join(__dirname, '..', 'data', 'entrepreneurs.json');
fs.writeFileSync(outputPath, JSON.stringify(result, null, 2), 'utf8');

console.log(`✅ 数据初始化完成！`);
console.log(`📊 共导入 ${result.length} 条创业者数据`);
console.log(`📁 数据文件: ${outputPath}`);