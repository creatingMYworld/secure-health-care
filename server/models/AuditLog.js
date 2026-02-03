const mongoose = require('mongoose');

const AuditLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    email: {
        type: String,
        required: true
    },
    action: {
        type: String, // 'REGISTER', 'LOGIN', 'LOGOUT', 'DELETE_USER'
        required: true
    },
    details: {
        type: String
    },
    ipAddress: String,
    timestamp: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('AuditLog', AuditLogSchema);
