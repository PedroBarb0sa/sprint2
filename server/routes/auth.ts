import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { nanoid } from "nanoid";
import { pool } from "../db";
import { authMiddleware, AuthRequest, JWT_SECRET } from "../middleware/auth";

const router = Router();

// POST /api/auth/register
router.post("/register", async (req: Request, res: Response) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ success: false, error: "Nome, email e senha são obrigatórios" });
  }
  if (password.length < 8) {
    return res.status(400).json({ success: false, error: "Senha deve ter mínimo 8 caracteres" });
  }
  try {
    const existing = await pool.query(`SELECT id FROM users WHERE email = $1`, [email]);
    if ((existing.rowCount ?? 0) > 0) {
      return res.status(409).json({ success: false, error: "Email já cadastrado" });
    }
    const id = nanoid();
    const hashed = await bcrypt.hash(password, 10);
    const result = await pool.query(
      `INSERT INTO users (id, name, email, password, role) VALUES ($1, $2, $3, $4, 'user') RETURNING id, name, email, role, avatar, "createdAt"`,
      [id, name.trim(), email.toLowerCase(), hashed]
    );
    const user = result.rows[0];
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ success: true, message: "Cadastro realizado com sucesso", data: { user, token } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Erro ao cadastrar usuário" });
  }
});

// POST /api/auth/login
router.post("/login", async (req: Request, res: Response) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ success: false, error: "Email e senha são obrigatórios" });
  }
  try {
    const result = await pool.query(`SELECT * FROM users WHERE email = $1`, [email.toLowerCase()]);
    if ((result.rowCount ?? 0) === 0) {
      return res.status(401).json({ success: false, error: "Email ou senha incorretos" });
    }
    const user = result.rows[0];
    const valid = await bcrypt.compare(password, user.password);
    if (!valid) {
      return res.status(401).json({ success: false, error: "Email ou senha incorretos" });
    }
    const token = jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, JWT_SECRET, { expiresIn: "7d" });
    const { password: _, ...userSafe } = user;
    res.json({ success: true, message: "Login realizado com sucesso", data: { user: userSafe, token } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Erro ao fazer login" });
  }
});

// GET /api/auth/me
router.get("/me", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, role, avatar, "createdAt" FROM users WHERE id = $1`,
      [req.user!.id]
    );
    if ((result.rowCount ?? 0) === 0) {
      return res.status(404).json({ success: false, error: "Usuário não encontrado" });
    }
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: "Erro ao buscar perfil" });
  }
});

// PUT /api/auth/profile
router.put("/profile", authMiddleware, async (req: AuthRequest, res: Response) => {
  const { name, avatar } = req.body;
  try {
    const result = await pool.query(
      `UPDATE users SET name = COALESCE($1, name), avatar = COALESCE($2, avatar), "updatedAt" = CURRENT_TIMESTAMP WHERE id = $3 RETURNING id, name, email, role, avatar`,
      [name, avatar, req.user!.id]
    );
    res.json({ success: true, message: "Perfil atualizado", data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: "Erro ao atualizar perfil" });
  }
});

export default router;
