const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const Prescription = require('../models/Prescription');
const User = require('../models/User');

const { signData } = require('../utils/digitalSignature');

// Add a medication schedule (Doctor only)
router.post('/', auth, async (req, res) => {
    try {
        const { patientId, medicationName, dosage, frequency, startDate, notes } = req.body;

        // Check if patient exists
        const patient = await User.findById(patientId);
        if (!patient) {
            return res.status(404).json({ msg: 'Patient not found' });
        }

        // Generate Digital Signature
        // Sign the critical data: Name + Dosage + Time(Frequency)
        const dataToSign = `${medicationName}-${dosage}-${frequency}`;
        const signature = signData(dataToSign, process.env.JWT_SECRET);

        const newPrescription = new Prescription({
            patientId,
            doctorId: req.user.id,
            medicationName,
            dosage,
            frequency,
            startDate,
            notes,
            digitalSignature: signature
        });

        const prescription = await newPrescription.save();
        res.json(prescription);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Helper to verify prescriptions in list
const verifyPrescriptions = (prescriptions) => {
    return prescriptions.map(p => {
        const pObj = p.toObject();
        const dataToVerify = `${p.medicationName}-${p.dosage}-${p.frequency}`;
        const valid = signData(dataToVerify, process.env.JWT_SECRET) === p.digitalSignature;
        return { ...pObj, isVerified: valid };
    });
};

// Get medications for a specific patient (Doctor or the Patient themselves)
router.get('/patient/:patientId', auth, async (req, res) => {
    try {
        // Access control: Allow if user is the patient OR user is a doctor
        if (req.user.role !== 'doctor' && req.user.id !== req.params.patientId) {
            return res.status(403).json({ msg: 'Access denied' });
        }

        const prescriptions = await Prescription.find({ patientId: req.params.patientId })
            .populate('doctorId', 'firstName lastName')
            .sort({ date: -1 });

        res.json(verifyPrescriptions(prescriptions));
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Get my medications (for the logged in patient)
router.get('/my-medications', auth, async (req, res) => {
    try {
        const prescriptions = await Prescription.find({ patientId: req.user.id })
            .populate('doctorId', 'firstName lastName')
            .sort({ date: -1 });

        res.json(verifyPrescriptions(prescriptions));
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

// Mark medication as taken (Update lastTaken timestamp)
router.put('/:id/take', auth, async (req, res) => {
    try {
        const prescription = await Prescription.findById(req.params.id);

        if (!prescription) {
            return res.status(404).json({ msg: 'Prescription not found' });
        }

        // Verify ownership (patient or doctor?) - Usually patient takes it.
        // Allowing if user is the patient
        if (req.user.role === 'patient' && prescription.patientId.toString() !== req.user.id) {
            return res.status(403).json({ msg: 'Not authorized' });
        }

        prescription.lastTaken = new Date();
        await prescription.save();
        res.json(prescription);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server error');
    }
});

module.exports = router;
