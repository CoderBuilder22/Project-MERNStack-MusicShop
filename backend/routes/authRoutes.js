const express = require("express");
const router = express.Router();
const { loginUser, registerUser , logoutUser , getUsers, getCurrentUser,passwordReset,updatePassword} = require('../controllers/authController');

router.post('/login', loginUser);
router.post('/register', registerUser);
router.post('/logout',logoutUser);
router.get('/users', getUsers);
router.post('/current-user', getCurrentUser);
router.post('/password-reset', passwordReset);
router.post('/update-password', updatePassword); 
module.exports = router;

