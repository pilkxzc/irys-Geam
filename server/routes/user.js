const express = require('express');
const router = express.Router();
const { isAuthenticated } = require('../middleware/auth');
const { ObjectId } = require('mongodb');
const db = require('../db');

// Отримання статусу навчання користувача
router.get('/tutorial-status', isAuthenticated, async (req, res) => {
    try {
        const user = await db.collection('users').findOne(
            { _id: new ObjectId(req.user._id) },
            { projection: { tutorialResetTimestamp: 1 } }
        );

        res.json({
            tutorialResetTimestamp: user?.tutorialResetTimestamp || null
        });
    } catch (error) {
        console.error('Error getting tutorial status:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
});

module.exports = router; 