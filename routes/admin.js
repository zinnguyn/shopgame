const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const adminController = require('../controllers/adminController');
const postController = require('../controllers/postController');
const authMiddleware = require('../middleware/auth');

// middleware cho tonàn bộ user quản trị
router.use(authMiddleware.requireAuth);

// Dashboard routes
router.get('/', adminController.dashboard);

// Posts routes
router.get('/posts', adminController.listPosts);
router.get('/posts/add', postController.showAddForm);
router.post('/posts/add', postController.upload.single('featured_image'), [
  body('title').notEmpty().withMessage('Title is required'),
  body('content').notEmpty().withMessage('Content is required'),
  body('type').isIn(['tool', 'app', 'game', 'video', 'article']).withMessage('Invalid post type'),
  body('category_id').notEmpty().withMessage('Category is required')
], postController.createPost);

router.get('/posts/edit/:id', authMiddleware.requireOwnerOrAdmin, postController.showEditForm);
router.post('/posts/edit/:id', authMiddleware.requireOwnerOrAdmin, postController.upload.single('featured_image'), postController.updatePost);
router.post('/posts/delete/:id', authMiddleware.requireOwnerOrAdmin, postController.deletePost);
router.post('/posts/toggle/:id', postController.toggleStatus);
router.post('/posts/bulk', authMiddleware.requireAdmin, postController.bulkAction);

// Categories routes quyền admin truy cập
router.get('/categories', authMiddleware.requireAdmin, adminController.listCategories);

router.get('/categories/add', authMiddleware.requireAdmin, (req, res) => {
  res.render('admin/categories/form', { title: 'Thêm danh mục mới - ShopGame', errors: [], oldInput: {} });
});

router.post('/categories/add', authMiddleware.requireAdmin, [
  body('name').notEmpty().withMessage('Category name is required')
], adminController.addCategory);

// Users routes quyền admin truy cập
router.get('/users', authMiddleware.requireAdmin, adminController.listUsers);

module.exports = router;