const router = require('express').Router();
const taskController = require('../controllers/task.controller');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.get('/dashboard', taskController.getDashboardStats);

module.exports = router;
