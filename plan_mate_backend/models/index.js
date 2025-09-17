// const { Sequelize } = require('sequelize');
// const config = require('../config/database');

// const env = process.env.NODE_ENV || 'development';
// const dbConfig = config[env];

// // Initialize Sequelize
// let sequelize;
// if (dbConfig.use_env_variable) {
//   sequelize = new Sequelize(process.env[dbConfig.use_env_variable], dbConfig);
// } else {
//   sequelize = new Sequelize(
//     dbConfig.database,
//     dbConfig.username,
//     dbConfig.password,
//     dbConfig
//   );
// }

// // Import models
// const User = require('./User')(sequelize);
// const Task = require('./Task')(sequelize);

// // Define associations
// User.hasMany(Task, {
//   foreignKey: 'userId',
//   as: 'tasks'
// });

// Task.belongsTo(User, {
//   foreignKey: 'userId',
//   as: 'user'
// });

// // Export models and sequelize instance
// const db = {
//   sequelize,
//   Sequelize,
//   User,
//   Task
// };

// module.exports = db;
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