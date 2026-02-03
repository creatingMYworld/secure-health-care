const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Get all patients
router.get('/', async (req, res) => {
    try {
        const patients = await User.find({ role: 'patient' }).select('-password -resetPasswordOtp -resetPasswordExpires');
        res.json(patients);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
