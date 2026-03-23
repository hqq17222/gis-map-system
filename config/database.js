const mysql = require('mysql2');

// 数据库连接配置
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '',  // XAMPP默认root密码为空
  database: 'gis_app'
};

// 创建连接池
const pool = mysql.createPool(dbConfig);

// 使用Promise包装
const promisePool = pool.promise();

module.exports = promisePool;
