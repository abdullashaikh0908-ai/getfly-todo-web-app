import { Router } from 'express';
import { protect } from '../middleware/auth.js';
import { listTasks, getTaskStats, createTask, updateTask, deleteTask } from '../controllers/taskController.js';
const router = Router();
router.use(protect);
router.get('/stats', getTaskStats);
router.route('/').get(listTasks).post(createTask);
router.route('/:id').patch(updateTask).delete(deleteTask);
export default router;
