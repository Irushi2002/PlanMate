// ...existing code...
require('dotenv').config();
const mongoose = require('mongoose');

// MongoDB Atlas connection configuration
const mongoConfig = {
  development: {
    uri: process.env.MONGODB_URI || 'mongodb+srv://sewminiii63_db_user:QFYOuO0aZb9Vdhqe@planmatedb.gbfgsnp.mongodb.net/?retryWrites=true&w=majority&appName=planmatedb',
    options: {
      maxPoolSize: 5,
      serverSelectionTimeoutMS: 5000,
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  },
  production: {
    uri: process.env.MONGODB_URI,
    options: {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
      ssl: true,
      authSource: 'admin',
      retryWrites: true,
      w: 'majority',
      useNewUrlParser: true,
      useUnifiedTopology: true,
    }
  }
};

// Connection function
const connectDB = async () => {
  try {
    const env = process.env.NODE_ENV || 'development';
    const config = mongoConfig[env];
    console.log(`🔄 Connecting to MongoDB (${env})...`);
    await mongoose.connect(config.uri, config.options);
    console.log(`📊 MongoDB Connected: ${mongoose.connection.host}`);
    console.log(`🗄️ Database: ${mongoose.connection.name}`);
    mongoose.connection.on('error', (err) => {
      console.error('❌ MongoDB connection error:', err.message);
    });
    mongoose.connection.on('disconnected', () => {
      console.log('⚠️ MongoDB disconnected');
    });
    mongoose.connection.on('reconnected', () => {
      console.log('🔄 MongoDB reconnected');
    });
    // Graceful shutdown handlers
    const gracefulShutdown = async (signal) => {
      console.log(`\n${signal} received. Closing MongoDB connection...`);
      try {
        await mongoose.connection.close();
        console.log('✅ MongoDB connection closed through app termination');
        process.exit(0);
      } catch (err) {
        console.error('❌ Error during MongoDB shutdown:', err);
        process.exit(1);
      }
    };
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    return mongoose.connection;
  } catch (error) {
    console.error('❌ MongoDB connection failed:', error.message);
    console.error('Stack:', error.stack);
    process.exit(1);
  }
};

// Test connection function
const testConnection = async () => {
  try {
    await mongoose.connection.db.admin().ping();
    console.log('✅ MongoDB connection test successful');
    return true;
  } catch (error) {
    console.error('❌ MongoDB connection test failed:', error.message);
    return false;
  }
};

module.exports = {
  connectDB,
  testConnection,
  mongoose
};

module.exports = {
  connectDB,
  testConnection,
  mongoose
};