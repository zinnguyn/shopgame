const { Post, Category, User } = require('../models');
const { Op } = require('sequelize');

const homeController = {
  // Trang chủ
  index: async (req, res) => {
    try {
      // hiển thị các bài viết nổi bật
      const featuredPosts = await Post.findAll({
        where: { 
          status: 'published',
          featured: true 
        },
        include: [
          { model: Category, as: 'category' },
          { model: User, as: 'author', attributes: ['username'] }
        ],
        order: [['createdAt', 'DESC']],
        limit: 6
      });

      // Bài viết mới nhất theo danh mục
      const toolPosts = await Post.findAll({
        where: { status: 'published', type: 'tool' },
        include: [{ model: Category, as: 'category' }],
        order: [['createdAt', 'DESC']],
        limit: 8
      });

      const appPosts = await Post.findAll({
        where: { status: 'published', type: 'app' },
        include: [{ model: Category, as: 'category' }],
        order: [['createdAt', 'DESC']],
        limit: 8
      });

      const gamePosts = await Post.findAll({
        where: { status: 'published', type: 'game' },
        include: [{ model: Category, as: 'category' }],
        order: [['createdAt', 'DESC']],
        limit: 8
      });

      const videoPosts = await Post.findAll({
        where: { status: 'published', type: 'video' },
        include: [{ model: Category, as: 'category' }],
        order: [['createdAt', 'DESC']],
        limit: 8
      });

      // lấy số liệu
      const stats = {
        totalPosts: await Post.count({ where: { status: 'published' } }),
        totalTools: await Post.count({ where: { status: 'published', type: 'tool' } }),
        totalApps: await Post.count({ where: { status: 'published', type: 'app' } }),
        totalGames: await Post.count({ where: { status: 'published', type: 'game' } })
      };

      res.render('home/index', {
        title: 'ShopGame - Tools, Apps, Games & Videos',
        featuredPosts,
        toolPosts,
        appPosts,
        gamePosts,
        videoPosts,
        stats
      });
    } catch (error) {
      console.error('Home page error:', error);
      res.status(500).render('errors/500', { title: 'Lỗi Server' });
    }
  },

  // trang danh mục
  category: async (req, res) => {
    try {
      const { type } = req.params;
      const page = parseInt(req.query.page) || 1;
      const limit = 12;
      const offset = (page - 1) * limit;

      const { count, rows: posts } = await Post.findAndCountAll({
        where: { 
          status: 'published',
          type: type
        },
        include: [
          { model: Category, as: 'category' },
          { model: User, as: 'author', attributes: ['username'] }
        ],
        order: [['createdAt', 'DESC']],
        limit,
        offset
      });

      const totalPages = Math.ceil(count / limit);

      res.render('home/category', {
        title: `${type.charAt(0).toUpperCase() + type.slice(1)}s - ShopGame`,
        posts,
        type,
        currentPage: page,
        totalPages,
        totalPosts: count
      });
    } catch (error) {
      console.error('Lỗi trang danh mục:', error);
      res.status(500).render('errors/500', { title: 'lỗi Server' });
    }
  },

  // Chi tiết bài viết
  post: async (req, res) => {
    try {
      const { slug } = req.params;
      
      const post = await Post.findOne({
        where: { slug, status: 'published' },
        include: [
          { model: Category, as: 'category' },
          { model: User, as: 'author', attributes: ['username'] }
        ]
      });

      if (!post) {
        return res.status(404).render('errors/404', { title: 'Không tìm thấy bài viết' });
      }

      // bộ đếm views
      await post.increment('views');

      // Các bài viết liên quan
      const relatedPosts = await Post.findAll({
        where: { 
          status: 'published',
          type: post.type,
          id: { [Op.ne]: post.id }
        },
        include: [{ model: Category, as: 'category' }],
        order: [['createdAt', 'DESC']],
        limit: 6
      });

      res.render('home/post', {
        title: `${post.title} - ShopGame`,
        post,
        relatedPosts
      });
    } catch (error) {
      console.error('Lỗi bài viết:', error);
      res.status(500).render('errors/500', { title: 'Lỗi Server' });
    }
  },

  // Xử lý tải file
  download: async (req, res) => {
    try {
      const { id } = req.params;
      
      const post = await Post.findByPk(id);
      if (!post || !post.download_url) {
        return res.status(404).json({ error: 'Download not found' });
      }

      // bộ đếm lượt tải xuống
      await post.increment('downloads');

      res.redirect(post.download_url);
    } catch (error) {
      console.error('Không thể tải:', error);
      res.status(500).json({ error: 'Server error' });
    }
  },

  // Search
  search: async (req, res) => {
    try {
      const { q, type } = req.query;
      const page = parseInt(req.query.page) || 1;
      const limit = 12;
      const offset = (page - 1) * limit;

      let whereClause = { status: 'published' };

      if (q) {
        whereClause[Op.or] = [
          { title: { [Op.like]: `%${q}%` } },
          { content: { [Op.like]: `%${q}%` } },
          { tags: { [Op.like]: `%${q}%` } }
        ];
      }

      if (type && type !== 'all') {
        whereClause.type = type;
      }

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

      const totalPages = Math.ceil(count / limit);

      res.render('home/search', {
        title: `Kết quả tìm kiếm - ShopGame`,
        posts,
        query: q,
        type: type || 'all',
        currentPage: page,
        totalPages,
        totalPosts: count
      });
    } catch (error) {
      console.error('Search error:', error);
      res.status(500).render('errors/500', { title: 'Lỗi Server' });
    }
  }
};

module.exports = homeController;