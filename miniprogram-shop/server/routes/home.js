const express = require('express');
const router = express.Router();
const db = require('../models/db');

// 获取首页数据
router.get('/data', async (req, res) => {
  try {
    // 获取轮播图
    const banners = await db.query(
      'SELECT * FROM banners WHERE status = 1 ORDER BY sort ASC LIMIT 5'
    );
    
    // 获取分类
    const categories = await db.query(
      'SELECT * FROM categories WHERE status = 1 ORDER BY sort ASC LIMIT 10'
    );
    
    // 获取商品列表
    const products = await db.query(
      'SELECT id, name, price, sales, JSON_EXTRACT(images, "$[0]") as image FROM products WHERE status = 1 ORDER BY sort ASC, created_at DESC LIMIT 20'
    );
    
    res.json({
      code: 200,
      data: {
        banners,
        categories,
        products
      }
    });
    
  } catch (error) {
    console.error('获取首页数据错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器错误'
    });
  }
});

module.exports = router;
