// const express = require('express');
// const { body, validationResult } = require('express-validator');
// const { User } = require('../models');
// const authMiddleware = require('../middleware/auth');

// const router = express.Router();

// // Apply auth middleware to all routes
// router.use(authMiddleware);

// // @route   GET /api/users/profile
// // @desc    Get user profile
// // @access  Private
// router.get('/profile', async (req, res) => {
//   try {
//     res.json({
//       success: true,
//       message: 'Profile retrieved successfully',
//       data: {
//         user: req.user.toJSON()
//       }
//     });
//   } catch (error) {
//     console.error('Get profile error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to retrieve profile'
//     });
//   }
// });

// // @route   PUT /api/users/profile
// // @desc    Update user profile
// // @access  Private
// router.put('/profile', [
//   body('name')
//     .optional()
//     .trim()
//     .isLength({ min: 1, max: 50 })
//     .withMessage('Name must be between 1 and 50 characters'),
//   body('email')
//     .optional()
//     .isEmail()
//     .normalizeEmail()
//     .withMessage('Please provide a valid email')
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

//     const { name, email } = req.body;
//     const updateFields = {};

//     if (name) updateFields.name = name.trim();
//     if (email) {
//       // Check if email is already taken by another user
//       const existingUser = await User.findOne({
//         where: { 
//           email: email.toLowerCase(),
//           id: { [require('sequelize').Op.ne]: req.user.id }
//         }
//       });

//       if (existingUser) {
//         return res.status(400).json({
//           success: false,
//           message: 'Email is already taken'
//         });
//       }
      
//       updateFields.email = email.toLowerCase();
//     }

//     await req.user.update(updateFields);

//     res.json({
//       success: true,
//       message: 'Profile updated successfully',
//       data: {
//         user: req.user.toJSON()
//       }
//     });
//   } catch (error) {
//     console.error('Update profile error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to update profile'
//     });
//   }
// });

// // @route   POST /api/users/change-password
// // @desc    Change user password
// // @access  Private
// router.post('/change-password', [
//   body('currentPassword')
//     .notEmpty()
//     .withMessage('Current password is required'),
//   body('newPassword')
//     .isLength({ min: 6 })
//     .withMessage('New password must be at least 6 characters long'),
//   body('confirmPassword')
//     .custom((value, { req }) => {
//       if (value !== req.body.newPassword) {
//         throw new Error('Password confirmation does not match');
//       }
//       return true;
//     })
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

//     const { currentPassword, newPassword } = req.body;

//     // Verify current password
//     const isCurrentPasswordValid = await req.user.comparePassword(currentPassword);
//     if (!isCurrentPasswordValid) {
//       return res.status(400).json({
//         success: false,
//         message: 'Current password is incorrect'
//       });
//     }

//     // Update password
//     await req.user.updatePassword(newPassword);

//     res.json({
//       success: true,
//       message: 'Password changed successfully'
//     });
//   } catch (error) {
//     console.error('Change password error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to change password'
//     });
//   }
// });

// // @route   POST /api/users/deactivate
// // @desc    Deactivate user account
// // @access  Private
// router.post('/deactivate', [
//   body('password')
//     .notEmpty()
//     .withMessage('Password is required to deactivate account')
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

//     const { password } = req.body;

//     // Verify password
//     const isPasswordValid = await req.user.comparePassword(password);
//     if (!isPasswordValid) {
//       return res.status(400).json({
//         success: false,
//         message: 'Password is incorrect'
//       });
//     }

//     // Deactivate account
//     await req.user.update({ isActive: false });

//     res.json({
//       success: true,
//       message: 'Account deactivated successfully'
//     });
//   } catch (error) {
//     console.error('Deactivate account error:', error);
//     res.status(500).json({
//       success: false,
//       message: 'Failed to deactivate account'
//     });
//   }
// });

// module.exports = router;


const express = require('express');
const { body, validationResult } = require('express-validator');
const { User } = require('../models');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// Apply auth middleware to all routes
router.use(authMiddleware);

// @route   GET /api/users/profile
// @desc    Get user profile
// @access  Private
router.get('/profile', async (req, res) => {
  try {
    res.json({
      success: true,
      message: 'Profile retrieved successfully',
      data: {
        user: req.user.toJSON()
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve profile'
    });
  }
});

// @route   PUT /api/users/profile
// @desc    Update user profile
// @access  Private
router.put('/profile', [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 })
    .withMessage('Name must be between 1 and 50 characters'),
  body('email')
    .optional()
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email')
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

    const { name, email } = req.body;
    const updateFields = {};

    if (name) updateFields.name = name.trim();
    if (email) {
      // UPDATED: Check if email is already taken by another user - MongoDB query
      const existingUser = await User.findOne({
        email: email.toLowerCase(),
        _id: { $ne: req.user._id } // MongoDB $ne operator instead of Sequelize Op.ne
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          message: 'Email is already taken'
        });
      }
      
      updateFields.email = email.toLowerCase();
    }

    // UPDATED: MongoDB update
    const updatedUser = await User.findByIdAndUpdate(
      req.user._id, 
      updateFields, 
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: {
        user: updatedUser.toJSON()
      }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update profile'
    });
  }
});

// @route   POST /api/users/change-password
// @desc    Change user password
// @access  Private
router.post('/change-password', [
  body('currentPassword')
    .notEmpty()
    .withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
  body('confirmPassword')
    .custom((value, { req }) => {
      if (value !== req.body.newPassword) {
        throw new Error('Password confirmation does not match');
      }
      return true;
    })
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

    const { currentPassword, newPassword } = req.body;

    // Verify current password - this should work with your User model methods
    const isCurrentPasswordValid = await req.user.comparePassword(currentPassword);
    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // UPDATED: Update password using Mongoose method
    req.user.password = newPassword; // This should trigger the pre-save hook to hash the password
    await req.user.save();

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to change password'
    });
  }
});

// @route   POST /api/users/deactivate
// @desc    Deactivate user account
// @access  Private
router.post('/deactivate', [
  body('password')
    .notEmpty()
    .withMessage('Password is required to deactivate account')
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

    const { password } = req.body;

    // Verify password
    const isPasswordValid = await req.user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({
        success: false,
        message: 'Password is incorrect'
      });
    }

    // UPDATED: Deactivate account using MongoDB
    req.user.isActive = false;
    await req.user.save();

    res.json({
      success: true,
      message: 'Account deactivated successfully'
    });
  } catch (error) {
    console.error('Deactivate account error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to deactivate account'
    });
  }
});

module.exports = router;