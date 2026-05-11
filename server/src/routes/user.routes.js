const router = require('express').Router();
const User = require('../models/User');
const { authenticate } = require('../middleware/auth');
const catchAsync = require('../utils/catchAsync');

router.use(authenticate);

router.get('/', catchAsync(async (req, res) => {
  const users = await User.find().select('name email avatar role');
  res.status(200).json({
    status: 'success',
    data: { users },
  });
}));

module.exports = router;
