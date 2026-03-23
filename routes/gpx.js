const express = require('express');
const multer = require('multer');
const gpxParser = require('gpxparser');
const router = express.Router();
const db = require('../config/database');
const fs = require('fs');

// 配置multer用于文件上传
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = 'uploads/gpx';
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueName + '.gpx');
  }
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    if (file.mimetype === 'application/gpx+xml' ||
        file.originalname.endsWith('.gpx')) {
      cb(null, true);
    } else {
      cb(new Error('只支持GPX文件格式'));
    }
  },
  limits: { fileSize: 10 * 1024 * 1024 } // 10MB限制
});

// 上传GPX文件
router.post('/upload', upload.single('gpxFile'), async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({
      success: false,
      message: '请先登录'
    });
  }

  if (!req.file) {
    return res.status(400).json({
      success: false,
      message: '请选择GPX文件'
    });
  }

  try {
    // 读取并解析GPX文件
    const gpxData = fs.readFileSync(req.file.path, 'utf8');
    const gpx = new gpxParser();
    gpx.parse(gpxData);

    // 提取轨迹数据
    const trackData = {
      tracks: gpx.tracks.map(track => ({
        name: track.name,
        points: track.points.map(pt => ({
          lat: pt.lat,
          lon: pt.lon,
          ele: pt.ele,
          time: pt.time
        }))
      })),
      waypoints: gpx.waypoints.map(wp => ({
        name: wp.name,
        lat: wp.lat,
        lon: wp.lon,
        ele: wp.ele
      }))
    };

    // 保存到数据库
    await db.query(
      `INSERT INTO gpx_files (user_id, filename, original_name, file_data, track_data)
       VALUES (?, ?, ?, ?, ?)`,
      [
        req.session.userId,
        req.file.filename,
        req.file.originalname,
        gpxData,
        JSON.stringify(trackData)
      ]
    );

    res.json({
      success: true,
      message: 'GPX文件上传成功',
      data: trackData
    });
  } catch (error) {
    console.error('GPX上传错误:', error);
    res.status(500).json({
      success: false,
      message: '上传失败: ' + error.message
    });
  }
});

// 获取用户的GPX文件列表
router.get('/list', async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({
      success: false,
      message: '请先登录'
    });
  }

  try {
    const [rows] = await db.query(
      `SELECT id, original_name, created_at, track_data
       FROM gpx_files
       WHERE user_id = ?
       ORDER BY created_at DESC`,
      [req.session.userId]
    );

    res.json({
      success: true,
      data: rows
    });
  } catch (error) {
    console.error('获取GPX列表错误:', error);
    res.status(500).json({
      success: false,
      message: '获取列表失败'
    });
  }
});

// 删除GPX文件
router.delete('/:id', async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({
      success: false,
      message: '请先登录'
    });
  }

  try {
    const [result] = await db.query(
      'DELETE FROM gpx_files WHERE id = ? AND user_id = ?',
      [req.params.id, req.session.userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: '文件不存在'
      });
    }

    res.json({
      success: true,
      message: '删除成功'
    });
  } catch (error) {
    console.error('删除GPX错误:', error);
    res.status(500).json({
      success: false,
      message: '删除失败'
    });
  }
});

module.exports = router;
