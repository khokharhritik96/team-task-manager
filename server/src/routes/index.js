const router = require('express').Router();
const { authenticate } = require('../middleware/auth');
const taskController = require('../controllers/task.controller');

router.use('/auth', require('./auth.routes'));
router.use('/users', require('./user.routes'));
router.use('/projects', require('./project.routes'));
router.use('/projects/:projectId/tasks', require('./task.routes'));
router.use('/', require('./dashboard.routes'));
router.get('/tasks', authenticate, taskController.getAllTasks);

module.exports = router;
