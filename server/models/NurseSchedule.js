const mongoose = require('mongoose');

const NurseScheduleSchema = new mongoose.Schema({
    nurseId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        unique: true
    },
    startTime: {
        type: String, // HH:MM
        required: true,
        default: '09:00'
    },
    endTime: {
        type: String, // HH:MM
        required: true,
        default: '17:00'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastUpdated: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('NurseSchedule', NurseScheduleSchema);
