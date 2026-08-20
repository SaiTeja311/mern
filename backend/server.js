const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const connectDB = require('./config/db.js');

// Load environment variables
dotenv.config();

// Initialize Database Connection
connectDB();

// Initialize Express App
const app = express();

// Global Middleware
app.use(helmet()); // Sets security HTTP headers
app.use(cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE']
}));
app.use(express.json()); // Parses incoming JSON payloads
app.use(express.urlencoded({ extended: true })); // Parses URL-encoded data

// Logging middleware for development
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
}

// ==========================================
// API Routes (Phase 2 Addition)
// ==========================================
app.use('/api/users', require('./routes/authRoutes'));
app.use('/api/tasks', require('./routes/taskRoutes'));

// Health Check Route
app.get('/api/health', (req, res) => {
    res.status(200).json({ 
        status: 'success',
        message: 'Task Tracker API is running optimally.',
        timestamp: new Date().toISOString()
    });
});

// 404 Route Not Found Middleware
// 404 Route Not Found Middleware
app.use((req, res, next) => {
    const error = new Error(`Cannot find ${req.originalUrl} on this server.`);
    error.status = 'fail';
    error.statusCode = 404;
    next(error);
});

// Centralized Global Error Handling Middleware
app.use((err, req, res, next) => {
    const statusCode = err.statusCode || 500;
    const status = err.status || 'error';

    res.status(statusCode).json({
        status: status,
        message: err.message,
        stack: process.env.NODE_ENV === 'development' ? err.stack : undefined
    });
});

// Start Server
const PORT = process.env.PORT || 5000;
const server = app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
});

// Handle unhandled promise rejections globally
process.on('unhandledRejection', (err, promise) => {
    console.error(`Unhandled Rejection: ${err.message}`);
    server.close(() => process.exit(1));
});