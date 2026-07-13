const jwt = require('jsonwebtoken');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new ApiError(401, 'Authentication token required');
    }
    const token = authHeader.split(' ')[1];
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET);
    } catch (jwtErr) {
      if (jwtErr.name === 'TokenExpiredError') {
        throw new ApiError(401, 'Token expired. Please log in again.');
      }
      throw new ApiError(401, 'Invalid token');
    }
    const user = await User.findById(decoded.id).select('-password');
    if (!user) throw new ApiError(401, 'Account not found.');
    req.user = user;
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { protect };
