const jwt = require('jsonwebtoken');

exports.signAccess = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.ACCESS_SECRET, {
    expiresIn: process.env.ACCESS_EXPIRES || '15m',
  });

exports.signRefresh = (user) =>
  jwt.sign({ id: user._id }, process.env.REFRESH_SECRET, {
    expiresIn: process.env.REFRESH_EXPIRES || '7d',
  });
