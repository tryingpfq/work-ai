const express = require('express');
const router = express.Router();
const db = require('../database');
const { authenticateToken } = require('../middleware/auth');

// 提交游戏分数
router.post('/submit', authenticateToken, (req, res) => {
    try {
        const { score, duration } = req.body;
        const userId = req.user.id;

        // 验证输入
        if (typeof score !== 'number' || score < 0) {
            return res.status(400).json({ error: '无效的分数' });
        }

        if (typeof duration !== 'number' || duration < 0) {
            return res.status(400).json({ error: '无效的游戏时长' });
        }

        // 保存游戏记录
        db.run(
            'INSERT INTO game_records (user_id, score, duration) VALUES (?, ?, ?)',
            [userId, Math.floor(score), Math.floor(duration)]
        );

        const recordId = db.lastInsertId();

        // 获取用户最高分
        const bestScore = db.queryOne(
            'SELECT MAX(score) as best FROM game_records WHERE user_id = ?',
            [userId]
        );

        res.status(201).json({
            message: '分数已保存',
            recordId,
            score,
            bestScore: bestScore ? bestScore.best : score
        });

    } catch (error) {
        console.error('提交分数错误:', error);
        res.status(500).json({ error: '服务器错误' });
    }
});

// 获取游戏历史
router.get('/history', authenticateToken, (req, res) => {
    try {
        const userId = req.user.id;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const offset = (page - 1) * limit;

        // 获取游戏记录
        const records = db.query(
            `SELECT id, score, duration, played_at 
             FROM game_records 
             WHERE user_id = ? 
             ORDER BY played_at DESC 
             LIMIT ? OFFSET ?`,
            [userId, limit, offset]
        );

        // 获取总数
        const total = db.queryOne(
            'SELECT COUNT(*) as count FROM game_records WHERE user_id = ?',
            [userId]
        );

        res.json({
            records,
            pagination: {
                page,
                limit,
                total: total ? total.count : 0,
                pages: Math.ceil((total ? total.count : 0) / limit)
            }
        });

    } catch (error) {
        console.error('获取游戏历史错误:', error);
        res.status(500).json({ error: '服务器错误' });
    }
});

// 获取个人统计
router.get('/me', authenticateToken, (req, res) => {
    try {
        const userId = req.user.id;

        // 获取统计数据
        const stats = db.queryOne(
            `SELECT 
                COUNT(*) as totalGames,
                COALESCE(MAX(score), 0) as highestScore,
                COALESCE(ROUND(AVG(score)), 0) as avgScore,
                COALESCE(SUM(duration), 0) as totalTime
             FROM game_records 
             WHERE user_id = ?`,
            [userId]
        );

        // 获取用户排名
        const rankResult = db.queryOne(
            `SELECT COUNT(*) + 1 as rank 
             FROM (
                SELECT user_id, MAX(score) as best 
                FROM game_records 
                GROUP BY user_id
             ) t 
             WHERE t.best > (
                SELECT COALESCE(MAX(score), 0) 
                FROM game_records 
                WHERE user_id = ?
             )`,
            [userId]
        );

        res.json({
            totalGames: stats ? stats.totalGames : 0,
            highestScore: stats ? stats.highestScore : 0,
            avgScore: stats ? stats.avgScore : 0,
            totalTime: stats ? stats.totalTime : 0,
            rank: rankResult ? rankResult.rank : null
        });

    } catch (error) {
        console.error('获取统计错误:', error);
        res.status(500).json({ error: '服务器错误' });
    }
});

module.exports = router;
