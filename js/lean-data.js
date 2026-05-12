const fs = require('fs');
const data = JSON.parse(fs.readFileSync('data/entrepreneurs.json', 'utf8'));

const cleaned = data.filter(e => {
    const name = (e.name || '').trim();
    const org = (e.organization || '').trim();

    if (!name || name.length > 20 || name.includes(',') || name.includes('，') ||
        name.includes('：') || name.includes('。')) return false;

    if (!org || org.length < 2 || org.length > 60 || org.includes(',') ||
        org.includes('：') || org.includes('每一个') || org.includes('许多孩子') ||
        org.includes('更是推动') || org.includes('我们相信')) {
        e.organization = '个人';
    }

    return true;
});

console.log('清理前:', data.length, ' 清理后:', cleaned.length);
fs.writeFileSync('data/entrepreneurs.json', JSON.stringify(cleaned, null, 2));
console.log('done');