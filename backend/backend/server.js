const path = require('path');
const dns = require('dns');

// Configure custom DNS servers (needed in some environments for resolving Atlas SRV records)
try {
    dns.setServers(["1.1.1.1", "8.8.8.8"]);
} catch (err) {
    console.warn("Could not set DNS servers:", err.message);
}

// Load env variables with an absolute path to the backend/.env file
// so that it loads correctly regardless of which folder the server is started from.
require("dotenv").config({ path: path.join(__dirname, '.env') });

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/resources', require('./routes/resourceRoutes'));
app.use('/api/feedback', require('./routes/feedbackRoutes'));
app.use('/api/seed', require('./routes/seedRoutes'));

// MongoDB Connection
const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/studyhub';
const safeUri = mongoUri.replace(/:([^@]+)@/, ':******@'); // Hide password in logs
console.log(`Attempting to connect to MongoDB: ${safeUri}`);

mongoose.connect(mongoUri)
    .then(() => console.log('MongoDB connection promise resolved'))
    .catch(err => console.error('MongoDB connection error:', err));

mongoose.connection.on('connected', () => {
    console.log('Mongoose connected to DB Cluster');
});

mongoose.connection.on('error', (err) => {
    console.error('Mongoose connection error event:', err);
});

mongoose.connection.on('disconnected', () => {
    console.log('Mongoose disconnected');
});

// Basic Route for testing
app.get('/', (req, res) => {
    res.send('StudyHub API is running...');
});

// Global Error Handler
app.use((err, req, res, next) => {
    console.error('Global Error:', err.message);
    res.status(err.status || 500).json({
        message: err.message || 'An internal server error occurred'
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
