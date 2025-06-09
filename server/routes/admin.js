const express = require('express');
const router = express.Router();
const { isAdmin } = require('../middleware/auth');

// Пошук користувачів за нікнеймом
router.get('/users/search', isAdmin, async (req, res) => {
    try {
        const query = req.query.q.toLowerCase();
        const users = await db.collection('users')
            .find({ 
                nickname: { $regex: query, $options: 'i' }
            })
            .project({ 
                _id: 1, 
                nickname: 1 
            })
            .limit(10)
            .toArray();

        res.json(users.map(user => ({
            id: user._id.toString(),
            nickname: user.nickname
        })));
    } catch (error) {
        console.error('Error searching users:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

// Скидання навчання для вибраних користувачів
router.post('/reset-tutorial', isAdmin, async (req, res) => {
    try {
        const { userIds } = req.body;
        
        if (!Array.isArray(userIds) || userIds.length === 0) {
            return res.status(400).json({ error: 'Invalid user IDs' });
        }

        // Конвертуємо строкові ID в ObjectId
        const objectIds = userIds.map(id => new ObjectId(id));

        // Видаляємо прапорець про проходження навчання
        await db.collection('users').updateMany(
            { _id: { $in: objectIds } },
            { $unset: { hasCompletedTutorial: "" } }
        );

        // Скидаємо localStorage для цих користувачів при їх наступному вході
        await db.collection('users').updateMany(
            { _id: { $in: objectIds } },
            { $set: { tutorialResetTimestamp: new Date() } }
        );

        res.json({ success: true, message: 'Tutorial reset successful' });
    } catch (error) {
        console.error('Error resetting tutorial:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router; 