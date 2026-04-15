-- 创建数据库
CREATE DATABASE IF NOT EXISTS miniprogram_shop DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

USE miniprogram_shop;

-- 用户表
CREATE TABLE users (
  id INT PRIMARY KEY AUTO_INCREMENT,
  openid VARCHAR(64) UNIQUE NOT NULL,
  unionid VARCHAR(64),
  phone VARCHAR(20),
  avatar VARCHAR(255),
  nickname VARCHAR(64),
  gender TINYINT DEFAULT 0,
  points INT DEFAULT 0 COMMENT '积分',
  invite_code VARCHAR(32) UNIQUE COMMENT '个人邀请码',
  invited_by INT COMMENT '推荐人 ID',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_openid (openid),
  INDEX idx_phone (phone),
  INDEX idx_invite_code (invite_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 用户签到表
CREATE TABLE user_signins (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  signin_date DATE NOT NULL,
  points INT DEFAULT 20,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uk_user_date (user_id, signin_date),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 积分记录表
CREATE TABLE point_logs (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  type TINYINT NOT NULL COMMENT '1:签到 2:消费 3:推荐注册 4:推荐消费',
  points INT NOT NULL COMMENT '积分变化 (正数增加，负数消耗)',
  balance INT NOT NULL COMMENT '变化后余额',
  description VARCHAR(255),
  related_id INT COMMENT '关联 ID (订单 ID 等)',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 商品分类表
CREATE TABLE categories (
  id INT PRIMARY KEY AUTO_INCREMENT,
  name VARCHAR(64) NOT NULL,
  icon VARCHAR(255),
  sort INT DEFAULT 0,
  status TINYINT DEFAULT 1 COMMENT '1:启用 0:禁用',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 商品表
CREATE TABLE products (
  id INT PRIMARY KEY AUTO_INCREMENT,
  category_id INT,
  name VARCHAR(128) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2),
  stock INT DEFAULT 0,
  sales INT DEFAULT 0,
  images JSON COMMENT '商品图片数组',
  detail TEXT COMMENT '商品详情 HTML',
  status TINYINT DEFAULT 1 COMMENT '1:上架 0:下架',
  sort INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_category (category_id),
  INDEX idx_status (status),
  FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 购物车表 (可选，也可以用本地存储)
CREATE TABLE carts (
  id INT PRIMARY KEY AUTO_INCREMENT,
  user_id INT NOT NULL,
  product_id INT NOT NULL,
  count INT DEFAULT 1,
  selected TINYINT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_user_product (user_id, product_id),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 订单表
CREATE TABLE orders (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_no VARCHAR(64) UNIQUE NOT NULL COMMENT '订单号',
  user_id INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL COMMENT '订单总额',
  pay_amount DECIMAL(10,2) NOT NULL COMMENT '实付金额',
  points_used INT DEFAULT 0 COMMENT '使用积分',
  points_earned INT DEFAULT 0 COMMENT '获得积分',
  status TINYINT DEFAULT 0 COMMENT '0:待支付 1:已支付 2:已发货 3:已完成 4:已取消',
  payment_method TINYINT COMMENT '1:微信 2:支付宝',
  payment_time TIMESTAMP NULL,
  shipping_name VARCHAR(64),
  shipping_phone VARCHAR(20),
  shipping_address VARCHAR(255),
  logistics_company VARCHAR(64),
  logistics_no VARCHAR(64),
  shipping_time TIMESTAMP NULL,
  remark VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_user_id (user_id),
  INDEX idx_order_no (order_no),
  INDEX idx_status (status),
  FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 订单商品表
CREATE TABLE order_items (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  product_name VARCHAR(128) NOT NULL,
  product_image VARCHAR(255),
  price DECIMAL(10,2) NOT NULL,
  count INT NOT NULL,
  total_amount DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_order_id (order_id),
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 轮播图表
CREATE TABLE banners (
  id INT PRIMARY KEY AUTO_INCREMENT,
  title VARCHAR(128),
  image VARCHAR(255) NOT NULL,
  link_type TINYINT DEFAULT 1 COMMENT '1:商品 2:活动 3:外部链接',
  link_value VARCHAR(255),
  sort INT DEFAULT 0,
  status TINYINT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 物流信息表
CREATE TABLE logistics (
  id INT PRIMARY KEY AUTO_INCREMENT,
  order_id INT NOT NULL,
  company_code VARCHAR(32) NOT NULL,
  company_name VARCHAR(64),
  tracking_no VARCHAR(64) NOT NULL,
  status TINYINT DEFAULT 0 COMMENT '0:运输中 1:已签收 2:异常',
  last_update TIMESTAMP,
  trace_data JSON COMMENT '物流轨迹',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_order_id (order_id),
  INDEX idx_tracking_no (tracking_no),
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 管理员表
CREATE TABLE admins (
  id INT PRIMARY KEY AUTO_INCREMENT,
  username VARCHAR(64) UNIQUE NOT NULL,
  password VARCHAR(128) NOT NULL,
  role TINYINT DEFAULT 1 COMMENT '1:普通管理员 2:超级管理员',
  status TINYINT DEFAULT 1,
  last_login TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 统计数据表 (每日统计)
CREATE TABLE daily_statistics (
  id INT PRIMARY KEY AUTO_INCREMENT,
  stat_date DATE NOT NULL UNIQUE,
  order_count INT DEFAULT 0 COMMENT '订单数',
  total_amount DECIMAL(10,2) DEFAULT 0 COMMENT '销售总额',
  user_count INT DEFAULT 0 COMMENT '新增用户',
  points_issued INT DEFAULT 0 COMMENT '发放积分',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 插入默认数据
-- 默认管理员 (密码：admin123)
INSERT INTO admins (username, password, role) VALUES 
('admin', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 2);

-- 商品分类
INSERT INTO categories (name, icon, sort) VALUES 
('热门推荐', '/images/cat1.png', 1),
('新品上市', '/images/cat2.png', 2),
('限时特价', '/images/cat3.png', 3),
('数码电器', '/images/cat4.png', 4),
('服装鞋帽', '/images/cat5.png', 5);
