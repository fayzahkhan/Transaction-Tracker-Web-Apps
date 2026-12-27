const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// Create the Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Allow the frontend to connect to the backend
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
  })
);

// Allow the server to receive JSON data
app.use(express.json());

// Check if the API is running
app.get('/', (req, res) => {
  res.json({ message: 'Transaction Tracker API is running' });
});

// Import the transaction routes
const transactionRoutes = require('./routes/transactions');
app.use('/api/transactions', transactionRoutes);

// Connect to the MongoDB database
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');

    // Start the server after connecting to MongoDB
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    // Show an error if the database connection fails
    console.error('MongoDB connection error:', err.message);
  });