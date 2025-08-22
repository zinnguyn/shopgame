require('dotenv').config();
const { Sequelize } = require('sequelize');
// const util = require('util');

// const customLogger = (msg, queryObject) => {
//   // msg là câu SQL có dấu ?
//   // queryObject chứa bind parameters (giá trị thật)
//   if (queryObject && queryObject.bind) {
//     // In câu SQL kèm giá trị thay ?
//     const fullQuery = msg.replace(/\?/g, () => {
//       return util.inspect(queryObject.bind.shift());
//     });
//     console.log('SQL with values:', fullQuery);
//   } else {
//     console.log(msg);
//   }
// };

const sequelize = new Sequelize({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  username: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  dialect: 'mysql',
  // logging: customLogger,
  // benchmark: true, // để thêm thời gian query (tùy chọn)
  logging: false, // tắt việc log các câu SQL ra console mỗi khi ORM thực hiện truy vấn
  // logging: console.log,  // Bật logging SQL query
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  dialectOptions: {
    charset: 'utf8mb4',
    supportBigNumbers: true,
    bigNumberStrings: true
  },
  define: {
    charset: 'utf8mb4',
    collate: 'utf8mb4_unicode_ci'
  }
});

// Test connection
async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log('✅ Kết nối cơ sở dữ liệu thành công.');
  } catch (error) {
    console.error('❌ Không thể kết nối cơ sở dữ liệu:', error);
  }
}



module.exports = { sequelize, testConnection };