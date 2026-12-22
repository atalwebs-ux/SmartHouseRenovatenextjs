import mysql, { type Pool } from 'mysql2/promise'

let pool: Pool | null = null

export function getPool(): Pool {
  if (pool) return pool

  const dbUrl = process.env.DATABASE_URL
  if (dbUrl && dbUrl.startsWith('mysql')) {
    pool = mysql.createPool({
      uri: dbUrl,
      waitForConnections: true,
      connectionLimit: 5,
      connectTimeout: 8000,
    })
    return pool
  }

  const host =
    process.env.MYSQL_HOST ||
    (process.env.NODE_ENV === 'production' ? '127.0.0.1' : 'srv1499.hstgr.io')

  pool = mysql.createPool({
    host,
    port: Number(process.env.MYSQL_PORT || 3306),
    user: process.env.MYSQL_USER || 'u319170478_gold',
    password: process.env.MYSQL_PASSWORD || '3f!TX!Q:y62L!g^E',
    database: process.env.MYSQL_DATABASE || 'u319170478_gold',
    waitForConnections: true,
    connectionLimit: 5,
    connectTimeout: 8000,
  })
  return pool
}
