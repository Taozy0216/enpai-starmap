const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const fs = require('fs');
const path = require('path');
const router = express.Router();

// 用户数据文件路径
const USERS_FILE = path.join(__dirname, '..', 'data', 'users.json');

// 初始化用户数据
function initUsers() {
    if (!fs.existsSync(USERS_FILE)) {
        const defaultUsers = [
            {
                id: 'admin001',
                email: 'admin@enpai.org',
                password: bcrypt.hashSync('admin123', 10),
                name: '管理员',
                role: 'admin',
                createdAt: new Date().toISOString()
            }
        ];
        fs.writeFileSync(USERS_FILE, JSON.stringify(defaultUsers, null, 2), 'utf8');
        console.log('✅ 默认管理员账号已创建: admin@enpai.org / admin123');
    }
}

// 读取用户数据
function getUsers() {
    initUsers();
    return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
}

// 保存用户数据
function saveUsers(users) {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

// 生成JWT令牌
function generateToken(user) {
    return jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET || 'default_secret',
        { expiresIn: process.env.JWT_EXPIRE || '7d' }
    );
}

// 验证令牌中间件
const authMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];

    if (!token) {
        return res.status(401).json({
            success: false,
            message: '未提供认证令牌'
        });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret');
        req.user = decoded;
        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: '令牌无效或已过期'
        });
    }
};

// 注册
router.post('/register', async (req, res) => {
    try {
        const { email, password, name, organization } = req.body;

        // 验证输入
        if (!email || !password || !name) {
            return res.status(400).json({
                success: false,
                message: '请填写所有必填字段（邮箱、密码、姓名）'
            });
        }

        if (password.length < 6) {
            return res.status(400).json({
                success: false,
                message: '密码长度不能少于6位'
            });
        }

        // 检查邮箱格式
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({
                success: false,
                message: '请输入有效的邮箱地址'
            });
        }

        const users = getUsers();

        // 检查邮箱是否已存在
        if (users.find(u => u.email === email)) {
            return res.status(400).json({
                success: false,
                message: '该邮箱已被注册'
            });
        }

        // 创建新用户
        const newUser = {
            id: 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9),
            email,
            password: await bcrypt.hash(password, 10),
            name,
            organization: organization || '',
            role: 'user',
            createdAt: new Date().toISOString(),
            lastLogin: new Date().toISOString()
        };

        users.push(newUser);
        saveUsers(users);

        // 生成令牌
        const token = generateToken(newUser);

        res.status(201).json({
            success: true,
            message: '注册成功！',
            token,
            user: {
                id: newUser.id,
                email: newUser.email,
                name: newUser.name,
                role: newUser.role
            }
        });

    } catch (error) {
        console.error('注册错误:', error);
        res.status(500).json({
            success: false,
            message: '服务器错误，请稍后再试'
        });
    }
});

// 登录
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: '请输入邮箱和密码'
            });
        }

        const users = getUsers();
        const user = users.find(u => u.email === email);

        if (!user) {
            return res.status(401).json({
                success: false,
                message: '邮箱或密码错误'
            });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(401).json({
                success: false,
                message: '邮箱或密码错误'
            });
        }

        // 更新最后登录时间
        user.lastLogin = new Date().toISOString();
        saveUsers(users);

        // 生成令牌
        const token = generateToken(user);

        res.json({
            success: true,
            message: '登录成功！',
            token,
            user: {
                id: user.id,
                email: user.email,
                name: user.name,
                role: user.role,
                organization: user.organization
            }
        });

    } catch (error) {
        console.error('登录错误:', error);
        res.status(500).json({
            success: false,
            message: '服务器错误，请稍后再试'
        });
    }
});

// 获取当前用户信息
router.get('/me', authMiddleware, (req, res) => {
    const users = getUsers();
    const user = users.find(u => u.id === req.user.id);

    if (!user) {
        return res.status(404).json({
            success: false,
            message: '用户不存在'
        });
    }

    res.json({
        success: true,
        user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            organization: user.organization,
            createdAt: user.createdAt
        }
    });
});

// 修改密码
router.put('/password', authMiddleware, async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;
        const users = getUsers();
        const user = users.find(u => u.id === req.user.id);

        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            return res.status(400).json({
                success: false,
                message: '原密码错误'
            });
        }

        user.password = await bcrypt.hash(newPassword, 10);
        saveUsers(users);

        res.json({
            success: true,
            message: '密码修改成功'
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: '服务器错误'
        });
    }
});

module.exports = router;
module.exports.authMiddleware = authMiddleware;