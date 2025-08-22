const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

// Login routes 
router.get('/login', authMiddleware.requireGuest, authController.showLogin);
router.post('/login', authMiddleware.requireGuest, [
  body('email').isEmail().withMessage('Vui lòng nhập email hợp lệ'),
  body('password').notEmpty().withMessage('Mật khẩu là bắt buộc')
], authController.processLogin);

// đăng ký routes
router.get('/register', authMiddleware.requireGuest, authController.showRegister);
router.post('/register', authMiddleware.requireGuest, [
  body('username').isLength({ min: 3 }).withMessage('Tên đăng nhập phải có ít nhất 3 ký tự'),
  body('email').isEmail().withMessage('Vui lòng nhập email hợp lệ'),
  body('password').isLength({ min: 6 }).withMessage('Mật khẩu phải có ít nhất 6 ký tự'),
  body('confirmPassword').custom((value, { req }) => {
    if (value !== req.body.password) {
      throw new Error('Mật khẩu xác nhận không khớp');
    }
    return true;
  })
], authController.processRegister);

// logout
router.get('/logout', authMiddleware.requireAuth, authController.logout);

module.exports = router;