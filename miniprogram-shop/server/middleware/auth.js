const jwt = require('jsonwebtoken');
const config = require('../config');

// 验证 Token 中间件
async function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      code: 401,
      message: '未授权，请先登录'
    });
  }
  
  const token = authHeader.split(' ')[1];
  
  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    req.userId = decoded.userId;
    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        code: 401,
        message: '登录已过期，请重新登录'
      });
    }
    
    return res.status(401).json({
      code: 401,
      message: 'Token 无效'
    });
  }
}

// 管理员验证中间件
async function adminMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({
      code: 401,
      message: '未授权'
    });
  }
  
  const token = authHeader.split(' ')[1];
  
  try {
    const decoded = jwt.verify(token, config.jwt.secret);
    
    if (!decoded.isAdmin) {
      return res.status(403).json({
        code: 403,
        message: '无权限访问'
      });
    }
    
    req.adminId = decoded.adminId;
    req.admin = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      code: 401,
      message: 'Token 无效或已过期'
    });
  }
}

module.exports = {
  authMiddleware,
  adminMiddleware
};
