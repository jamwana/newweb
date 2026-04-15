# 微信小程序商城系统

## 项目结构

```
miniprogram-shop/
├── miniprogram/          # 小程序前端
│   ├── pages/           # 页面
│   │   ├── index/       # 首页
│   │   ├── detail/      # 商品详情
│   │   ├── cart/        # 购物车
│   │   ├── order/       # 订单
│   │   ├── user/        # 个人中心
│   │   └── login/       # 登录
│   ├── components/      # 组件
│   ├── utils/          # 工具函数
│   ├── images/         # 图片资源
│   ├── app.js          # 小程序入口
│   ├── app.json        # 小程序配置
│   └── app.wxss        # 全局样式
├── server/             # 后端服务
│   ├── routes/        # 路由
│   ├── models/        # 数据模型
│   ├── middleware/    # 中间件
│   ├── config/        # 配置
│   ├── utils/         # 工具函数
│   ├── app.js         # 服务入口
│   └── database.sql   # 数据库脚本
├── admin/             # 管理后台
│   └── src/          # 源代码
└── package.json       # 项目配置
```

## 功能说明

### 小程序端
- 微信登录 / 手机号绑定
- 商品浏览 / 搜索 / 分类
- 购物车管理
- 订单创建 / 支付
- 积分系统（签到、消费、推荐）
- 个人中心

### 积分规则
- 每日签到：+20 积分
- 购买商品：获得等额积分
- 推荐新用户：+100 积分
- 被推荐用户下单：获得订单金额 10% 的积分

### 后端 API
- 用户认证 (JWT)
- 商品管理
- 订单处理
- 支付接口 (微信/支付宝)
- 积分系统

## 快速开始

### 1. 数据库配置
```bash
mysql -u root -p < server/database.sql
```

### 2. 安装依赖
```bash
npm install
```

### 3. 配置环境变量
```bash
cp server/.env.example server/.env
# 编辑 .env 文件，填入实际配置
```

### 4. 启动服务
```bash
npm start
```

### 5. 小程序开发
- 打开微信开发者工具
- 导入 `miniprogram` 目录
- 修改 `project.config.json` 中的 appid
- 编译运行

## 管理后台
使用 Vue3 开发，提供以下功能：
- 商品管理（上下架、库存）
- 订单管理（发货、物流）
- 用户管理
- 数据统计
- 系统设置

## 技术栈
- 小程序：原生微信小程序
- 后端：Node.js + Express
- 数据库：MySQL
- 管理后台：Vue3 + Element Plus

## 注意事项
1. 微信支付和支付宝支付需要申请对应的商户号
2. 物流接口需要对接第三方平台（快递鸟/快递 100）
3. 生产环境请修改 JWT_SECRET 等敏感配置
