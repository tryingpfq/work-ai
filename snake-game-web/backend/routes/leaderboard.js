const express = require('express');
const router = express.Router();
const db = require('../database');
const { optionalAuth } = require('../middleware/auth');

// 获取排行榜
router.get('/', optionalAuth, (req, res) => {
    try {
        const filter = req.query.filter || 'all';
        const limit = parseInt(req.query.limit) || 10;

        let dateFilter = '';
        const now = new Date();

        switch (filter) {
            case 'today':
                const today = now.toISOString().split('T')[0];
                dateFilter = `AND DATE(played_at) = '${today}'`;
                break;
            case 'week':
                const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
                dateFilter = `AND played_at >= '${weekAgo.toISOString()}'`;
                break;
            default:
                dateFilter = '';
        }

        // 获取排行榜（每个用户的最高分）
        const leaderboard = db.query(
            `SELECT 
                u.id as user_id,
                u.username,
                MAX(g.score) as best_score,
                g.played_at as achieved_at
             FROM game_records g
             JOIN users u ON g.user_id = u.id
             WHERE 1=1 ${dateFilter}
             GROUP BY u.id
             ORDER BY best_score DESC
             LIMIT ?`,
            [limit]
        );

        // 添加排名
        const rankedLeaderboard = leaderboard.map((entry, index) => ({
            rank: index + 1,
            username: entry.username,
            score: entry.best_score,
            achievedAt: entry.achieved_at
        }));

        // 如果用户已登录，获取其排名
        let myRank = null;
        if (req.user) {
            const userBest = db.queryOne(
                `SELECT MAX(score) as best FROM game_records WHERE user_id = ? ${dateFilter.replace('AND', 'AND')}`,
                [req.user.id]
            );

            if (userBest && userBest.best) {
                const rankResult = db.queryOne(
                    `SELECT COUNT(*) + 1 as rank 
                     FROM (
                        SELECT user_id, MAX(score) as best 
                        FROM game_records 
                        WHERE 1=1 ${dateFilter}
                        GROUP BY user_id
                     ) t 
                     WHERE t.best > ?`,
                    [userBest.best]
                );
                myRank = {
                    rank: rankResult ? rankResult.rank : 1,
                    score: userBest.best,
                    username: req.user.username
                };
            }
        }

        res.json({
            leaderboard: rankedLeaderboard,
            myRank,
            filter
        });

    } catch (error) {
        console.error('获取排行榜错误:', error);
        res.status(500).json({ error: '服务器错误' });
    }
});

module.exports = router;
