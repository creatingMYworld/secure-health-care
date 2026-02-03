const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5001;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/medsecure';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // Handle URL-encoded data


// Database Connection
mongoose.connect(MONGODB_URI)
    .then(() => console.log('MongoDB Connected Successfully'))
    .catch(err => console.error('MongoDB Connection Error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/patients', require('./routes/patients'));
app.use('/api/medications', require('./routes/medications'));
app.use('/api/lab', require('./routes/lab'));
app.use('/api/admin', require('./routes/admin'));
// app.use('/api/records', require('./routes/records'));

// Base Route
app.get('/', (req, res) => {
    res.send('MedSecure API is running...');
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
