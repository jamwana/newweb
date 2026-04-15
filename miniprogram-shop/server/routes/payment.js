const express = require('express');
const router = express.Router();
const db = require('../models/db');
const { authMiddleware } = require('../middleware/auth');

// 微信支付 - 创建预支付订单
router.post('/wechat/pay', authMiddleware, async (req, res) => {
  try {
    const { orderId } = req.body;
    
    // 获取订单信息
    const orders = await db.query('SELECT * FROM orders WHERE id = ? AND user_id = ?', [orderId, req.userId]);
    
    if (orders.length === 0) {
      return res.status(404).json({
        code: 404,
        message: '订单不存在'
      });
    }
    
    const order = orders[0];
    
    if (order.status !== 0) {
      return res.status(400).json({
        code: 400,
        message: '订单状态不正确'
      });
    }
    
    // TODO: 调用微信支付 API 创建预支付订单
    // 这里需要实现真实的微信支付逻辑
    
    // 模拟返回支付参数
    const payParams = {
      appId: 'wx8888888888888888',
      timeStamp: Math.floor(Date.now() / 1000).toString(),
      nonceStr: Math.random().toString(36).substring(2, 15),
      package: `prepay_id=wx_mock_${orderId}`,
      signType: 'RSA',
      paySign: 'mock_sign'
    };
    
    res.json({
      code: 200,
      message: '创建支付订单成功',
      data: payParams
    });
    
  } catch (error) {
    console.error('微信支付错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器错误'
    });
  }
});

// 支付宝支付 - 生成支付链接/二维码
router.post('/alipay/pay', authMiddleware, async (req, res) => {
  try {
    const { orderId } = req.body;
    
    // 获取订单信息
    const orders = await db.query('SELECT * FROM orders WHERE id = ? AND user_id = ?', [orderId, req.userId]);
    
    if (orders.length === 0) {
      return res.status(404).json({
        code: 404,
        message: '订单不存在'
      });
    }
    
    const order = orders[0];
    
    if (order.status !== 0) {
      return res.status(400).json({
        code: 400,
        message: '订单状态不正确'
      });
    }
    
    // TODO: 调用支付宝 API 生成支付链接
    // 这里需要实现真实的支付宝支付逻辑
    
    // 模拟返回支付链接
    const payUrl = `https://openapi.alipay.com/gateway.do?order_no=${order.order_no}&amount=${order.pay_amount}`;
    
    res.json({
      code: 200,
      message: '创建支付订单成功',
      data: {
        payUrl,
        orderNo: order.order_no,
        amount: order.pay_amount
      }
    });
    
  } catch (error) {
    console.error('支付宝支付错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器错误'
    });
  }
});

// 支付回调 - 微信
router.post('/wechat/callback', async (req, res) => {
  try {
    const { out_trade_no, transaction_id, total_fee } = req.body;
    
    // TODO: 验证签名
    // TODO: 更新订单状态
    // TODO: 给用户添加积分
    
    console.log('微信支付回调:', req.body);
    
    res.json({
      code: 'SUCCESS',
      message: 'OK'
    });
    
  } catch (error) {
    console.error('微信支付回调错误:', error);
    res.status(500).send('ERROR');
  }
});

// 支付回调 - 支付宝
router.post('/alipay/callback', async (req, res) => {
  try {
    const { out_trade_no, trade_no, total_amount } = req.body;
    
    // TODO: 验证签名
    // TODO: 更新订单状态
    // TODO: 给用户添加积分
    
    console.log('支付宝支付回调:', req.body);
    
    res.send('success');
    
  } catch (error) {
    console.error('支付宝支付回调错误:', error);
    res.send('fail');
  }
});

module.exports = router;
