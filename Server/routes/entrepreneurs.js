const express = require('express');
const fs = require('fs');
const path = require('path');
const { authMiddleware } = require('./auth');
const router = express.Router();

const DATA_FILE = path.join(__dirname, '..', 'data', 'entrepreneurs.json');

// 读取数据
function getData() {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
}

// 保存数据
function saveData(data) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

// 获取所有创业者数据
router.get('/', (req, res) => {
    try {
        const data = getData();
        res.json({
            success: true,
            count: data.length,
            data
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '获取数据失败'
        });
    }
});

// 获取单个创业者
router.get('/:id', (req, res) => {
    try {
        const data = getData();
        const entrepreneur = data.find(e => e.id === req.params.id);

        if (!entrepreneur) {
            return res.status(404).json({
                success: false,
                message: '未找到该创业者'
            });
        }

        res.json({ success: true, data: entrepreneur });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '获取数据失败'
        });
    }
});

// 添加创业者（需要认证）
router.post('/', authMiddleware, (req, res) => {
    try {
        const data = getData();
        const newEntrepreneur = {
            ...req.body,
            id: req.body.id || generateId(),
            lastUpdate: new Date().toISOString().split('T')[0],
            timeline: req.body.timeline || [],
            active: true
        };

        data.push(newEntrepreneur);
        saveData(data);

        res.status(201).json({
            success: true,
            message: '添加成功',
            data: newEntrepreneur
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '添加失败'
        });
    }
});

// 更新创业者（需要认证）
router.put('/:id', authMiddleware, (req, res) => {
    try {
        const data = getData();
        const index = data.findIndex(e => e.id === req.params.id);

        if (index === -1) {
            return res.status(404).json({
                success: false,
                message: '未找到该创业者'
            });
        }

        data[index] = {
            ...data[index],
            ...req.body,
            id: req.params.id,
            lastUpdate: new Date().toISOString().split('T')[0]
        };

        saveData(data);

        res.json({
            success: true,
            message: '更新成功',
            data: data[index]
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '更新失败'
        });
    }
});

// 删除创业者（需要认证）
router.delete('/:id', authMiddleware, (req, res) => {
    try {
        const data = getData();
        const index = data.findIndex(e => e.id === req.params.id);

        if (index === -1) {
            return res.status(404).json({
                success: false,
                message: '未找到该创业者'
            });
        }

        data.splice(index, 1);
        saveData(data);

        res.json({
            success: true,
            message: '删除成功'
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '删除失败'
        });
    }
});

// 添加时间轴事件
router.post('/:id/timeline', authMiddleware, (req, res) => {
    try {
        const data = getData();
        const entrepreneur = data.find(e => e.id === req.params.id);

        if (!entrepreneur) {
            return res.status(404).json({
                success: false,
                message: '未找到该创业者'
            });
        }

        if (!entrepreneur.timeline) {
            entrepreneur.timeline = [];
        }

        entrepreneur.timeline.push({
            date: req.body.date,
            event: req.body.event,
            type: req.body.type || 'milestone'
        });

        entrepreneur.lastUpdate = new Date().toISOString().split('T')[0];
        saveData(data);

        res.json({
            success: true,
            message: '时间轴事件已添加',
            data: entrepreneur
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: '添加失败'
        });
    }
});

function generateId() {
    const now = new Date();
    return now.getFullYear().toString().slice(2) +
        String(now.getMonth() + 1).padStart(2, '0') +
        String(now.getDate()).padStart(2, '0') +
        String(Math.floor(Math.random() * 1000)).padStart(3, '0');
}

module.exports = router;