require('dotenv').config();
const express = require('express');
const path = require('path');
const bodyParser = require('body-parser');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const flash = require('connect-flash');
const compression = require('compression');
const cors = require('cors');
const expressLayouts = require('express-ejs-layouts');

// Import database and models
const { sequelize, testConnection } = require('./config/database');
const { User, Category, Post } = require('./models');

// Import routes and middleware
const homeRoutes = require('./routes/home');
const adminRoutes = require('./routes/admin');
const authRoutes = require('./routes/auth');
const authMiddleware = require('./middleware/auth');

const app = express();
const PORT = process.env.PORT || 5555;

// Session store configuration
const sessionStore = new MySQLStore({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME
});

// Security middleware

app.use(compression());
app.use(cors());

// Body parser middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// File tĩnh
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Session middleware
app.use(session({
  key: 'gexcode_session',
  secret: process.env.SESSION_SECRET,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 1000 * 60 * 60 * 24 // 24 hours
  }
}));

// thông báo
app.use(flash());

// View engine setup
app.use(expressLayouts);
app.set('layout', 'layouts/main');
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// middleware cho thông báo and trạng thái người dùng
app.use((req, res, next) => {
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.error = req.flash('error');
  res.locals.user = req.session.user || null;
  next();
});

//  middleware cho người dùng
app.use(authMiddleware.setCurrentUser);

// Routes
app.use('/', homeRoutes);
app.use('/auth', authRoutes);
app.use('/admin', adminRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).render('errors/404', {
    title: 'Page Not Found - ShopGame'
  });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Lỗi phát sinh:',err.stack);
  try {
  res.status(500).render('errors/500', {
    title: 'Server Error - ShopGame',
    error: process.env.NODE_ENV === 'development' ? err : {}
  });
  } catch (e) {
    console.error('Lỗi khi render trang 500:', e.message);
    res.status(500).send('Lỗi máy chủ nghiêm trọng');
  }
});

// đồng bộ cơ sở dữ liệu và start server
async function startServer() {
  try {
    // Test kết nối database 
    await testConnection();
    
    // kết nối cơ sở dữ liệu theo đúng thứ tự
    await sequelize.sync({ 
      force: false, 
      // logging: console.log 
    }); // xóa và tạo lại các bảng
    console.log(' Kết nối cơ sở dữ liệu thành công');
    
    // Create default admin user
    const bcrypt = require('bcryptjs');
    const adminExists = await User.findOne({ where: { role: 'admin' } });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await User.create({
        username: 'admin',
        email: 'admin@gexcode.club',
        password: hashedPassword,
        role: 'admin'
      });
      console.log('Admin: admin@gexcode.club / admin123');
    }
    
    // Tạo danh mục mặc định
    const categoryExists = await Category.findOne();
    if (!categoryExists) {
      await Category.bulkCreate([
        { name: 'Development Tools', slug: 'development-tools', description: 'Programming and development utilities', color: '#3b82f6' },
        { name: 'Mobile Apps', slug: 'mobile-apps', description: 'Android and iOS applications', color: '#10b981' },
        { name: 'PC Games', slug: 'pc-games', description: 'Computer games and entertainment', color: '#ef4444' },
        { name: 'Video Tutorials', slug: 'video-tutorials', description: 'Educational and tutorial videos', color: '#8b5cf6' }
      ]);
      console.log('Đã tạo danh mục');
    }
    
    // Start server
    app.listen(PORT, '0.0.0.0', () => {
      console.log(` Server running on http://localhost:${PORT}`);
      console.log(` Environment: ${process.env.NODE_ENV}`);
    });
  } catch (error) {
    console.error('Không thể khởi động Server:', error);
    process.exit(1);
  }
}


startServer();