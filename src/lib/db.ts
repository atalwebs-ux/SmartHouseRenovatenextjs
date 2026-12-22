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

  const host = process.env.MYSQL_HOST
  const user = process.env.MYSQL_USER
  const password = process.env.MYSQL_PASSWORD
  const database = process.env.MYSQL_DATABASE

  if (!host || !user || !password || !database) {
    throw new Error('Missing MySQL environment variables (DATABASE_URL or MYSQL_HOST/MYSQL_USER/MYSQL_PASSWORD/MYSQL_DATABASE)')
  }

  pool = mysql.createPool({
    host,
    port: Number(process.env.MYSQL_PORT || 3306),
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 5,
    connectTimeout: 8000,
  })
  return pool
}
