const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const axios = require('axios');
const config = require('../config');
const db = require('../models/db');
const { authMiddleware } = require('../middleware/auth');

// 生成邀请码
function generateInviteCode(userId) {
  return 'INV' + userId.toString().padStart(6, '0') + Math.random().toString(36).substring(2, 6).toUpperCase();
}

// 微信登录
router.post('/wechat', async (req, res) => {
  try {
    const { code, inviteCode } = req.body;
    
    if (!code) {
      return res.status(400).json({
        code: 400,
        message: '缺少 code 参数'
      });
    }
    
    // 调用微信接口获取 openid
    const wxRes = await axios.get('https://api.weixin.qq.com/sns/jscode2session', {
      params: {
        appid: config.wechat.appid,
        secret: config.wechat.secret,
        js_code: code,
        grant_type: config.wechat.grantType
      }
    });
    
    const { openid, unionid, errcode, errmsg } = wxRes.data;
    
    if (errcode) {
      return res.status(400).json({
        code: 400,
        message: errmsg
      });
    }
    
    // 查询或创建用户
    let user = await db.query('SELECT * FROM users WHERE openid = ?', [openid]);
    
    let isNewUser = false;
    if (user.length === 0) {
      isNewUser = true;
      
      // 查找推荐人
      let invitedBy = null;
      if (inviteCode) {
        const inviter = await db.query('SELECT id FROM users WHERE invite_code = ?', [inviteCode]);
        if (inviter.length > 0) {
          invitedBy = inviter[0].id;
        }
      }
      
      // 创建新用户
      const inviteCodeNew = generateInviteCode(0); // 实际应该用插入后的 ID 重新生成
      const result = await db.query(
        'INSERT INTO users (openid, unionid, invite_code, invited_by) VALUES (?, ?, ?, ?)',
        [openid, unionid, inviteCodeNew, invitedBy]
      );
      
      // 更新邀请码为实际的
      const newInviteCode = generateInviteCode(result.insertId);
      await db.query('UPDATE users SET invite_code = ? WHERE id = ?', [newInviteCode, result.insertId]);
      
      user = [{
        id: result.insertId,
        openid,
        unionid,
        invite_code: newInviteCode,
        invited_by: invitedBy,
        points: 0
      }];
      
      // 如果是推荐注册，给推荐人奖励积分
      if (invitedBy) {
        await addPoints(invitedBy, 100, 3, '推荐新用户注册');
      }
    } else {
      user = user[0];
    }
    
    // 生成 Token
    const token = jwt.sign(
      { 
        userId: user.id, 
        openid: user.openid,
        isAdmin: false
      },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );
    
    res.json({
      code: 200,
      message: '登录成功',
      data: {
        token,
        userInfo: {
          id: user.id,
          openid: user.openid,
          phone: user.phone,
          avatar: user.avatar,
          nickname: user.nickname,
          gender: user.gender,
          points: user.points,
          inviteCode: user.invite_code
        }
      }
    });
    
  } catch (error) {
    console.error('微信登录错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器错误'
    });
  }
});

// 添加积分
async function addPoints(userId, points, type, description, relatedId = null) {
  const conn = await db.getConnection();
  try {
    await conn.beginTransaction();
    
    // 更新用户积分
    await conn.execute('UPDATE users SET points = points + ? WHERE id = ?', [points, userId]);
    
    // 获取更新后的积分余额
    const [user] = await conn.execute('SELECT points FROM users WHERE id = ?', [userId]);
    const balance = user[0].points;
    
    // 记录积分日志
    await conn.execute(
      'INSERT INTO point_logs (user_id, type, points, balance, description, related_id) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, type, points, balance, description, relatedId]
    );
    
    await conn.commit();
  } catch (error) {
    await conn.rollback();
    throw error;
  } finally {
    conn.release();
  }
}

// 绑定手机号
router.post('/bindPhone', authMiddleware, async (req, res) => {
  try {
    const { encryptedData, iv } = req.body;
    
    // TODO: 解密微信手机号数据
    // 这里需要实现微信手机号解密逻辑
    
    // 模拟绑定
    const phone = '138****8888';
    
    await db.query(
      'UPDATE users SET phone = ? WHERE id = ?',
      [phone, req.userId]
    );
    
    res.json({
      code: 200,
      message: '绑定成功',
      data: { phone }
    });
    
  } catch (error) {
    console.error('绑定手机错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器错误'
    });
  }
});

// 获取用户信息
router.get('/info', authMiddleware, async (req, res) => {
  try {
    const user = await db.query('SELECT * FROM users WHERE id = ?', [req.userId]);
    
    if (user.length === 0) {
      return res.status(404).json({
        code: 404,
        message: '用户不存在'
      });
    }
    
    res.json({
      code: 200,
      data: {
        id: user[0].id,
        openid: user[0].openid,
        phone: user[0].phone,
        avatar: user[0].avatar,
        nickname: user[0].nickname,
        gender: user[0].gender,
        points: user[0].points,
        inviteCode: user[0].invite_code
      }
    });
    
  } catch (error) {
    console.error('获取用户信息错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器错误'
    });
  }
});

// 每日签到
router.post('/signin', authMiddleware, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];
    
    // 检查今天是否已签到
    const signin = await db.query(
      'SELECT * FROM user_signins WHERE user_id = ? AND signin_date = ?',
      [req.userId, today]
    );
    
    if (signin.length > 0) {
      return res.status(400).json({
        code: 400,
        message: '今天已经签到过了'
      });
    }
    
    // 添加签到记录并增加积分
    await addPoints(req.userId, 20, 1, '每日签到');
    
    await db.query(
      'INSERT INTO user_signins (user_id, signin_date, points) VALUES (?, ?, 20)',
      [req.userId, today]
    );
    
    res.json({
      code: 200,
      message: '签到成功，获得 20 积分',
      data: {
        points: 20
      }
    });
    
  } catch (error) {
    console.error('签到错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器错误'
    });
  }
});

// 获取积分记录
router.get('/points/logs', authMiddleware, async (req, res) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const offset = (page - 1) * limit;
    
    const logs = await db.query(
      'SELECT * FROM point_logs WHERE user_id = ? ORDER BY created_at DESC LIMIT ? OFFSET ?',
      [req.userId, parseInt(limit), parseInt(offset)]
    );
    
    const total = await db.query(
      'SELECT COUNT(*) as count FROM point_logs WHERE user_id = ?',
      [req.userId]
    );
    
    res.json({
      code: 200,
      data: {
        list: logs,
        total: total[0].count,
        page: parseInt(page),
        limit: parseInt(limit)
      }
    });
    
  } catch (error) {
    console.error('获取积分记录错误:', error);
    res.status(500).json({
      code: 500,
      message: '服务器错误'
    });
  }
});

module.exports = router;
