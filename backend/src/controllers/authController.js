import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const makeToken = (userId) => jwt.sign({ sub: userId.toString() }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    if (!name?.trim() || !email?.trim() || !password) return res.status(400).json({ message: 'Name, email and password are required' });
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' });
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.exists({ email: normalizedEmail })) return res.status(409).json({ message: 'An account with this email already exists' });
    const user = await User.create({ name: name.trim(), email: normalizedEmail, password });
    res.status(201).json({ token: makeToken(user._id), user: user.toSafeObject() });
  } catch (error) { next(error); }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: 'Email and password are required' });
    const user = await User.findOne({ email: email.trim().toLowerCase() }).select('+password');
    if (!user || !(await user.comparePassword(password))) return res.status(401).json({ message: 'Incorrect email or password' });
    res.json({ token: makeToken(user._id), user: user.toSafeObject() });
  } catch (error) { next(error); }
}

export async function me(req, res) { res.json({ user: req.user.toSafeObject() }); }

export async function updateProfile(req, res, next) {
  try {
    const { name, email } = req.body;

    if (typeof name !== 'string' || name.trim().length < 2 || name.trim().length > 60) {
      return res.status(400).json({ message: 'Name must be between 2 and 60 characters' });
    }
    if (typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ message: 'Please enter a valid email address' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailInUse = await User.exists({ email: normalizedEmail, _id: { $ne: req.user._id } });
    if (emailInUse) {
      return res.status(409).json({ message: 'That email address is already in use' });
    }

    req.user.name = name.trim();
    req.user.email = normalizedEmail;
    await req.user.save();
    res.json({ user: req.user.toSafeObject() });
  } catch (error) {
    next(error);
  }
}

export async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) return res.status(400).json({ message: 'Current and new passwords are required' });
    if (newPassword.length < 8) return res.status(400).json({ message: 'New password must be at least 8 characters' });
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.comparePassword(currentPassword))) return res.status(400).json({ message: 'Current password is incorrect' });
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password changed successfully. Please sign in again on other devices.' });
  } catch (error) { next(error); }
}
