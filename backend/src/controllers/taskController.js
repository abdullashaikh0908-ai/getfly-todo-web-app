import mongoose from 'mongoose';
import Task from '../models/Task.js';

const allowed = ['title', 'description', 'priority', 'dueDate', 'completed'];
function taskPayload(body, creating = false) {
  const data = {};
  for (const key of allowed) if (body[key] !== undefined) data[key] = body[key];
  if (creating && !data.title?.trim()) throw Object.assign(new Error('Task title is required'), { status: 400 });
  if (data.title !== undefined && (!String(data.title).trim() || String(data.title).length > 120)) throw Object.assign(new Error('Title must be 1–120 characters'), { status: 400 });
  if (data.description !== undefined && String(data.description).length > 2000) throw Object.assign(new Error('Description cannot exceed 2000 characters'), { status: 400 });
  if (data.priority !== undefined && !['low', 'medium', 'high'].includes(data.priority)) throw Object.assign(new Error('Priority must be low, medium or high'), { status: 400 });
  if (data.dueDate !== undefined && data.dueDate !== null && Number.isNaN(new Date(data.dueDate).getTime())) throw Object.assign(new Error('Invalid due date'), { status: 400 });
  if (data.completed !== undefined && typeof data.completed !== 'boolean') throw Object.assign(new Error('Completed must be true or false'), { status: 400 });
  return data;
}

export async function listTasks(req, res, next) {
  try {
    const filter = { user: req.user._id };
    const { status = 'all', priority, search, sort = 'dueDate' } = req.query;
    const now = new Date();
    if (status === 'pending') filter.completed = false;
    else if (status === 'completed') filter.completed = true;
    else if (status === 'overdue') { filter.completed = false; filter.dueDate = { $lt: now, $ne: null }; }
    else if (status === 'upcoming') { filter.completed = false; filter.dueDate = { $gte: now }; }
    else if (status !== 'all') return res.status(400).json({ message: 'Invalid status filter' });
    if (priority) {
      if (!['low', 'medium', 'high'].includes(priority)) return res.status(400).json({ message: 'Invalid priority filter' });
      filter.priority = priority;
    }
    if (search?.trim()) filter.$or = [{ title: { $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }, { description: { $regex: search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' } }];
    const sortOptions = { dueDate: { dueDate: 1, createdAt: -1 }, newest: { createdAt: -1 }, priority: { priority: -1, dueDate: 1 } };
    if (!sortOptions[sort]) return res.status(400).json({ message: 'Invalid sort option' });
    const tasks = await Task.find(filter).sort(sortOptions[sort]);
    res.json({ tasks });
  } catch (error) { next(error); }
}

export async function getTaskStats(req, res, next) {
  try {
    const base = { user: req.user._id };
    const now = new Date();
    const [total, completed, overdue, upcoming] = await Promise.all([
      Task.countDocuments(base), Task.countDocuments({ ...base, completed: true }),
      Task.countDocuments({ ...base, completed: false, dueDate: { $lt: now, $ne: null } }),
      Task.countDocuments({ ...base, completed: false, dueDate: { $gte: now } })
    ]);
    res.json({ stats: { total, completed, pending: total - completed, overdue, upcoming } });
  } catch (error) { next(error); }
}

export async function createTask(req, res, next) {
  try { const data = taskPayload(req.body, true); const task = await Task.create({ ...data, user: req.user._id }); res.status(201).json({ task }); }
  catch (error) { next(error); }
}

export async function updateTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Task not found' });
    const data = taskPayload(req.body);
    if (data.completed !== undefined) data.completedAt = data.completed ? new Date() : null;
    const task = await Task.findOneAndUpdate({ _id: req.params.id, user: req.user._id }, { $set: data }, { new: true, runValidators: true });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ task });
  } catch (error) { next(error); }
}

export async function deleteTask(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(404).json({ message: 'Task not found' });
    const task = await Task.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted successfully' });
  } catch (error) { next(error); }
}
