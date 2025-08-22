const { sequelize } = require('../config/database');
const User = require('./User');
const Category = require('./Category');
const Post = require('./Post');

// Xác định liên kết
User.hasMany(Post, { foreignKey: 'user_id', as: 'posts' });
Post.belongsTo(User, { foreignKey: 'user_id', as: 'author' });

Category.hasMany(Post, { foreignKey: 'category_id', as: 'posts' });
Post.belongsTo(Category, { foreignKey: 'category_id', as: 'category' });

module.exports = {
  sequelize,
  User,
  Category,
  Post
};