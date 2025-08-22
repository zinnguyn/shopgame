const multer = require('multer');
const path = require('path');
const slugify = require('slugify');
const { body, validationResult } = require('express-validator');
const { User, Category, Post } = require('../models');

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 50 * 1024 * 1024 // 50MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|webp|mp4|avi|mkv|zip|rar|exe|apk/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('File không hợp lệ'));
    }
  }
});

const postController = {
  // hiển thị form đăng bài
  showAddForm: async (req, res) => {
    try {
      const categories = await Category.findAll({ where: { status: 'active' } });
      res.render('admin/posts/form', {
        title: 'Thêm bài viết - ShopGame',
        post: null,
        categories,
        isEdit: false
      });
    } catch (error) {
      console.error('Không thể mở form:', error);
      req.flash('error_msg', 'Không thể tải form');
      res.redirect('/admin/posts');
    }
  },

  // Create new post
  createPost: async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        req.flash('error_msg', errors.array()[0].msg);
        return res.redirect('/admin/posts/add');
      }

      const {
        title, content, excerpt, type, category_id, download_url,
        file_size, version, tags, status, featured
      } = req.body;

      const slug = slugify(title, { lower: true, strict: true });
      
      // Check if slug exists
      const existingPost = await Post.findOne({ where: { slug } });
      if (existingPost) {
        req.flash('error_msg', 'Tiêu đề đã tồn tại');
        return res.redirect('/admin/posts/add');
      }

      const postData = {
        title,
        slug,
        content,
        excerpt,
        type,
        category_id: parseInt(category_id),
        download_url,
        file_size,
        version,
        tags,
        status: status || 'draft',
        featured: featured === 'on',
        user_id: req.session.user.id
      };

      if (req.file) {
        postData.featured_image = req.file.filename;
      }

      await Post.create(postData);

      req.flash('success_msg', 'Tạo bài viết thành công');
      res.redirect('/admin/posts');
    } catch (error) {
      console.error('Không thể tạo mới:', error);
      req.flash('error_msg', 'Không thể tạo mới');
      res.redirect('/admin/posts/add');
    }
  },

  // hiển thị trang edit
  showEditForm: async (req, res) => {
    try {
      const { id } = req.params;
      const post = await Post.findByPk(id);
      
      if (!post) {
        req.flash('error_msg', 'Không thấy bài viết');
        return res.redirect('/admin/posts');
      }

      const categories = await Category.findAll({ where: { status: 'active' } });
      
      res.render('admin/posts/form', {
        title: 'Edit Post - ShopGame',
        post,
        categories,
        isEdit: true
      });
    } catch (error) {
      console.error('Lỗi mở form sửa:', error);
      req.flash('error_msg', 'Lỗi tải bài viết');
      res.redirect('/admin/posts');
    }
  },

  // Cập nhật bài viết
  updatePost: async (req, res) => {
    try {
      const { id } = req.params;
      const post = await Post.findByPk(id);
      
      if (!post) {
        req.flash('error_msg', 'Không tìm thấy bài viết');
        return res.redirect('/admin/posts');
      }

      const {
        title, content, excerpt, type, category_id, download_url,
        file_size, version, tags, status, featured
      } = req.body;

      const updateData = {
        title,
        content,
        excerpt,
        type,
        category_id: parseInt(category_id),
        download_url,
        file_size,
        version,
        tags,
        status: status || 'draft',
        featured: featured === 'on'
      };

      // Cập nhật slug nếu title thay đổi
      if (title !== post.title) {
        updateData.slug = slugify(title, { lower: true, strict: true });
      }

      if (req.file) {
        updateData.featured_image = req.file.filename;
      }

      await post.update(updateData);

      req.flash('success_msg', 'Bài viết cập nhật thành công');
      res.redirect('/admin/posts');
    } catch (error) {
      console.error('Update post error:', error);
      req.flash('error_msg', 'Lỗi cập nhật bài viết');
      res.redirect(`/admin/posts/edit/${req.params.id}`);
    }
  },

  // Xoá bài viết
  deletePost: async (req, res) => {
    try {
      const { id } = req.params;
      const post = await Post.findByPk(id);
      
      if (!post) {
        req.flash('error_msg', 'Không tìm thấy bài viết');
        return res.redirect('/admin/posts');
      }

      await post.destroy();
      req.flash('success_msg', 'Bài viết xoá thành công');
      res.redirect('/admin/posts');
    } catch (error) {
      console.error('Lỗi xoá bài viết:', error);
      req.flash('error_msg', 'Lỗi xoá bài viết');
      res.redirect('/admin/posts');
    }
  },

  // chuyển đổi trạng thái bài viết
  toggleStatus: async (req, res) => {
    try {
      const { id } = req.params;
      const post = await Post.findByPk(id);
      
      if (!post) {
        return res.status(404).json({ error: 'Không tìm thấy bài viết' });
      }

      const newStatus = post.status === 'published' ? 'draft' : 'published';
      await post.update({ status: newStatus });

      res.json({ 
        success: true, 
        status: newStatus,
        message: `Bài viết đã ${newStatus} thành công`
      });
    } catch (error) {
      console.error('Lỗi trạng thái:', error);
      res.status(500).json({ error: 'Lỗi Server' });
    }
  },

  // Các thao tác chọn nhiều
  bulkAction: async (req, res) => {
    try {
      const { action, post_ids } = req.body;
      
      if (!post_ids || post_ids.length === 0) {
        req.flash('error_msg', 'Không bài viết nào được chọn');
        return res.redirect('/admin/posts');
      }

      switch (action) {
        case 'delete':
          await Post.destroy({ where: { id: post_ids } });
          req.flash('success_msg', `${post_ids.length} bài viết đã được xoá`);
          break;
        case 'publish':
          await Post.update({ status: 'published' }, { where: { id: post_ids } });
          req.flash('success_msg', `${post_ids.length} bài viết đã được đăng`);
          break;
        case 'draft':
          await Post.update({ status: 'draft' }, { where: { id: post_ids } });
          req.flash('success_msg', `${post_ids.length} chuyển sang bản nháp thành công`);
          break;
        default:
          req.flash('error_msg', 'Thao tác không hợp lệ');
      }

      res.redirect('/admin/posts');
    } catch (error) {
      console.error('Lỗi thao tác:', error);
      req.flash('error_msg', 'Lỗi thao tác hành động');
      res.redirect('/admin/posts');
    }
  }
};

addCategory: async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(422).render('admin/categories/form', {
      title: 'Thêm danh mục mới - ShopGame',
      errors: errors.array(),
      oldInput: req.body
    });
  }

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
}

// Export ra để xử lý trên middleware => các file sẽ truyền đến folder upload
postController.upload = upload;

module.exports = postController;