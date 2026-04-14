const express = require('express');
const router  = express.Router();
const {
  getAllUsers,
  updateUser,
  deleteUser,
  addUser,
  getUserById,
} = require('../controllers/userController');

router.get('/users', getAllUsers);
router.put('/users/:id_user', updateUser);
router.delete('/users/:id_user', deleteUser);
router.post('/users', addUser);
router.get('/users/:id_user', getUserById);

module.exports = router;
