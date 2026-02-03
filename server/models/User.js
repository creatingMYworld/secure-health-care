const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        unique: true,
    },
    password: {
        type: String,
        required: true,
    },
    role: {
        type: String,
        enum: ['admin', 'doctor', 'nurse', 'lab_technician', 'patient'],
        default: 'patient',
    },
    firstName: String,
    lastName: String,
    profileImage: String,
    createdAt: {
        type: Date,
        default: Date.now,
    },
    resetPasswordOtp: String,
    resetPasswordExpires: Date,
    mfaOtp: String,
    mfaExpires: Date,
    publicKey: String, // Store RSA Public Key (JWK JSON string) for E2EE
});

module.exports = mongoose.model('User', UserSchema);
