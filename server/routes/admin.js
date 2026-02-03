const express = require('express');
const router = express.Router();
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

// Middleware to check if user is admin exists? 
// For now we will implement a basic check inside the route or assume the calling code checks token role.
// Ideally usage: app.use('/api/admin', auth, adminMiddleware, require('./routes/admin'));

// Get All Users (Admin)
router.get('/users', async (req, res) => {
    try {
        const users = await User.find().select('-password');
        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Delete User (Admin)
router.delete('/users/:id', async (req, res) => {
    try {
        const user = await User.findById(req.params.id);
        if (!user) return res.status(404).json({ msg: 'User not found' });

        await User.findByIdAndDelete(req.params.id);

        // Audit Log for Deletion
        // We need the admin's ID. Assuming it's in req.user from auth middleware?
        // Since we haven't strictly enforced auth middleware on this file import yet,
        // we will log it generically or expect req.header logic if used.

        await AuditLog.create({
            email: user.email,
            action: 'DELETE_USER',
            details: `User ${user.email} (${user.role}) was deleted by Administrator.`,
            userId: user.id // Log the ID of the deleted user for reference? Or null?
        });

        res.json({ msg: 'User removed' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Get Audit Logs (Admin)
router.get('/logs', async (req, res) => {
    try {
        const logs = await AuditLog.find().sort({ timestamp: -1 }).limit(100);
        res.json(logs);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Get Nurses & Schedules
router.get('/nurses', async (req, res) => {
    try {
        const NurseSchedule = require('../models/NurseSchedule');
        const nurses = await User.find({ role: 'nurse' }).select('firstName lastName email');

        // Fetch all schedules
        const schedules = await NurseSchedule.find({});
        const scheduleMap = {};
        schedules.forEach(s => scheduleMap[s.nurseId.toString()] = s);

        const result = nurses.map(nurse => ({
            _id: nurse._id,
            name: `${nurse.firstName || 'Nurse'} ${nurse.lastName || ''}`.trim(),
            email: nurse.email,
            start: scheduleMap[nurse._id.toString()]?.startTime || '08:00',
            end: scheduleMap[nurse._id.toString()]?.endTime || '16:00'
        }));

        res.json(result);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Update Nurse Schedule
router.put('/nurses/schedule', async (req, res) => {
    const { nurseId, start, end } = req.body;
    try {
        const NurseSchedule = require('../models/NurseSchedule');

        let schedule = await NurseSchedule.findOne({ nurseId });
        if (schedule) {
            schedule.startTime = start;
            schedule.endTime = end;
            schedule.lastUpdated = Date.now();
            await schedule.save();
        } else {
            // Create new
            schedule = new NurseSchedule({
                nurseId,
                startTime: start,
                endTime: end
            });
            await schedule.save();
        }
        res.json({ msg: 'Schedule updated' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

module.exports = router;
