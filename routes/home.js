const express = require('express');
const router = express.Router();
const homeController = require('../controllers/homeController');

// Home routes
router.get('/', homeController.index);
router.get('/category/:type', homeController.category);
router.get('/post/:slug', homeController.post);
router.get('/download/:id', homeController.download);
router.get('/search', homeController.search);

// pages tĩnh
router.get('/about', (req, res) => {
    res.render('home/about', {
        title: 'Về ShopGame - Cộng đồng chia sẻ công cụ lập trình'
    });
});

router.get('/contact', (req, res) => {
    res.render('home/contact', {
        title: 'Liên hệ - ShopGame'
    });
});

// Xử lý form contact
router.post('/contact', (req, res) => {
    // Xử lý form contact
    req.flash('success_msg', 'Cảm ơn bạn đã liên hệ! Chúng tôi sẽ phản hồi sớm nhất có thể.');
    res.redirect('/contact');
});

module.exports = router;