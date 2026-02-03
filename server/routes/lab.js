const express = require('express');
const router = express.Router();
const multer = require('multer');
const LabReport = require('../models/LabReport');
const Notification = require('../models/Notification');
const User = require('../models/User');
const { signData } = require('../utils/digitalSignature');

// Configure Multer for memory storage (store file as Buffer in DB)
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 } // 10MB limit
});

// Get All Patients (for Lab Technician to select who to upload for)
router.get('/patients', async (req, res) => {
    try {
        // Technically, might want to restrict this to technicians, but assuming auth middleware handles role check or we add it.
        // Returning minimal info
        const users = await User.find({ role: 'patient' }).select('firstName lastName email');
        res.json(users);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
});

// Upload Lab Report
router.post('/upload', upload.single('file'), async (req, res) => {
    try {
        const { patientId, technicianId, testType } = req.body;
        const file = req.file;

        if (!file) {
            return res.status(400).json({ msg: 'No file uploaded' });
        }

        // 1. Digital Signature: Sign the file buffer
        // In a real app, this would use the Technician's Private Key. 
        // Here we use a shared secret or server key for demonstration of integrity check.
        const signature = signData(file.buffer, process.env.JWT_SECRET);

        // 2. Save to Database
        const newReport = new LabReport({
            patientId,
            technicianId,
            filename: file.originalname,
            contentType: file.mimetype,
            data: file.buffer,
            testType,
            digitalSignature: signature
        });

        await newReport.save();

        // 3. Notify Patient
        await Notification.create({
            userId: patientId,
            title: `New Lab Report: ${testType}`,
            message: `A new lab report has been uploaded. Securely signed with ID: ${signature.substring(0, 10)}...`,
            type: 'lab_result',
            actionUrl: '/dashboard/lab-results'
        });

        res.json({ msg: 'File uploaded and secured successfully', reportId: newReport._id });
    } catch (err) {
        console.error(err);
        res.status(500).send('Server Error');
    }
});

// Get User's Lab Reports
router.get('/patient/:patientId', async (req, res) => {
    try {
        const reports = await LabReport.find({ patientId: req.params.patientId })
            .select('-data') // Don't send huge binary data in list view
            .sort({ createdAt: -1 });
        res.json(reports);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

// Download/View Report (Verify Signature)
router.get('/download/:id', async (req, res) => {
    try {
        const report = await LabReport.findById(req.params.id);
        if (!report) return res.status(404).json({ msg: 'Report not found' });

        // Verify Integrity
        const isValid = signData(report.data, process.env.JWT_SECRET) === report.digitalSignature;

        if (!isValid) {
            return res.status(403).json({ msg: 'Security Alert: File integrity check failed. Digital signature mismatch.' });
        }

        res.set('Content-Type', report.contentType);
        res.set('X-Digital-Signature', report.digitalSignature);
        res.send(report.data);
    } catch (err) {
        res.status(500).send('Server Error');
    }
});

module.exports = router;
