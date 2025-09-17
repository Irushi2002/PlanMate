
const express = require('express');
const Task = require('../models/Task');
const router = express.Router();

// GET /api/tasks - Get all tasks (optionally filter by userEmail, category, completed, etc.)
router.get('/', async (req, res) => {
  try {
    const { userEmail, category, completed } = req.query;
    const filter = {};
    if (userEmail) filter.userEmail = userEmail;
    if (category) filter.category = category;
    if (completed !== undefined) filter.completed = completed === 'true';
    const tasks = await Task.find(filter).sort({ date: 1, time: 1 });
    res.json({ tasks });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch tasks', error: error.message });
  }
});

// POST /api/tasks - Create a new task
router.post('/', async (req, res) => {
  try {
    const task = new Task(req.body);
    await task.save();
    res.status(201).json(task);
  } catch (error) {
    res.status(400).json({ message: 'Failed to create task', error: error.message });
  }
});

// PUT /api/tasks/:id - Update a task
router.put('/:id', async (req, res) => {
  try {
    const updated = await Task.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!updated) return res.status(404).json({ message: 'Task not found' });
    res.json(updated);
  } catch (error) {
    res.status(400).json({ message: 'Failed to update task', error: error.message });
  }
});

// PATCH /api/tasks/:id/toggle - Toggle completed status
router.patch('/:id/toggle', async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) return res.status(404).json({ message: 'Task not found' });
    task.completed = !task.completed;
    await task.save();
    res.json(task);
  } catch (error) {
    res.status(400).json({ message: 'Failed to toggle task', error: error.message });
  }
});

// DELETE /api/tasks/:id - Delete a task
router.delete('/:id', async (req, res) => {
  try {
    const deleted = await Task.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (error) {
    res.status(400).json({ message: 'Failed to delete task', error: error.message });
  }
});

// GET /api/tasks/stats - Get task statistics
router.get('/stats', async (req, res) => {
  try {
    const { userEmail } = req.query;
    const filter = userEmail ? { userEmail } : {};
    const total = await Task.countDocuments(filter);
    const completed = await Task.countDocuments({ ...filter, completed: true });
    const pending = await Task.countDocuments({ ...filter, completed: false });
    res.json({ total, completed, pending });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch stats', error: error.message });
  }
});

// GET /api/tasks/today - Get today's tasks
router.get('/today', async (req, res) => {
  try {
    const { userEmail } = req.query;
    const today = new Date().toISOString().split('T')[0];
    const filter = { date: today };
    if (userEmail) filter.userEmail = userEmail;
    const tasks = await Task.find(filter).sort({ time: 1 });
    res.json({ tasks });
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch today\'s tasks', error: error.message });
  }
});

module.exports = router;
//     // Check for validation errors
//     const errors = validationResult(req);
//     if (!errors.isEmpty()) {
//       return res.status(400).json({
//         success: false,
//         message: 'Validation failed',
//         errors: errors.array()
//       });
//     }

//     const { title, description, category, priority, date, time } = req.body;

//     const task = await Task.create({
//       title: title.trim(),
//       description: description?.trim() || '',
//       category: category || 'Personal',
//       priority: priority || 'Medium',
//       date,
//       time,
//       userId: req.user.id
//     });

//     res.status(201).json({
//       success: true,
//       message: 'Task created successfully',
//       data: { task }
//     });
//   } catch (error) {
//     console.error('Create task error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to create task'
//     });
//   }
// });

// // @route   PUT /api/tasks/:id
// // @desc    Update a task
// // @access  Private
// router.put('/:id', [
//   body('title')
//     .optional()
//     .trim()
//     .isLength({ min: 1, max: 100 })
//     .withMessage('Title must be between 1 and 100 characters'),
//   body('description')
//     .optional()
//     .trim()
//     .isLength({ max: 500 })
//     .withMessage('Description cannot exceed 500 characters'),
//   body('category')
//     .optional()
//     .isIn(['Personal', 'Work', 'Health', 'Education', 'Relaxation'])
//     .withMessage('Invalid category'),
//   body('priority')
//     .optional()
//     .isIn(['Low', 'Medium', 'High'])
//     .withMessage('Invalid priority'),
//   body('date')
//     .optional()
//     .isISO8601()
//     .withMessage('Please provide a valid date'),
//   body('time')
//     .optional()
//     .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
//     .withMessage('Please provide a valid time in HH:MM format'),
//   body('completed')
//     .optional()
//     .isBoolean()
//     .withMessage('Completed must be a boolean')
// ], async (req, res) => {
//   try {
//     // Check for validation errors
//     const errors = validationResult(req);
//     if (!errors.isEmpty()) {
//       return res.status(400).json({
//         success: false,
//         message: 'Validation failed',
//         errors: errors.array()
//       });
//     }

//     const task = await Task.findOne({
//       where: {
//         id: req.params.id,
//         userId: req.user.id
//       }
//     });

//     if (!task) {
//       return res.status(404).json({
//         success: false,
//         message: 'Task not found'
//       });
//     }

//     // Update task fields
//     const updateFields = {};
//     ['title', 'description', 'category', 'priority', 'date', 'time', 'completed'].forEach(field => {
//       if (req.body[field] !== undefined) {
//         updateFields[field] = field === 'title' || field === 'description' 
//           ? req.body[field].trim() 
//           : req.body[field];
//       }
//     });

//     await task.update(updateFields);

//     res.json({
//       success: true,
//       message: 'Task updated successfully',
//       data: { task }
//     });
//   } catch (error) {
//     console.error('Update task error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to update task'
//     });
//   }
// });

// // @route   PATCH /api/tasks/:id/toggle
// // @desc    Toggle task completion status
// // @access  Private
// router.patch('/:id/toggle', async (req, res) => {
//   try {
//     const task = await Task.findOne({
//       where: {
//         id: req.params.id,
//         userId: req.user.id
//       }
//     });

//     if (!task) {
//       return res.status(404).json({
//         success: false,
//         message: 'Task not found'
//       });
//     }

//     await task.toggleComplete();

//     res.json({
//       success: true,
//       message: `Task marked as ${task.completed ? 'completed' : 'pending'}`,
//       data: { task }
//     });
//   } catch (error) {
//     console.error('Toggle task error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to toggle task status'
//     });
//   }
// });

// // @route   DELETE /api/tasks/:id
// // @desc    Delete a task
// // @access  Private
// router.delete('/:id', async (req, res) => {
//   try {
//     const task = await Task.findOne({
//       where: {
//         id: req.params.id,
//         userId: req.user.id
//       }
//     });

//     if (!task) {
//       return res.status(404).json({
//         success: false,
//         message: 'Task not found'
//       });
//     }

//     await task.destroy();

//     res.json({
//       success: true,
//       message: 'Task deleted successfully'
//     });
//   } catch (error) {
//     console.error('Delete task error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to delete task'
//     });
//   }
// });

// module.exports = router;

const { body, validationResult, query } = require('express-validator');
const { task } = require('../models');
const authMiddleware = require('../middleware/auth');


// Apply auth middleware to all routes
router.use(authMiddleware);

// @route   GET /api/tasks
// @desc    Get all tasks for authenticated user
// @access  Private
router.get('/', [
  query('category').optional().isIn(['Personal', 'Work', 'Health', 'Education', 'Relaxation']),
  query('priority').optional().isIn(['Low', 'Medium', 'High']),
  query('completed').optional().isBoolean(),
  query('date').optional().isISO8601()
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
        errors: errors.array()
      });
    }

    const { category, priority, completed, date } = req.query;
    const filterQuery = { userId: req.user._id }; // UPDATED: using _id instead of id

    // Add filters - UPDATED for MongoDB
    if (category) filterQuery.category = category;
    if (priority) filterQuery.priority = priority;
    if (completed !== undefined) filterQuery.completed = completed === 'true';
    if (date) filterQuery.date = date;

    // UPDATED: MongoDB query with sort
    const tasks = await Task.find(filterQuery).sort({ date: 1, time: 1 });

    res.json({
      success: true,
      message: 'Tasks retrieved successfully',
      data: {
        tasks,
        count: tasks.length
      }
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve tasks'
    });
  }
});

// @route   GET /api/tasks/today
// @desc    Get today's tasks for authenticated user
// @access  Private
router.get('/today', async (req, res) => {
  try {
    // UPDATED: MongoDB query for today's tasks
    const today = new Date().toISOString().split('T')[0]; // YYYY-MM-DD format
    const tasks = await Task.find({ 
      userId: req.user._id, 
      date: today 
    }).sort({ time: 1 });

    res.json({
      success: true,
      message: "Today's tasks retrieved successfully",
      data: {
        tasks,
        count: tasks.length
      }
    });
  } catch (error) {
    console.error('Get today tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve today\'s tasks'
    });
  }
});

// @route   GET /api/tasks/stats
// @desc    Get task statistics for authenticated user
// @access  Private
router.get('/stats', async (req, res) => {
  try {
    // UPDATED: MongoDB aggregation for stats
    const userId = req.user._id;
    
    const totalTasks = await Task.countDocuments({ userId });
    const completedTasks = await Task.countDocuments({ userId, completed: true });
    const pendingTasks = await Task.countDocuments({ userId, completed: false });

    res.json({
      success: true,
      message: 'Task statistics retrieved successfully',
      data: {
        total: totalTasks,
        completed: completedTasks,
        pending: pendingTasks,
        completionRate: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
      }
    });
  } catch (error) {
    console.error('Get task stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve task statistics'
    });
  }
});

// @route   GET /api/tasks/:id
// @desc    Get single task by ID
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    // UPDATED: MongoDB query
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.json({
      success: true,
      message: 'Task retrieved successfully',
      data: { task }
    });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve task'
    });
  }
});

// @route   POST /api/tasks
// @desc    Create a new task
// @access  Private
router.post('/', [
  body('title')
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('category')
    .optional()
    .isIn(['Personal', 'Work', 'Health', 'Education', 'Relaxation'])
    .withMessage('Invalid category'),
  body('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High'])
    .withMessage('Invalid priority'),
  body('date')
    .isISO8601()
    .withMessage('Please provide a valid date'),
  body('time')
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Please provide a valid time in HH:MM format')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, description, category, priority, date, time } = req.body;

    // UPDATED: MongoDB create
    const task = await Task.create({
      title: title.trim(),
      description: description?.trim() || '',
      category: category || 'Personal',
      priority: priority || 'Medium',
      date,
      time,
      userId: req.user._id // UPDATED: using _id
    });

    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: { task }
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create task'
    });
  }
});

// @route   PUT /api/tasks/:id
// @desc    Update a task
// @access  Private
router.put('/:id', [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 1, max: 100 })
    .withMessage('Title must be between 1 and 100 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('category')
    .optional()
    .isIn(['Personal', 'Work', 'Health', 'Education', 'Relaxation'])
    .withMessage('Invalid category'),
  body('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High'])
    .withMessage('Invalid priority'),
  body('date')
    .optional()
    .isISO8601()
    .withMessage('Please provide a valid date'),
  body('time')
    .optional()
    .matches(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/)
    .withMessage('Please provide a valid time in HH:MM format'),
  body('completed')
    .optional()
    .isBoolean()
    .withMessage('Completed must be a boolean')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    // UPDATED: MongoDB findOne and update
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // Update task fields
    const updateFields = {};
    ['title', 'description', 'category', 'priority', 'date', 'time', 'completed'].forEach(field => {
      if (req.body[field] !== undefined) {
        updateFields[field] = field === 'title' || field === 'description' 
          ? req.body[field].trim() 
          : req.body[field];
      }
    });

    // UPDATED: MongoDB update
    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id, 
      updateFields, 
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Task updated successfully',
      data: { task: updatedTask }
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update task'
    });
  }
});

// @route   PATCH /api/tasks/:id/toggle
// @desc    Toggle task completion status
// @access  Private
router.patch('/:id/toggle', async (req, res) => {
  try {
    // UPDATED: MongoDB findOne
    const task = await Task.findOne({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    // UPDATED: Toggle and save with MongoDB
    task.completed = !task.completed;
    await task.save();

    res.json({
      success: true,
      message: `Task marked as ${task.completed ? 'completed' : 'pending'}`,
      data: { task }
    });
  } catch (error) {
    console.error('Toggle task error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to toggle task status'
    });
  }
});

// @route   DELETE /api/tasks/:id
// @desc    Delete a task
// @access  Private
router.delete('/:id', async (req, res) => {
  try {
    // UPDATED: MongoDB findOneAndDelete
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id
    });

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }

    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete task'
    });
  }
});

module.exports = router;