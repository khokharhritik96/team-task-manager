const router = require('express').Router();
const projectController = require('../controllers/project.controller');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);

router.route('/')
  .get(projectController.getProjects)
  .post(projectController.createProject);

router.route('/:projectId')
  .get(projectController.getProject)
  .patch(projectController.updateProject)
  .delete(projectController.deleteProject);

router.post('/:projectId/members', projectController.addMember);
router.delete('/:projectId/members/:userId', projectController.removeMember);

module.exports = router;
