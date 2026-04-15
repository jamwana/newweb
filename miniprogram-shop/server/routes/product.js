const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { authMiddleware } = require('../middleware/auth');

// 获取商品列表
router.get('/list', async (req, res) => {
  try {
    const { categoryId, keyword, page = 1, limit = 20, sort = 'default' } = req.query;
    const offset = (page - 1) * limit;
    
    let whereClause = 'WHERE p.status = 1';
    let params = [];
    
    if (categoryId) {
      whereClause += ' AND p.category_id = ?';
      params.push(categoryId);
    }
    
    if (keyword) {
      whereClause += ' AND p.name LIKE ?';
      params.push(`%${keyword}%`);
    }
    
    let orderBy = 'ORDER BY p.sort ASC, p.created_at DESC';
    if (sort === 'sales') {
      orderBy = 'ORDER BY p.sales DESC';
    } else if (sort === 'price_asc') {
      orderBy = 'ORDER BY p.price ASC';
    } else if (sort === 'price_desc') {
      orderBy = 'ORDER BY p.price DESC';
    }
    
    const products = await db.query(
      `SELECT p.*, c.name as category_name, JSON_EXTRACT(p.images, "$[0]") as image 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       ${whereClause} 
       ${orderBy} 
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), parseInt(offset)]
    );
    
    const totalResult = await db.query(
      `SELECT COUNT(*) as count FROM products p ${whereClause}`,
      params
    );
    
    res.json({
      code: 200,
      data: {
        list: products,
        total: totalResult[0].count,
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
    
  } catch (error) {
    console.error('获取商品列表错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器错误'
    });
  }
});

// 获取商品详情
router.get('/detail/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const products = await db.query(
      'SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ?',
      [id]
    );
    
    if (products.length === 0) {
      return res.status(404).json({
        code: 404,
        message: '商品不存在'
      });
    }
    
    const product = products[0];
    
    // 解析图片 JSON
    if (product.images) {
      try {
        product.images = JSON.parse(product.images);
      } catch (e) {
        product.images = [];
      }
    }
    
    res.json({
      code: 200,
      data: product
    });
    
  } catch (error) {
    console.error('获取商品详情错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器错误'
    });
  }
});

module.exports = router;
