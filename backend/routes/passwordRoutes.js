const express = require('express');
const router = express.Router();
const passwordController = require('../controllers/passwordController');

router.post('/send_forget_password', passwordController.sendForgetPassword);
router.post('/reset_password', passwordController.resetPassword);

module.exports = router;
