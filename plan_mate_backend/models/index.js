const mongoose = require('mongoose');

// Import all models
const User = require('./User');
const Task = require('./Task');

// Create database object similar to Sequelize structure
const db = {
  mongoose,
  User,
  Task,
  
  // Connection helper methods
  connect: async () => {
    const { connectDB } = require('../config/database');
    return await connectDB();
  },
  
  // Close connection
  close: async () => {
    return await mongoose.connection.close();
  },
  
  // Drop database (for testing)
  dropDatabase: async () => {
    if (process.env.NODE_ENV === 'test') {
      return await mongoose.connection.dropDatabase();
    }
    throw new Error('Database drop only allowed in test environment');
  },
  
  // Get connection status
  isConnected: () => {
    return mongoose.connection.readyState === 1;
  }
};

module.exports = db;