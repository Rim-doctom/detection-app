const express = require('express');
const router  = express.Router();
const { signup, login, confirmAccount } = require('../controllers/authController');

router.post('/signup', signup);
router.post('/login',  login);
router.get('/confirm_account', confirmAccount);

module.exports = router;
