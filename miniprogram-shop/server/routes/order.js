const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { authMiddleware } = require('../middleware/auth');

// 生成订单号
function generateOrderNo() {
  const date = new Date();
  const timestamp = date.toISOString().replace(/[-:TZ]/g, '').substring(0, 14);
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return timestamp + random;
}

// 创建订单
router.post('/create', authMiddleware, async (req, res) => {
  const conn = await db.getConnection();
  
  try {
    await conn.beginTransaction();
    
    const { items, address, remark, pointsUsed = 0, paymentMethod = 1 } = req.body;
    
    if (!items || items.length === 0) {
      return res.status(400).json({
        code: 400,
        message: '请选择商品'
      });
    }
    
    // 计算订单总额
    let totalAmount = 0;
    for (const item of items) {
      const product = await conn.execute('SELECT * FROM products WHERE id = ?', [item.productId]);
      if (product[0].length === 0) {
        throw new Error(`商品 ${item.productId} 不存在`);
      }
      
      const p = product[0][0];
      if (p.stock < item.count) {
        throw new Error(`商品 ${p.name} 库存不足`);
      }
      
      totalAmount += p.price * item.count;
    }
    
    // 获取用户信息
    const users = await conn.execute('SELECT * FROM users WHERE id = ?', [req.userId]);
    const user = users[0][0];
    
    // 检查积分是否足够
    if (pointsUsed > 0 && pointsUsed > user.points) {
      return res.status(400).json({
        code: 400,
        message: '积分不足'
      });
    }
    
    // 计算实付金额（使用积分抵扣）
    const payAmount = totalAmount - (pointsUsed / 100); // 假设 100 积分 = 1 元
    
    // 创建订单
    const orderNo = generateOrderNo();
    const result = await conn.execute(
      `INSERT INTO orders (order_no, user_id, total_amount, pay_amount, points_used, status, payment_method, 
       shipping_name, shipping_phone, shipping_address, remark) 
       VALUES (?, ?, ?, ?, ?, 0, ?, ?, ?, ?)`,
      [orderNo, req.userId, totalAmount, payAmount, pointsUsed, paymentMethod, 
       address.name, address.phone, address.address, remark]
    );
    
    const orderId = result[0].insertId;
    
    // 添加订单商品并更新库存
    for (const item of items) {
      const product = await conn.execute('SELECT * FROM products WHERE id = ?', [item.productId]);
      const p = product[0][0];
      
      await conn.execute(
        'INSERT INTO order_items (order_id, product_id, product_name, product_image, price, count, total_amount) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [orderId, item.productId, p.name, JSON.parse(p.images)[0], p.price, item.count, p.price * item.count]
      );
      
      // 更新库存
      await conn.execute('UPDATE products SET stock = stock - ? WHERE id = ?', [item.count, item.productId]);
    }
    
    // 如果使用了积分，记录积分消耗
    if (pointsUsed > 0) {
      await conn.execute(
        'INSERT INTO point_logs (user_id, type, points, balance, description, related_id) VALUES (?, ?, ?, ?, ?, ?)',
        [req.userId, 2, -pointsUsed, user.points - pointsUsed, '订单支付使用积分', orderId]
      );
      
      await conn.execute('UPDATE users SET points = points - ? WHERE id = ?', [pointsUsed, req.userId]);
    }
    
    await conn.commit();
    
    res.json({
      code: 200,
      message: '订单创建成功',
      data: {
        orderId,
        orderNo,
        totalAmount,
        payAmount
      }
    });
    
  } catch (error) {
    await conn.rollback();
    console.error('创建订单错误:', error);
    res.status(500).json({
      code: 500,
      message: error.message || '服务器错误'
    });
  } finally {
    conn.release();
  }
});

// 获取订单列表
router.get('/list', authMiddleware, async (req, res) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    
    let whereClause = 'WHERE o.user_id = ?';
    let params = [req.userId];
    
    if (status !== undefined) {
      whereClause += ' AND o.status = ?';
      params.push(status);
    }
    
    const orders = await db.query(
      `SELECT o.*, 
       (SELECT GROUP_CONCAT(CONCAT(oi.product_name, 'x', oi.count)) FROM order_items oi WHERE oi.order_id = o.id) as items
       FROM orders o 
       ${whereClause} 
       ORDER BY o.created_at DESC 
       LIMIT ? OFFSET ?`,
      [...params, parseInt(limit), parseInt(offset)]
    );
    
    const totalResult = await db.query(
      `SELECT COUNT(*) as count FROM orders o ${whereClause}`,
      params
    );
    
    res.json({
      code: 200,
      data: {
        list: orders,
        total: totalResult[0].count,
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
    
  } catch (error) {
    console.error('获取订单列表错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器错误'
    });
  }
});

// 获取订单详情
router.get('/detail/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    
    const orders = await db.query(
      'SELECT * FROM orders WHERE id = ? AND user_id = ?',
      [id, req.userId]
    );
    
    if (orders.length === 0) {
      return res.status(404).json({
        code: 404,
        message: '订单不存在'
      });
    }
    
    const order = orders[0];
    
    // 获取订单商品
    const items = await db.query(
      'SELECT * FROM order_items WHERE order_id = ?',
      [id]
    );
    
    order.items = items;
    
    res.json({
      code: 200,
      data: order
    });
    
  } catch (error) {
    console.error('获取订单详情错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器错误'
    });
  }
});

module.exports = router;
