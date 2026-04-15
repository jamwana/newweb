require('dotenv').config();

module.exports = {
  // 数据库配置
  database: {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || 'root',
    database: process.env.DB_NAME || 'miniprogram_shop',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  },

  // JWT 配置
  jwt: {
    secret: process.env.JWT_SECRET || 'default_secret_change_in_production',
    expiresIn: '7d'
  },

  // 服务器配置
  server: {
    port: process.env.PORT || 3000
  },

  // 微信小程序配置
  wechat: {
    appid: process.env.WECHAT_APPID,
    secret: process.env.WECHAT_SECRET,
    grantType: 'authorization_code'
  },

  // 支付宝配置
  alipay: {
    appId: process.env.ALIPAY_APPID,
    privateKey: process.env.ALIPAY_PRIVATE_KEY,
    publicKey: process.env.ALIPAY_PUBLIC_KEY,
    gateway: 'https://openapi.alipay.com/gateway.do'
  },

  // 物流 API 配置
  logistics: {
    apiKey: process.env.LOGISTICS_API_KEY,
    apiSecret: process.env.LOGISTICS_API_SECRET
  }
};
