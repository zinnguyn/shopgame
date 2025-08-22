const { User, Category, Post } = require('../models');

const adminController = {
/**
 * hiển thị trang admin dashboard
 */
  dashboard: async (req, res) => {
    try {
      const stats = {
        totalPosts: await Post.count(),
        publishedPosts: await Post.count({ where: { status: 'published' } }),
        totalUsers: await User.count(),
        totalCategories: await Category.count(),
        totalViews: await Post.sum('views') || 0,
        totalDownloads: await Post.sum('downloads') || 0
      };

      // các bài viết gần đây
      const recentPosts = await Post.findAll({
        include: [
          { model: Category, as: 'category' },
          { model: User, as: 'author', attributes: ['username'] }
        ],
        order: [['createdAt', 'DESC']],
        limit: 5
      });

      res.render('admin/dashboard', {
        title: 'Admin Dashboard - ShopGame',
        stats,
        recentPosts
      });
    } catch (error) {
      console.error('Lỗi bảng điều khiển:', error);
      req.flash('error_msg', 'Lỗi tải bảng điều khiển');
      res.redirect('/');
    }
  },

  // quản lý bài viết 
  listPosts: async (req, res) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = 10;
      const offset = (page - 1) * limit;
      const { type, status } = req.query;

      let whereClause = {};
      if (type) whereClause.type = type;
      if (status) whereClause.status = status;
      // Lấy danh sách bài viết với getPagination

      const { count, rows: posts } = await Post.findAndCountAll({
        where: whereClause,
        include: [
          { model: Category, as: 'category' },
          { model: User, as: 'author', attributes: ['username'] }
        ],
        order: [['createdAt', 'DESC']],
        limit,
        offset
      });
            // Tính tổng số bài viết để phân trang

      const totalPages = Math.ceil(count / limit);

      res.render('admin/posts/index', {
        title: 'Quản lý bài viết - ShopGame',
        posts,
        currentPage: page,
        totalPages,
        filters: { type, status }
      });
    } catch (error) {
      console.error('Lỗi danh sách bài viết:', error);
      req.flash('error_msg', 'Lỗi tải bài viết');
      res.redirect('/admin');
    }
  },

  // quản lý danh mục
  listCategories: async (req, res) => {
    try {
      const categories = await Category.findAll({
        order: [['createdAt', 'DESC']]
      });

      res.render('admin/categories/index', {
        title: 'Quản lý danh mục - ShopGame',
        categories
      });
    } catch (error) {
      console.error('Lỗi danh mục:', error);
      req.flash('error_msg', 'Lỗi tải danh mục');
      res.redirect('/admin');
    }
  },

  // Thêm danh mục
  addCategory: async (req, res) => {
    try {
      const { name, description, color } = req.body;
      const slugify = require('slugify');
      const slug = slugify(name, { lower: true, strict: true });

      await Category.create({
        name,
        slug,
        description,
        color: color || '#6366f1'
      });

      req.flash('success_msg', 'Tạo danh mục thành công');
      res.redirect('/admin/categories');
    } catch (error) {
      console.error('Create category error:', error);
      req.flash('error_msg', 'Lỗi tải danh mục');
      res.redirect('/admin/categories');
    }
  },

  // quản lý users (quyền admin)
  listUsers: async (req, res) => {
    try {
      const users = await User.findAll({
        attributes: ['id', 'username', 'email', 'role', 'status', 'createdAt'],
        order: [['createdAt', 'DESC']]
      });

      res.render('admin/users/index', {
        title: 'Quản lý người dùng - ShopGame',
        users
      });
    } catch (error) {
      console.error('không có người dùng:', error);
      req.flash('error_msg', 'Lỗi tải người dùng');
      res.redirect('/admin');
    }
  }
};

module.exports = adminController;