const mongoose = require('mongoose');

const PrescriptionSchema = new mongoose.Schema({
    patientId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    doctorId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    medicationName: {
        type: String,
        required: true
    },
    dosage: {
        type: String,
        required: true
    },
    frequency: {
        type: String,
        required: true
    },
    startDate: {
        type: Date,
        default: Date.now
    },
    endDate: Date,
    notes: String,
    active: {
        type: Boolean,
        default: true
    },
    lastTaken: {
        type: Date
    },
    digitalSignature: {
        type: String, // HMAC-SHA256 signature of name+dosage+frequency
        required: true
    }
}, { timestamps: true });

module.exports = mongoose.model('Prescription', PrescriptionSchema);
