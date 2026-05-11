const Project = require('../models/Project');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');

exports.createProject = catchAsync(async (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    throw new ApiError(400, 'Project name is required');
  }

  const project = await Project.create({
    name,
    description,
    owner: req.user._id,
    members: [{ user: req.user._id, role: 'admin' }],
  });

  res.status(201).json({
    status: 'success',
    data: { project },
  });
});

exports.getProjects = catchAsync(async (req, res) => {
  const projects = await Project.find({
    $or: [
      { owner: req.user._id },
      { 'members.user': req.user._id },
    ],
  })
    .populate('owner', 'name email avatar')
    .populate('members.user', 'name email avatar')
    .sort('-createdAt');

  res.status(200).json({
    status: 'success',
    results: projects.length,
    data: { projects },
  });
});

exports.getProject = catchAsync(async (req, res) => {
  const project = await Project.findById(req.params.projectId)
    .populate('owner', 'name email avatar')
    .populate('members.user', 'name email avatar');

  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  const isMember =
    project.owner._id.toString() === req.user._id.toString() ||
    project.members.some((m) => m.user._id.toString() === req.user._id.toString());

  if (!isMember) {
    throw new ApiError(403, 'You do not have access to this project');
  }

  res.status(200).json({
    status: 'success',
    data: { project },
  });
});

exports.updateProject = catchAsync(async (req, res) => {
  const { name, description, status } = req.body;
  const project = await Project.findById(req.params.projectId);

  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  if (project.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the project owner can update project details');
  }

  if (name) project.name = name;
  if (description !== undefined) project.description = description;
  if (status) project.status = status;

  await project.save();

  res.status(200).json({
    status: 'success',
    data: { project },
  });
});

exports.deleteProject = catchAsync(async (req, res) => {
  const project = await Project.findById(req.params.projectId);

  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  if (project.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the project owner can delete the project');
  }

  const Task = require('../models/Task');
  await Task.deleteMany({ project: project._id });
  await Project.findByIdAndDelete(project._id);

  res.status(200).json({
    status: 'success',
    message: 'Project and all associated tasks deleted',
  });
});

exports.addMember = catchAsync(async (req, res) => {
  const { userId, role } = req.body;
  const project = await Project.findById(req.params.projectId);

  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  if (project.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the project owner can add members');
  }

  const alreadyMember = project.members.some(
    (m) => m.user.toString() === userId
  );

  if (alreadyMember) {
    throw new ApiError(409, 'User is already a member of this project');
  }

  project.members.push({ user: userId, role: role || 'member' });
  await project.save();

  const populated = await Project.findById(project._id)
    .populate('owner', 'name email avatar')
    .populate('members.user', 'name email avatar');

  res.status(200).json({
    status: 'success',
    data: { project: populated },
  });
});

exports.removeMember = catchAsync(async (req, res) => {
  const { userId } = req.params;
  const project = await Project.findById(req.params.projectId);

  if (!project) {
    throw new ApiError(404, 'Project not found');
  }

  if (project.owner.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the project owner can remove members');
  }

  if (project.owner.toString() === userId) {
    throw new ApiError(400, 'Cannot remove the project owner');
  }

  project.members = project.members.filter(
    (m) => m.user.toString() !== userId
  );
  await project.save();

  res.status(200).json({
    status: 'success',
    message: 'Member removed from project',
  });
});
