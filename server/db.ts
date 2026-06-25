import { Pool } from "pg";
import dotenv from "dotenv";
dotenv.config();

export const pool = new Pool({
  user: process.env.PGUSER,
  host: process.env.PGHOST,
  database: process.env.PGDATABASE,
  password: process.env.PGPASSWORD,
  port: parseInt(process.env.PGPORT || "5432"),
});

export async function initializeDatabase() {
  const client = await pool.connect();
  try {
    await client.query(`CREATE TABLE IF NOT EXISTS users (
      id VARCHAR(50) PRIMARY KEY, name VARCHAR(255) NOT NULL,
      email VARCHAR(255) UNIQUE NOT NULL, password VARCHAR(255) NOT NULL,
      avatar VARCHAR(500), role VARCHAR(20) DEFAULT 'user',
      "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP);`);

    await client.query(`CREATE TABLE IF NOT EXISTS accommodations (
      id VARCHAR(50) PRIMARY KEY, title VARCHAR(255) NOT NULL,
      location VARCHAR(255) NOT NULL, price DECIMAL(10,2) NOT NULL,
      description TEXT, civic_points INTEGER NOT NULL DEFAULT 10,
      rating DECIMAL(3,1) DEFAULT NULL,
      images TEXT[] DEFAULT ARRAY[]::TEXT[],
      owner_id VARCHAR(50) REFERENCES users(id) ON DELETE SET NULL,
      approved BOOLEAN DEFAULT false,
      "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      "updatedAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP);`);

    await client.query(`ALTER TABLE accommodations ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT ARRAY[]::TEXT[];`);

    await client.query(`CREATE TABLE IF NOT EXISTS bookings (
      id VARCHAR(50) PRIMARY KEY,
      user_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
      accommodation_id VARCHAR(50) REFERENCES accommodations(id) ON DELETE CASCADE,
      check_in DATE NOT NULL, check_out DATE NOT NULL,
      total_price DECIMAL(10,2), status VARCHAR(20) DEFAULT 'confirmed',
      "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP);`);

    await client.query(`CREATE TABLE IF NOT EXISTS reviews (
      id VARCHAR(50) PRIMARY KEY,
      user_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
      accommodation_id VARCHAR(50) REFERENCES accommodations(id) ON DELETE CASCADE,
      rating INTEGER CHECK (rating >= 1 AND rating <= 5),
      comment TEXT, "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP);`);

    await client.query(`CREATE TABLE IF NOT EXISTS favorites (
      id VARCHAR(50) PRIMARY KEY,
      user_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
      accommodation_id VARCHAR(50) REFERENCES accommodations(id) ON DELETE CASCADE,
      "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      UNIQUE(user_id, accommodation_id));`);

    await client.query(`CREATE TABLE IF NOT EXISTS civic_points_transactions (
      id VARCHAR(50) PRIMARY KEY,
      user_id VARCHAR(50) REFERENCES users(id) ON DELETE CASCADE,
      points INTEGER NOT NULL, type VARCHAR(20) NOT NULL CHECK (type IN ('earned','redeemed')),
      description VARCHAR(255), "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP);`);

    const bcryptModule = await import("bcryptjs");
    const bcrypt = bcryptModule.default || bcryptModule;
    const adminExists = await client.query(`SELECT id FROM users WHERE email = 'admin@teste.com'`);
    if (adminExists.rowCount === 0) {
      const { nanoid } = await import("nanoid");
      const hashed = await bcrypt.hash("87654321", 10);
      await client.query(`INSERT INTO users (id,name,email,password,role) VALUES ($1,$2,$3,$4,$5)`,
        [nanoid(), "Administrador", "admin@teste.com", hashed, "admin"]);
      console.log("✅ Admin padrão criado: admin@teste.com / 87654321");
    }
    console.log("✅ Banco de dados PostgreSQL inicializado com sucesso.");
  } catch (err) {
    console.error("❌ Erro ao inicializar banco de dados:", err);
    throw err;
  } finally {
    client.release();
  }
}
