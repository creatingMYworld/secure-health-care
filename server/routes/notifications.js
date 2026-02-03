const express = require('express');
const router = express.Router();
const Notification = require('../models/Notification');
// Middleware to verify token should be added here
// For now, we assume frontend sends userId in body or we Mock auth middleware
// In real app, import auth middleware

// Get Notifications for User (Simple implementation)
router.get('/:userId', async (req, res) => {
    try {
        const notifications = await Notification.find({ userId: req.params.userId }).sort({ createdAt: -1 });
        res.json(notifications);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// Create Notification
router.post('/', async (req, res) => {
    try {
        const newNotification = new Notification(req.body);
        const notification = await newNotification.save();
        res.json(notification);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// Mark as Read
router.put('/:id/read', async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id);
        if (!notification) return res.status(404).json({ msg: 'Notification not found' });

        notification.isRead = true;
        await notification.save();
        res.json(notification);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// Delete Notification
router.delete('/:id', async (req, res) => {
    try {
        const notification = await Notification.findById(req.params.id);
        if (!notification) return res.status(404).json({ msg: 'Notification not found' });

        await notification.deleteOne();
        res.json({ msg: 'Notification removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
