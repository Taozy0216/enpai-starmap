const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const authRoutes = require('./routes/auth');
const entrepreneurRoutes = require('./routes/entrepreneurs');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

// 中间件
app.use(cors());
app.use(express.json());

// 静态文件服务 - 修复路径：向上两级到项目根目录
app.use(express.static(path.join(__dirname, '..')));

// API路由
app.use('/api/auth', authRoutes);
app.use('/api/entrepreneurs', entrepreneurRoutes);
app.use('/api/admin', adminRoutes);

// 主页面
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, '..', 'index.html'));
});

// 错误处理中间件
app.use((err, req, res, next) => {
    console.error('服务器错误:', err);
    res.status(500).json({
        success: false,
        message: '服务器内部错误'
    });
});

app.listen(PORT, () => {
    console.log(`🌟 恩派公益星图服务器已启动！`);
    console.log(`📍 访问地址: http://localhost:${PORT}`);
    console.log(`🔗 API地址: http://localhost:${PORT}/api`);

    // 确保数据目录存在
    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) {
        fs.mkdirSync(dataDir, { recursive: true });
    }

    // 确保用户数据目录存在
    const usersDir = path.join(__dirname, 'data');
    if (!fs.existsSync(usersDir)) {
        fs.mkdirSync(usersDir, { recursive: true });
    }

    // 初始化创业者数据文件
    const dataFile = path.join(dataDir, 'entrepreneurs.json');
    if (!fs.existsSync(dataFile)) {
        try {
            // 读取项目根目录的 data.js 文件
            const dataJsPath = path.join(__dirname, '..', 'data.js');
            if (fs.existsSync(dataJsPath)) {
                const dataJsContent = fs.readFileSync(dataJsPath, 'utf8');
                // 使用 Function 构造器安全执行，提取 entrepreneurData
                const extractData = new Function(dataJsContent + '; return typeof entrepreneurData !== "undefined" ? entrepreneurData : [];');
                const entrepreneurData = extractData();

                if (Array.isArray(entrepreneurData) && entrepreneurData.length > 0) {
                    fs.writeFileSync(dataFile, JSON.stringify(entrepreneurData, null, 2), 'utf8');
                    console.log(`✅ 初始数据已加载，共 ${entrepreneurData.length} 条记录`);
                } else {
                    // 如果提取失败，创建空数组
                    fs.writeFileSync(dataFile, '[]', 'utf8');
                    console.log('⚠️ 未找到初始数据，创建空数据库');
                }
            } else {
                fs.writeFileSync(dataFile, '[]', 'utf8');
                console.log('⚠️ data.js 文件不存在，创建空数据库');
            }
        } catch (error) {
            console.error('❌ 初始化数据失败:', error.message);
            fs.writeFileSync(dataFile, '[]', 'utf8');
            console.log('⚠️ 已创建空数据库');
        }
    } else {
        console.log('📂 数据文件已存在，跳过初始化');
    }

    // 初始化用户数据文件
    const usersFile = path.join(dataDir, 'users.json');
    if (!fs.existsSync(usersFile)) {
        fs.writeFileSync(usersFile, '[]', 'utf8');
        console.log('👥 用户数据文件已创建');
    }
});