const mysql = require('mysql2/promise');
const config = require('./config');

let pool;

// 创建数据库连接池
function createPool() {
  pool = mysql.createPool(config.database);
  console.log('Database connection pool created');
}

// 获取连接
async function getConnection() {
  if (!pool) {
    createPool();
  }
  return pool.getConnection();
}

// 执行查询
async function query(sql, params) {
  const connection = await getConnection();
  try {
    const [rows] = await connection.execute(sql, params);
    return rows;
  } finally {
    connection.release();
  }
}

// 执行事务
async function transaction(callback) {
  const connection = await getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  query,
  transaction,
  getConnection,
  createPool
};
