const express = require('express');
const fs = require('fs');
const path = require('path');
const jwt = require('jsonwebtoken');
const router = express.Router();

const USERS_FILE = path.join(__dirname, '..', 'data', 'users.json');

// 管理员验证中间件
const adminMiddleware = (req, res, next) => {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ success: false, message: '未登录' });
    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'default_secret');
        if (decoded.role !== 'admin') return res.status(403).json({ success: false, message: '无权限' });
        req.user = decoded;
        next();
    } catch (e) {
        return res.status(401).json({ success: false, message: '令牌无效' });
    }
};

function getUsers() {
    return JSON.parse(fs.readFileSync(USERS_FILE, 'utf8'));
}

function saveUsers(users) {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf8');
}

// 获取所有用户
router.get('/users', adminMiddleware, (req, res) => {
    const users = getUsers().map(u => ({
        id: u.id, email: u.email, name: u.name,
        role: u.role, organization: u.organization,
        createdAt: u.createdAt, lastLogin: u.lastLogin
    }));
    res.json({ success: true, users });
});

// 删除用户
router.delete('/users/:id', adminMiddleware, (req, res) => {
    const users = getUsers();
    const index = users.findIndex(u => u.id === req.params.id);
    if (index === -1) return res.status(404).json({ success: false, message: '用户不存在' });
    if (users[index].role === 'admin') return res.status(400).json({ success: false, message: '不能删除管理员' });
    const deleted = users.splice(index, 1)[0];
    saveUsers(users);
    res.json({ success: true, message: '已删除 ' + deleted.email });
});

// 修改用户角色
router.put('/users/:id/role', adminMiddleware, (req, res) => {
    const users = getUsers();
    const user = users.find(u => u.id === req.params.id);
    if (!user) return res.status(404).json({ success: false, message: '用户不存在' });
    if (user.role === 'admin') return res.status(400).json({ success: false, message: '不能修改管理员角色' });
    user.role = req.body.role || 'user';
    saveUsers(users);
    res.json({ success: true, message: '角色已更新' });
});

// 用户统计
router.get('/stats', adminMiddleware, (req, res) => {
    const users = getUsers();
    const entrepreneurs = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'data', 'entrepreneurs.json'), 'utf8'));
    res.json({
        success: true,
        stats: {
            totalUsers: users.length,
            adminCount: users.filter(u => u.role === 'admin').length,
            totalEntrepreneurs: entrepreneurs.length,
            recentRegistrations: users.filter(u => {
                const d = new Date(u.createdAt);
                return (Date.now() - d) < 7 * 24 * 60 * 60 * 1000;
            }).length
        }
    });
});

module.exports = router;
