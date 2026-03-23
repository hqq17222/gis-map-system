const express = require('express');
const bcrypt = require('bcrypt');
const router = express.Router();
const db = require('../config/database');

// 登录接口
router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res.status(400).json({
      success: false,
      message: '用户名和密码不能为空'
    });
  }

  try {
    const [rows] = await db.query(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }

    const user = rows[0];
    const isValid = await bcrypt.compare(password, user.password);

    if (!isValid) {
      return res.status(401).json({
        success: false,
        message: '用户名或密码错误'
      });
    }

    req.session.userId = user.id;
    req.session.username = user.username;

    res.json({
      success: true,
      message: '登录成功',
      username: user.username
    });
  } catch (error) {
    console.error('登录错误:', error);
    res.status(500).json({
      success: false,
      message: '服务器错误'
    });
  }
});

// 登出接口
router.post('/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true, message: '登出成功' });
});

// 检查登录状态
router.get('/check', (req, res) => {
  if (req.session.userId) {
    res.json({
      success: true,
      isLoggedIn: true,
      username: req.session.username
    });
  } else {
    res.json({ success: true, isLoggedIn: false });
  }
});

module.exports = router;
