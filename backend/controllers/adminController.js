const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/admin/users (admin)
exports.listUsers = asyncHandler(async (req, res) => {
  const users = await User.find().select('-password -refreshToken').sort('-createdAt');
  res.json({ success: true, users });
});

// PATCH /api/admin/users/:id/block (admin) - body: { isBlocked: true|false }
exports.setBlocked = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user) throw new AppError('User not found', 404);
  if (user.role === 'admin') throw new AppError('Admin accounts cannot be blocked', 400);

  user.isBlocked = !!req.body.isBlocked;
  if (user.isBlocked) user.refreshToken = undefined; // force logout
  await user.save({ validateBeforeSave: false });
  res.json({ success: true, user: { _id: user._id, name: user.name, role: user.role, isBlocked: user.isBlocked } });
});
