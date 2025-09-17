// const { DataTypes } = require('sequelize');

// module.exports = (sequelize) => {
//   const Task = sequelize.define('Task', {
//     id: {
//       type: DataTypes.INTEGER,
//       primaryKey: true,
//       autoIncrement: true
//     },
//     title: {
//       type: DataTypes.STRING(100),
//       allowNull: false,
//       validate: {
//         notEmpty: {
//           msg: 'Task title is required'
//         },
//         len: {
//           args: [1, 100],
//           msg: 'Task title must be between 1 and 100 characters'
//         }
//       }
//     },
//     description: {
//       type: DataTypes.TEXT,
//       allowNull: true,
//       validate: {
//         len: {
//           args: [0, 500],
//           msg: 'Description cannot exceed 500 characters'
//         }
//       }
//     },
//     category: {
//       type: DataTypes.ENUM('Personal', 'Work', 'Health', 'Education', 'Relaxation'),
//       defaultValue: 'Personal',
//       allowNull: false
//     },
//     priority: {
//       type: DataTypes.ENUM('Low', 'Medium', 'High'),
//       defaultValue: 'Medium',
//       allowNull: false
//     },
//     completed: {
//       type: DataTypes.BOOLEAN,
//       defaultValue: false
//     },
//     date: {
//       type: DataTypes.DATEONLY,
//       allowNull: false,
//       validate: {
//         notEmpty: {
//           msg: 'Task date is required'
//         },
//         isDate: {
//           msg: 'Please provide a valid date'
//         }
//       }
//     },
//     time: {
//       type: DataTypes.STRING(5),
//       allowNull: false,
//       validate: {
//         notEmpty: {
//           msg: 'Task time is required'
//         },
//         // is: {
//         //   args: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
//         //   msg: 'Please provide a valid time in HH:MM format'
//         // }
//         isValidTime(value) {
//       const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/;
//       if (!timeRegex.test(value)) {
//         throw new Error('Please provide a valid time in HH:MM format');
//       }
//     }
//       }
//     },
//     userId: {
//       type: DataTypes.INTEGER,
//       allowNull: false,
//       references: {
//         model: 'users',
//         key: 'id'
//       },
//       onUpdate: 'CASCADE',
//       onDelete: 'CASCADE'
//     }
//   }, {
//     tableName: 'tasks',
//     timestamps: true,
//     indexes: [
//       {
//         fields: ['userId']
//       },
//       {
//         fields: ['date']
//       },
//       {
//         fields: ['category']
//       },
//       {
//         fields: ['priority']
//       },
//       {
//         fields: ['completed']
//       }
//     ]
//   });

//   // Instance methods
//   Task.prototype.toggleComplete = function() {
//     this.completed = !this.completed;
//     return this.save();
//   };

//   // Class methods
//   Task.findByUser = function(userId, options = {}) {
//     return this.findAll({
//       where: { userId },
//       order: [['date', 'ASC'], ['time', 'ASC']],
//       ...options
//     });
//   };

//   Task.findTodayTasks = function(userId) {
//     const today = new Date().toISOString().split('T')[0];
//     return this.findAll({
//       where: { 
//         userId,
//         date: today
//       },
//       order: [['time', 'ASC']]
//     });
//   };

//   Task.findByCategory = function(userId, category) {
//     return this.findAll({
//       where: { 
//         userId,
//         category
//       },
const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    maxlength: 100
  },
  description: {
    type: String,
    maxlength: 500
  },
  category: {
    type: String,
    enum: ['Personal', 'Work', 'Health', 'Education', 'Relaxation'],
    default: 'Personal',
    required: true
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High'],
    default: 'Medium',
    required: true
  },
  completed: {
    type: Boolean,
    default: false
  },
  date: {
    type: String, // Store as YYYY-MM-DD
    required: true
  },
  time: {
    type: String, // Store as HH:MM
    required: true
  },
  userEmail: {
    type: String,
    required: true
  }
}, { timestamps: true });

module.exports = mongoose.model('Task', TaskSchema);

// Find tasks by category
TaskSchema.statics.findByCategory = function(userId, category) {
  return this.find({ 
    userId: mongoose.Types.ObjectId(userId), 
    category 
  }).sort({ date: 1, time: 1 });
};

// Find tasks by priority
TaskSchema.statics.findByPriority = function(userId, priority) {
  return this.find({ 
    userId: mongoose.Types.ObjectId(userId), 
    priority 
  }).sort({ date: 1, time: 1 });
};

// Find overdue tasks
TaskSchema.statics.findOverdueTasks = function(userId) {
  const now = new Date();
  
  return this.find({
    userId: mongoose.Types.ObjectId(userId),
    completed: false,
    $expr: {
      $lt: [
        {
          $dateFromParts: {
            year: { $year: '$date' },
            month: { $month: '$date' },
            day: { $dayOfMonth: '$date' },
            hour: { $toInt: { $substr: ['$time', 0, 2] } },
            minute: { $toInt: { $substr: ['$time', 3, 2] } }
          }
        },
        now
      ]
    }
  }).sort({ date: 1, time: 1 });
};

// Find upcoming tasks (next N days)
TaskSchema.statics.getUpcomingTasks = function(userId, days = 7) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const futureDate = new Date(today);
  futureDate.setDate(futureDate.getDate() + days);
  
  return this.find({
    userId: mongoose.Types.ObjectId(userId),
    date: {
      $gte: today,
      $lt: futureDate
    },
    completed: false
  }).sort({ date: 1, time: 1 });
};

// Find tasks by date range
TaskSchema.statics.findByDateRange = function(userId, startDate, endDate) {
  return this.find({
    userId: mongoose.Types.ObjectId(userId),
    date: {
      $gte: new Date(startDate),
      $lte: new Date(endDate)
    }
  }).sort({ date: 1, time: 1 });
};

// Get task statistics for a user
TaskSchema.statics.getTaskStats = function(userId) {
  return this.aggregate([
    { 
      $match: { 
        userId: mongoose.Types.ObjectId(userId) 
      } 
    },
    {
      $group: {
        _id: null,
        total: { $sum: 1 },
        completed: { $sum: { $cond: ['$completed', 1, 0] } },
        pending: { $sum: { $cond: ['$completed', 0, 1] } }
      }
    },
    {
      $project: {
        _id: 0,
        total: 1,
        completed: 1,
        pending: 1,
        completionRate: {
          $cond: [
            { $eq: ['$total', 0] },
            0,
            { $round: [{ $multiply: [{ $divide: ['$completed', '$total'] }, 100] }, 2] }
          ]
        }
      }
    }
  ]);
};

// Get category-wise statistics
TaskSchema.statics.getCategoryStats = function(userId) {
  return this.aggregate([
    { 
      $match: { 
        userId: mongoose.Types.ObjectId(userId) 
      } 
    },
    {
      $group: {
        _id: '$category',
        total: { $sum: 1 },
        completed: { $sum: { $cond: ['$completed', 1, 0] } },
        pending: { $sum: { $cond: ['$completed', 0, 1] } }
      }
    },
    {
      $project: {
        category: '$_id',
        _id: 0,
        total: 1,
        completed: 1,
        pending: 1,
        completionRate: {
          $cond: [
            { $eq: ['$total', 0] },
            0,
            { $round: [{ $multiply: [{ $divide: ['$completed', '$total'] }, 100] }, 2] }
          ]
        }
      }
    },
    { $sort: { category: 1 } }
  ]);
};

// Get priority-wise statistics
TaskSchema.statics.getPriorityStats = function(userId) {
  return this.aggregate([
    { 
      $match: { 
        userId: mongoose.Types.ObjectId(userId) 
      } 
    },
    {
      $group: {
        _id: '$priority',
        total: { $sum: 1 },
        completed: { $sum: { $cond: ['$completed', 1, 0] } },
        pending: { $sum: { $cond: ['$completed', 0, 1] } }
      }
    },
    {
      $project: {
        priority: '$_id',
        _id: 0,
        total: 1,
        completed: 1,
        pending: 1,
        completionRate: {
          $cond: [
            { $eq: ['$total', 0] },
            0,
            { $round: [{ $multiply: [{ $divide: ['$completed', '$total'] }, 100] }, 2] }
          ]
        }
      }
    },
    {
      $addFields: {
        priorityOrder: {
          $switch: {
            branches: [
              { case: { $eq: ['$priority', 'High'] }, then: 1 },
              { case: { $eq: ['$priority', 'Medium'] }, then: 2 },
              { case: { $eq: ['$priority', 'Low'] }, then: 3 }
            ]
          }
        }
      }
    },
    { $sort: { priorityOrder: 1 } },
    { $project: { priorityOrder: 0 } }
  ]);
};

// Search tasks
TaskSchema.statics.searchTasks = function(userId, searchTerm) {
  return this.find({
    userId: mongoose.Types.ObjectId(userId),
    $or: [
      { title: { $regex: searchTerm, $options: 'i' } },
      { description: { $regex: searchTerm, $options: 'i' } }
    ]
  }).sort({ date: 1, time: 1 });
};

// Create and export the model
const Task = mongoose.model('Task', TaskSchema);

module.exports = Task;