const Task = require('../models/Task');
const Project = require('../models/Project');
const ApiError = require('../utils/ApiError');
const catchAsync = require('../utils/catchAsync');

exports.getAllTasks = catchAsync(async (req, res) => {
  const { status, priority, project, sort } = req.query;

  const projects = await Project.find({
    $or: [
      { owner: req.user._id },
      { 'members.user': req.user._id },
    ],
  }).select('_id');

  const projectIds = projects.map((p) => p._id);

  const filter = { project: { $in: projectIds } };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (project) filter.project = project;

  let query = Task.find(filter)
    .populate('assignee', 'name email avatar')
    .populate('createdBy', 'name email avatar')
    .populate('project', 'name');

  if (sort) {
    query = query.sort(sort.split(',').join(' '));
  } else {
    query = query.sort('-createdAt');
  }

  const tasks = await query;

  res.status(200).json({
    status: 'success',
    results: tasks.length,
    data: { tasks },
  });
});

exports.createTask = catchAsync(async (req, res) => {
  const { title, description, assignee, priority, dueDate, tags, status } = req.body;

  if (!title) {
    throw new ApiError(400, 'Task title is required');
  }

  const task = await Task.create({
    title,
    description,
    project: req.params.projectId,
    assignee: assignee || null,
    createdBy: req.user._id,
    priority: priority || 'medium',
    dueDate: dueDate || null,
    tags: tags || [],
    status: status || 'todo',
  });

  const populated = await Task.findById(task._id)
    .populate('assignee', 'name email avatar')
    .populate('createdBy', 'name email avatar');

  res.status(201).json({
    status: 'success',
    data: { task: populated },
  });
});

exports.getTasks = catchAsync(async (req, res) => {
  const { status, priority, assignee, sort } = req.query;

  const filter = { project: req.params.projectId };
  if (status) filter.status = status;
  if (priority) filter.priority = priority;
  if (assignee) filter.assignee = assignee;

  let query = Task.find(filter)
    .populate('assignee', 'name email avatar')
    .populate('createdBy', 'name email avatar');

  if (sort) {
    const sortBy = sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('-createdAt');
  }

  const tasks = await query;

  res.status(200).json({
    status: 'success',
    results: tasks.length,
    data: { tasks },
  });
});

exports.getTask = catchAsync(async (req, res) => {
  const task = await Task.findOne({
    _id: req.params.taskId,
    project: req.params.projectId,
  })
    .populate('assignee', 'name email avatar')
    .populate('createdBy', 'name email avatar');

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  res.status(200).json({
    status: 'success',
    data: { task },
  });
});

exports.updateTask = catchAsync(async (req, res) => {
  const { title, description, assignee, status, priority, dueDate, tags } = req.body;

  const task = await Task.findOne({
    _id: req.params.taskId,
    project: req.params.projectId,
  });

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  if (title !== undefined) task.title = title;
  if (description !== undefined) task.description = description;
  if (assignee !== undefined) task.assignee = assignee;
  if (status !== undefined) task.status = status;
  if (priority !== undefined) task.priority = priority;
  if (dueDate !== undefined) task.dueDate = dueDate;
  if (tags !== undefined) task.tags = tags;

  await task.save();

  const populated = await Task.findById(task._id)
    .populate('assignee', 'name email avatar')
    .populate('createdBy', 'name email avatar');

  res.status(200).json({
    status: 'success',
    data: { task: populated },
  });
});

exports.deleteTask = catchAsync(async (req, res) => {
  const task = await Task.findOneAndDelete({
    _id: req.params.taskId,
    project: req.params.projectId,
  });

  if (!task) {
    throw new ApiError(404, 'Task not found');
  }

  res.status(200).json({
    status: 'success',
    message: 'Task deleted',
  });
});

exports.getDashboardStats = catchAsync(async (req, res) => {
  const projects = await Project.find({
    $or: [
      { owner: req.user._id },
      { 'members.user': req.user._id },
    ],
  }).select('_id');

  const projectIds = projects.map((p) => p._id);

  const [totalTasks, todoTasks, inProgressTasks, inReviewTasks, doneTasks, overdueTasks, myTasks] =
    await Promise.all([
      Task.countDocuments({ project: { $in: projectIds } }),
      Task.countDocuments({ project: { $in: projectIds }, status: 'todo' }),
      Task.countDocuments({ project: { $in: projectIds }, status: 'in_progress' }),
      Task.countDocuments({ project: { $in: projectIds }, status: 'in_review' }),
      Task.countDocuments({ project: { $in: projectIds }, status: 'done' }),
      Task.countDocuments({
        project: { $in: projectIds },
        dueDate: { $lt: new Date() },
        status: { $ne: 'done' },
      }),
      Task.countDocuments({ assignee: req.user._id, status: { $ne: 'done' } }),
    ]);

  const recentOverdue = await Task.find({
    project: { $in: projectIds },
    dueDate: { $lt: new Date() },
    status: { $ne: 'done' },
  })
    .populate('assignee', 'name email avatar')
    .populate('project', 'name')
    .sort('dueDate')
    .limit(10);

  res.status(200).json({
    status: 'success',
    data: {
      totalTasks,
      myTasks,
      overdue: overdueTasks,
      totalProjects: projects.length,
      statusCounts: {
        todo: todoTasks,
        in_progress: inProgressTasks,
        in_review: inReviewTasks,
        done: doneTasks,
      },
      recentOverdue,
    },
  });
});
