// const { DataTypes } = require('sequelize');
// const bcrypt = require('bcryptjs');

// module.exports = (sequelize) => {
//   const User = sequelize.define('User', {
//     id: {
//       type: DataTypes.INTEGER,
//       primaryKey: true,
//       autoIncrement: true
//     },
//     name: {
//       type: DataTypes.STRING(50),
//       allowNull: false,
//       validate: {
//         notEmpty: {
//           msg: 'Name is required'
//         },
//         len: {
//           args: [1, 50],
//           msg: 'Name must be between 1 and 50 characters'
//         }
//       }
//     },
//     email: {
//       type: DataTypes.STRING(100),
//       allowNull: false,
//       unique: {
//         msg: 'Email address already exists'
//       },
//       validate: {
//         isEmail: {
//           msg: 'Please provide a valid email address'
//         },
//         notEmpty: {
//           msg: 'Email is required'
//         }
//       }
//     },
//     password: {
//       type: DataTypes.STRING(255),
//       allowNull: false,
//       validate: {
//         notEmpty: {
//           msg: 'Password is required'
//         },
//         len: {
//           args: [6, 255],
//           msg: 'Password must be at least 6 characters long'
//         }
//       }
//     },
//     avatar: {
//       type: DataTypes.STRING(255),
//       allowNull: true,
//       defaultValue: ''
//     },
//     isActive: {
//       type: DataTypes.BOOLEAN,
//       defaultValue: true
//     },
//     lastLogin: {
//       type: DataTypes.DATE,
//       defaultValue: DataTypes.NOW
//     }
//   }, {
//     tableName: 'users',
//     timestamps: true,
//     hooks: {
//       beforeCreate: async (user) => {
//         if (user.password) {
//           const salt = await bcrypt.genSalt(12);
//           user.password = await bcrypt.hash(user.password, salt);
//         }
//       },
//       beforeUpdate: async (user) => {
//         if (user.changed('password')) {
//           const salt = await bcrypt.genSalt(12);
//           user.password = await bcrypt.hash(user.password, salt);
//         }
//       }
//     }
//   });

//   // Instance methods
//   User.prototype.comparePassword = async function(candidatePassword) {
//     return bcrypt.compare(candidatePassword, this.password);
//   };

//   User.prototype.updateLastLogin = async function() {
//     this.lastLogin = new Date();
//     return this.save();
//   };

//   // Remove password from JSON output
//   User.prototype.toJSON = function() {
//     const values = { ...this.get() };
//     delete values.password;
//     return values;
//   };

//   // Class methods
//   User.findByEmail = function(email) {
//     return this.findOne({ 
//       where: { 
//         email: email.toLowerCase() 
//       } 
//     });
//   };

//   return User;
// };


const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// User Schema Definition
const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name must be between 1 and 50 characters'],
    minlength: [1, 'Name must be between 1 and 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    //unique: true,
    lowercase: true,
    trim: true,
    maxlength: [100, 'Email cannot exceed 100 characters'],
    match: [
      /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
      'Please provide a valid email address'
    ]
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters long'],
    select: false // Don't include password in queries by default
  },
  avatar: {
    type: String,
    default: '',
    trim: true
  },
  isActive: {
    type: Boolean,
    default: true
  },
  lastLogin: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true, // Creates createdAt and updatedAt fields
  toJSON: { 
    virtuals: true, 
    transform: function(doc, ret) {
      // Remove sensitive data from JSON output
      delete ret.password;
      delete ret.__v;
      return ret;
    }
  },
  toObject: { virtuals: true }
});

// Indexes for better performance
userSchema.index({ email: 1 }, { unique: true });
userSchema.index({ isActive: 1 });
userSchema.index({ lastLogin: -1 });

// Virtual field for tasks (populate relationship)
userSchema.virtual('tasks', {
  ref: 'Task',
  localField: '_id',
  foreignField: 'userId',
  options: { sort: { date: 1, time: 1 } }
});

// Virtual for task count
userSchema.virtual('taskCount', {
  ref: 'Task',
  localField: '_id',
  foreignField: 'userId',
  count: true
});

// Pre-save middleware to hash password
userSchema.pre('save', async function(next) {
  // Only hash the password if it has been modified (or is new)
  if (!this.isModified('password')) return next();
  
  try {
    // Hash password with cost of 12
    const salt = await bcrypt.genSalt(12);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Pre-update middleware to hash password on updates
userSchema.pre(['updateOne', 'findOneAndUpdate'], async function(next) {
  const update = this.getUpdate();
  
  if (update.password) {
    try {
      const salt = await bcrypt.genSalt(12);
      update.password = await bcrypt.hash(update.password, salt);
      next();
    } catch (error) {
      next(error);
    }
  } else {
    next();
  }
});

// Instance Methods

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  try {
    // Need to explicitly select password since it's excluded by default
    const user = await this.constructor.findById(this._id).select('+password');
    if (!user || !user.password) {
      return false;
    }
    return await bcrypt.compare(candidatePassword, user.password);
  } catch (error) {
    throw new Error('Password comparison failed');
  }
};

// Update last login method
userSchema.methods.updateLastLogin = async function() {
  this.lastLogin = new Date();
  return await this.save();
};

// Get user's task statistics
userSchema.methods.getTaskStats = async function() {
  const Task = mongoose.model('Task');
  return await Task.aggregate([
    { 
      $match: { 
        userId: this._id 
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
            { $multiply: [{ $divide: ['$completed', '$total'] }, 100] }
          ]
        }
      }
    }
  ]);
};

// Static Methods

// Find user by email (includes password for authentication)
userSchema.statics.findByEmail = function(email) {
  return this.findOne({ email: email.toLowerCase() }).select('+password');
};

// Find active users
userSchema.statics.findActiveUsers = function() {
  return this.find({ isActive: true }).select('-password');
};

// Get user with task count
userSchema.statics.findWithTaskCount = function(userId) {
  return this.findById(userId).populate('taskCount');
};

// Search users by name or email
userSchema.statics.searchUsers = function(searchTerm, limit = 10) {
  return this.find({
    $or: [
      { name: { $regex: searchTerm, $options: 'i' } },
      { email: { $regex: searchTerm, $options: 'i' } }
    ],
    isActive: true
  })
  .select('-password')
  .limit(limit);
};

// Get users with recent activity
userSchema.statics.getRecentlyActive = function(days = 7) {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);
  
  return this.find({
    lastLogin: { $gte: cutoffDate },
    isActive: true
  })
  .select('-password')
  .sort({ lastLogin: -1 });
};

// Aggregate method to get user statistics
userSchema.statics.getUserStats = async function(userId) {
  const Task = mongoose.model('Task');
  
  const stats = await Task.aggregate([
    { 
      $match: { 
        userId: mongoose.Types.ObjectId(userId) 
      } 
    },
    {
      $group: {
        _id: '$completed',
        count: { $sum: 1 }
      }
    }
  ]);
  
  // Format the results
  const result = { completed: 0, pending: 0 };
  stats.forEach(stat => {
    if (stat._id === true) {
      result.completed = stat.count;
    } else {
      result.pending = stat.count;
    }
  });
  
  return result;
};

// Create and export the model
const User = mongoose.model('User', userSchema);

module.exports = User;