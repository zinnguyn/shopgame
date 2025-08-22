const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { User } = require('../models');

const authController = {
    // trang đăng nhập
  showLogin: (req, res) => {
    if (req.session.user) {
      return res.redirect('/admin');
    }
    res.render('auth/login', {
      title: 'Login - ShopGame'
    });
  },

  // xử lý login
  processLogin: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        req.flash('error_msg', errors.array()[0].msg);
        return res.redirect('/auth/login');
      }

      const { email, password } = req.body;

      // tìm user
      const user = await User.findOne({ where: { email } });
      if (!user) {
        req.flash('error_msg', 'email hoặc password không đúng');
        return res.redirect('/auth/login');
      }

      // Check password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        req.flash('error_msg', 'email hoặc password không đúng');
        return res.redirect('/auth/login');
      }

      // kiểm tra hoạt động người dùng
      if (user.status !== 'active') {
        req.flash('error_msg', 'Tài khoản không hoạt động');
        return res.redirect('/auth/login');
      }

      // tạo session
      req.session.user = {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role
      };

      req.flash('success_msg', 'Chào mừng trở lại!');
      res.redirect('/admin');
    } catch (error) {
      console.error('Login error:', error);
      req.flash('error_msg', 'Lỗi máy chủ');
      res.redirect('/auth/login');
    }
  },

  // Trang đăng ký
  showRegister: (req, res) => {
    if (req.session.user) {
      return res.redirect('/admin');
    }
    res.render('auth/register', {
      title: 'Đăng ký - ShopGame'
    });
  },

  // Quy trình đăng ký
  processRegister: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        req.flash('error_msg', errors.array()[0].msg);
        return res.redirect('/auth/register');
      }

      const { username, email, password } = req.body;

      // kiểm tra nếu đã tồn tại người dùng
      const existingUser = await User.findOne({
        where: {
          [require('sequelize').Op.or]: [{ email }, { username }]
        }
      });

      if (existingUser) {
        req.flash('error_msg', 'Email hoặc tên đã tồn tại');
        return res.redirect('/auth/register');
      }

      // Hash password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password, salt);

      // tạo mới user
      await User.create({
        username,
        email,
        password: hashedPassword,
        role: 'user'
      });

      req.flash('success_msg', 'Đăng ký thành công! Vui lòng đăng nhập');
      res.redirect('/auth/login');
    } catch (error) {
      console.error('Không thể đăng ký:', error);
      req.flash('error_msg', 'Lỗi máy chủ');
      res.redirect('/auth/register');
    }
  },

  // đăng xuất
  logout: (req, res) => {
    req.session.destroy((err) => {
      if (err) {
        console.error('Lỗi đăng xuất:', err);
      }
      res.redirect('/');
    });
  }
};

module.exports = authController;