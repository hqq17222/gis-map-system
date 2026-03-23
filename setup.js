const mysql = require('mysql2/promise');
const bcrypt = require('bcrypt');

async function setup() {
  console.log('开始初始化数据库...\n');

  // 首先连接到MySQL（不指定数据库）
  let connection;
  try {
    connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: ''  // XAMPP默认root密码为空
    });
    console.log('✓ 成功连接到MySQL服务器');
  } catch (error) {
    console.error('✗ 连接MySQL失败:', error.message);
    console.error('\n请检查：');
    console.error('1. MySQL服务是否已启动');
    console.error('2. 用户名和密码是否正确（config/database.js）');
    process.exit(1);
  }

  try {
    // 创建数据库
    await connection.query('CREATE DATABASE IF NOT EXISTS gis_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
    console.log('✓ 数据库 gis_app 创建成功');

    // 切换到新数据库
    await connection.query('USE gis_app');

    // 创建用户表
    await connection.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(50) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_username (username)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ 用户表创建成功');

    // 创建GPX文件表
    await connection.query(`
      CREATE TABLE IF NOT EXISTS gpx_files (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        filename VARCHAR(255) NOT NULL,
        original_name VARCHAR(255) NOT NULL,
        file_data LONGTEXT NOT NULL,
        track_data JSON,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_id (user_id)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `);
    console.log('✓ GPX文件表创建成功');

    // 创建测试用户
    const username = 'admin';
    const password = 'admin123';
    const hashedPassword = await bcrypt.hash(password, 10);

    // 检查用户是否已存在
    const [existing] = await connection.query(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );

    if (existing.length > 0) {
      console.log('! 用户 admin 已存在，跳过创建');
    } else {
      await connection.query(
        'INSERT INTO users (username, password) VALUES (?, ?)',
        [username, hashedPassword]
      );
      console.log(`✓ 测试用户创建成功`);
      console.log(`  用户名: ${username}`);
      console.log(`  密码: ${password}`);
    }

    console.log('\n✓ 数据库初始化完成！\n');
    console.log('现在可以运行以下命令启动服务器：');
    console.log('  npm start\n');

  } catch (error) {
    console.error('✗ 初始化失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

setup();
