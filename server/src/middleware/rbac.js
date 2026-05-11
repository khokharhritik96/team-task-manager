const ApiError = require('../utils/ApiError');
const Project = require('../models/Project');

const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      throw new ApiError(401, 'Not authenticated.');
    }
    if (!allowedRoles.includes(req.user.role)) {
      throw new ApiError(403, 'You do not have permission to perform this action.');
    }
    next();
  };
};

const projectRole = (...allowedRoles) => {
  return async (req, res, next) => {
    try {
      const projectId = req.params.projectId;
      const project = await Project.findById(projectId);

      if (!project) {
        return next(new ApiError(404, 'Project not found.'));
      }

      // Owner always has full access
      if (project.owner.toString() === req.user._id.toString()) {
        req.project = project;
        req.projectRole = 'owner';
        return next();
      }

      // Check membership
      const membership = project.members.find(
        (m) => m.user.toString() === req.user._id.toString()
      );

      if (!membership || !allowedRoles.includes(membership.role)) {
        return next(new ApiError(403, 'You do not have access to this project.'));
      }

      req.project = project;
      req.projectRole = membership.role;
      next();
    } catch (error) {
      next(error);
    }
  };
};

module.exports = { authorize, projectRole };
