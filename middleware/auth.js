// Middleware Xác thực và Phân quyền
const authMiddleware = {
  // Kiểm tra xem người dùng đã đăng nhập chưa
  requireAuth: (req, res, next) => {
    if (!req.session.user) {
      req.flash('error_msg', 'Vui lòng đăng nhập để tiếp tục');
      return res.redirect('/auth/login');
    }
    next();
  },

  // Kiểm tra xem người dùng có phải admin không
  requireAdmin: (req, res, next) => {
    if (!req.session.user) {
      req.flash('error_msg', 'Vui lòng đăng nhập để tiếp tục');
      return res.redirect('/auth/login');
    }
    
    if (req.session.user.role !== 'admin') {
      req.flash('error_msg', 'Bạn không có quyền truy cập vào khu vực này');
      return res.redirect('/');
    }
    next();
  },

  // Kiểm tra xem người dùng là khách
  requireGuest: (req, res, next) => {
    if (req.session.user) {
      return res.redirect('/admin');
    }
    next();
  },

  // Kiểm tra xem người dùng là chủ sở hữu hoặc admin
  requireOwnerOrAdmin: (req, res, next) => {
    if (!req.session.user) {
      req.flash('error_msg', 'Vui lòng đăng nhập để tiếp tục');
      return res.redirect('/auth/login');
    }

    // Admin có quyền truy cập mọi thứ
    if (req.session.user.role === 'admin') {
      return next();
    }

    // Với bài viết, kiểm tra xem người dùng có phải tác giả không
    if (req.params.id && req.session.user.id) {
      // kiểm tra cụ thể được thực hiện trong controller
      req.isOwnerCheck = true;
    }

    next();
  },

  // Đặt thông tin người dùng hiện tại vào biến locals để view có thể dùng
  setCurrentUser: (req, res, next) => {
    res.locals.currentUser = req.session.user || null;
    next();
  }
};

module.exports = authMiddleware;