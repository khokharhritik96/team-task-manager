const router = require('express').Router({ mergeParams: true });
const taskController = require('../controllers/task.controller');
const { authenticate } = require('../middleware/auth');
const { projectRole } = require('../middleware/rbac');

router.use(authenticate);
router.use(projectRole('admin', 'member'));

router.route('/')
  .get(taskController.getTasks)
  .post(taskController.createTask);

router.route('/:taskId')
  .get(taskController.getTask)
  .patch(taskController.updateTask)
  .delete(taskController.deleteTask);

module.exports = router;
