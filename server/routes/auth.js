const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const AuditLog = require('../models/AuditLog');

const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret_key_123';

// Register
router.post('/register', async (req, res) => {
    const { email, password, role, firstName, lastName } = req.body;

    try {
        let user = await User.findOne({ email });
        if (user) return res.status(400).json({ msg: 'User already exists' });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user = new User({
            email,
            password: hashedPassword,
            role: role || 'patient',
            firstName,
            lastName,
        });

        await user.save();

        // Audit Log
        await AuditLog.create({
            userId: user.id,
            email: user.email,
            action: 'REGISTER',
            details: `New user registered as ${user.role}`
        });

        const payload = {
            user: {
                id: user.id,
                role: user.role,
            },
        };

        jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, email, role: user.role, firstName, lastName } });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Login
// Login - Step 1: Verify Credentials & Send MFA OTP
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    try {
        let user = await User.findOne({ email });
        if (!user) return res.status(400).json({ msg: 'Invalid Credentials' });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ msg: 'Invalid Credentials' });

        if (user.role === 'nurse') {
            const NurseSchedule = require('../models/NurseSchedule');
            const schedule = await NurseSchedule.findOne({ nurseId: user.id });

            if (schedule) {
                const now = new Date();
                const currentMinutes = now.getHours() * 60 + now.getMinutes();

                const [startH, startM] = schedule.startTime.split(':').map(Number);
                const [endH, endM] = schedule.endTime.split(':').map(Number);

                const startTotal = startH * 60 + startM;
                const endTotal = endH * 60 + endM;

                let isAllowed = false;
                if (startTotal <= endTotal) {
                    isAllowed = currentMinutes >= startTotal && currentMinutes <= endTotal;
                } else {
                    // Overnight shift
                    isAllowed = currentMinutes >= startTotal || currentMinutes <= endTotal;
                }

                if (!isAllowed) {
                    // Audit Log for Denial
                    await AuditLog.create({
                        userId: user.id,
                        email: user.email,
                        action: 'LOGIN_DENIED',
                        details: `Nurse attempted login outside shift (${schedule.startTime}-${schedule.endTime})`
                    });

                    return res.status(403).json({ msg: `Access Denied: Your shift is ${schedule.startTime} to ${schedule.endTime}` });
                }
            }
        }

        // Generate MFA OTP
        const mfaOtp = Math.floor(100000 + Math.random() * 900000).toString();
        const mfaExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

        user.mfaOtp = mfaOtp;
        user.mfaExpires = mfaExpires;
        await user.save();

        // Send Email with OTP
        const message = `Login Verification Code\n\n` +
            `Your MFA Code is: ${mfaOtp}\n\n` +
            `This code is valid for 10 minutes.\n` +
            `If you did not attempt to login, please secure your account immediately.\n`;

        try {
            const sendEmail = require('../utils/sendEmail');
            await sendEmail({
                email: user.email,
                subject: 'MedSecure Login Verification',
                message
            });
            console.log(`[MFA SENT] To: ${email}, OTP: ${mfaOtp}`);

            // Return response indicating MFA is required
            res.json({
                mfaRequired: true,
                email: user.email,
                msg: 'OTP sent to your registered email'
            });
        } catch (err) {
            console.error('MFA Email send failed:', err);
            return res.status(500).json({ msg: 'Failed to send verification code. Check server logs.' });
        }

    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Login - Step 2: Verify MFA OTP & Issue Token
router.post('/verify-mfa', async (req, res) => {
    const { email, otp } = req.body;

    try {
        const user = await User.findOne({
            email,
            mfaOtp: otp,
            mfaExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ msg: 'Invalid or expired OTP' });
        }

        // Clear MFA fields
        user.mfaOtp = undefined;
        user.mfaExpires = undefined;
        await user.save();

        // Audit Log
        await AuditLog.create({
            userId: user.id,
            email: user.email,
            action: 'LOGIN',
            details: 'MFA Verified Successfully'
        });

        // Issue Token
        const payload = {
            user: {
                id: user.id,
                role: user.role,
            },
        };

        jwt.sign(payload, JWT_SECRET, { expiresIn: '24h' }, (err, token) => {
            if (err) throw err;
            res.json({ token, user: { id: user.id, email: user.email, role: user.role, firstName: user.firstName, lastName: user.lastName } });
        });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Forgot Password - Generate OTP
router.post('/forgot-password', async (req, res) => {
    const { email } = req.body;
    try {
        const user = await User.findOne({ email });
        if (!user) {
            return res.status(404).json({ msg: 'User not found' });
        }

        // Generate 6 digit OTP
        const otp = Math.floor(100000 + Math.random() * 900000).toString();

        // Set expiry to 10 minutes
        const expiry = new Date(Date.now() + 10 * 60 * 1000);

        user.resetPasswordOtp = otp;
        user.resetPasswordExpires = expiry;
        await user.save();

        // Send Email
        const message = `You are receiving this email because you (or someone else) has requested the reset of a password.\n\n` +
            `Your OTP is: ${otp}\n\n` +
            `This OTP is valid for 10 minutes.\n` +
            `If you did not request this, please ignore this email and your password will remain unchanged.\n`;

        try {
            const sendEmail = require('../utils/sendEmail');
            await sendEmail({
                email: user.email,
                subject: 'MedSecure Password Reset OTP',
                message
            });
            console.log(`[EMAIL SENT] To: ${email}, OTP: ${otp}`);
            res.json({ msg: 'OTP sent to registered email' });
        } catch (err) {
            console.error('Email send failed:', err);
            user.resetPasswordOtp = undefined;
            user.resetPasswordExpires = undefined;
            await user.save();
            return res.status(500).json({ msg: 'Email could not be sent. Check server logs/credentials.' });
        }
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Reset Password - Verify OTP and Set New Password
router.post('/reset-password', async (req, res) => {
    const { email, otp, newPassword } = req.body;
    try {
        const user = await User.findOne({
            email,
            resetPasswordOtp: otp,
            resetPasswordExpires: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ msg: 'Invalid or expired OTP' });
        }

        // Hash new password
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(newPassword, salt);

        // Clear OTP fields
        user.resetPasswordOtp = undefined;
        user.resetPasswordExpires = undefined;

        await user.save();

        res.json({ msg: 'Password reset successful' });
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Update Public Key (Authenticated)
router.post('/public-key', require('../middleware/auth'), async (req, res) => {
    try {
        const { publicKey } = req.body;
        const user = await User.findById(req.user.id);
        if (user) {
            user.publicKey = publicKey;
            await user.save();
            res.json({ msg: 'Public Key Updated' });
        } else {
            res.status(404).json({ msg: 'User not found' });
        }
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Get Public Key of a specific User (Authenticated)
router.get('/public-key/:userId', require('../middleware/auth'), async (req, res) => {
    try {
        const user = await User.findById(req.params.userId).select('publicKey');
        if (user && user.publicKey) {
            res.json({ publicKey: user.publicKey });
        } else {
            res.status(404).json({ msg: 'Public Key not found' });
        }
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
