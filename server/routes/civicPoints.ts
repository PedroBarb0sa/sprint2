import { Router, Response } from "express";
import { nanoid } from "nanoid";
import { pool } from "../db";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();

// GET /api/civic-points/balance  (CORRIGIDO: retorna balance diretamente)
router.get("/balance", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT COALESCE(SUM(CASE WHEN type = 'earned' THEN points ELSE -points END), 0) as balance
       FROM civic_points_transactions WHERE user_id = $1`,
      [req.user!.id]
    );
    res.json({ success: true, balance: parseInt(result.rows[0].balance) });
  } catch (err) {
    res.status(500).json({ success: false, error: "Erro ao buscar saldo" });
  }
});

// GET /api/civic-points/history
router.get("/history", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT * FROM civic_points_transactions WHERE user_id = $1 ORDER BY "createdAt" DESC`,
      [req.user!.id]
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: "Erro ao buscar histórico" });
  }
});

// POST /api/civic-points/redeem
router.post("/redeem", authMiddleware, async (req: AuthRequest, res: Response) => {
  const { points, description } = req.body;
  if (!points || points < 100) {
    return res.status(400).json({ success: false, error: "Mínimo de 100 pontos para resgatar" });
  }
  try {
    // Verificar saldo
    const balanceResult = await pool.query(
      `SELECT COALESCE(SUM(CASE WHEN type = 'earned' THEN points ELSE -points END), 0) as balance FROM civic_points_transactions WHERE user_id = $1`,
      [req.user!.id]
    );
    const balance = parseInt(balanceResult.rows[0].balance);
    if (balance < points) {
      return res.status(400).json({ success: false, error: "Saldo insuficiente" });
    }
    const id = nanoid();
    const result = await pool.query(
      `INSERT INTO civic_points_transactions (id, user_id, points, type, description) VALUES ($1,$2,$3,'redeemed',$4) RETURNING *`,
      [id, req.user!.id, points, description || "Resgate de pontos"]
    );
    res.status(201).json({ success: true, message: "Pontos resgatados com sucesso", data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: "Erro ao resgatar pontos" });
  }
});

export default router;

// GET /api/civic-points — tudo junto (balance + histórico)
router.get("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const [balRes, txRes] = await Promise.all([
      pool.query(
        `SELECT COALESCE(SUM(CASE WHEN type='earned' THEN points ELSE -points END),0) as balance,
         COALESCE(SUM(CASE WHEN type='earned' THEN points ELSE 0 END),0) as earned,
         COALESCE(SUM(CASE WHEN type='redeemed' THEN points ELSE 0 END),0) as redeemed
         FROM civic_points_transactions WHERE user_id=$1`,
        [req.user!.id]
      ),
      pool.query(`SELECT * FROM civic_points_transactions WHERE user_id=$1 ORDER BY "createdAt" DESC LIMIT 20`, [req.user!.id]),
    ]);
    res.json({ success: true, data: {
      balance: parseInt(balRes.rows[0].balance),
      totalEarned: parseInt(balRes.rows[0].earned),
      totalRedeemed: parseInt(balRes.rows[0].redeemed),
      transactions: txRes.rows,
    }});
  } catch { res.status(500).json({ success: false, error: "Erro ao buscar pontos" }); }
});
