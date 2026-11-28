const express = require('express');
const router = express.Router();
const {
  createUser,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser
} = require('../controllers/userController');

const { protect, authorize } = require('../middleware/authMiddleware');

router.route('/')
  .post(protect, authorize('admin'), createUser)
  .get(protect, authorize('admin'), getAllUsers);

router.route('/:id')
  .get(getUserById)
  .put(protect, updateUser)
  .patch(protect, updateUser)
  .delete(protect, authorize('admin'), deleteUser);

module.exports = router;
