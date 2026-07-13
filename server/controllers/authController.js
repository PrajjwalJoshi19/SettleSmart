const User = require('../models/User');
const { generateToken } = require('../services/authService');
const ApiError = require('../utils/ApiError');

const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      throw new ApiError(400, 'Name, email, and password are required.');
    }
    if (password.length < 6) {
      throw new ApiError(400, 'Password must be at least 6 characters.');
    }
    const existing = await User.findOne({ email: email.toLowerCase().trim() });
    if (existing) {
      throw new ApiError(409, 'This email is already registered. Please log in.');
    }
    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
    });
    const token = generateToken(user._id);
    return res.status(201).json({ success: true, data: { user, token } });
  } catch (err) {
    next(err);
  }
};

const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new ApiError(400, 'Email and password are required.');
    }
    const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+password');
    if (!user) throw new ApiError(401, 'Invalid credentials.');
    if (!user.password) throw new ApiError(401, 'Please use your linked sign-in method.');
    const isMatch = await user.comparePassword(password);
    if (!isMatch) throw new ApiError(401, 'Invalid credentials.');
    const token = generateToken(user._id);
    return res.status(200).json({ success: true, data: { user: user.toJSON(), token } });
  } catch (err) {
    next(err);
  }
};

const getMe = async (req, res, next) => {
  try {
    return res.status(200).json({ success: true, data: { user: req.user } });
  } catch (err) {
    next(err);
  }
};

module.exports = { register, login, getMe };
