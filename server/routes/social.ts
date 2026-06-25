import { Router, Response } from "express";
import { nanoid } from "nanoid";
import { pool } from "../db";
import { authMiddleware, AuthRequest } from "../middleware/auth";

export const favoritesRouter = Router();
export const reviewsRouter = Router();

// ─── FAVORITES ────────────────────────────────────────────────────────────────
favoritesRouter.get("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT a.*, f.accommodation_id as fav_acc_id FROM favorites f JOIN accommodations a ON f.accommodation_id = a.id WHERE f.user_id = $1`,
      [req.user!.id]
    );
    // retorna com id = accommodation_id para o toggle funcionar
    const data = result.rows.map(r => ({ ...r, id: r.fav_acc_id }));
    res.json({ success: true, data });
  } catch { res.status(500).json({ success: false, error: "Erro ao buscar favoritos" }); }
});

favoritesRouter.post("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  const { accommodation_id } = req.body;
  try {
    const exists = await pool.query(`SELECT id FROM favorites WHERE user_id=$1 AND accommodation_id=$2`, [req.user!.id, accommodation_id]);
    if ((exists.rowCount ?? 0) > 0) return res.status(409).json({ success: false, error: "Já favoritado" });
    await pool.query(`INSERT INTO favorites (id,user_id,accommodation_id) VALUES ($1,$2,$3)`, [nanoid(), req.user!.id, accommodation_id]);
    res.status(201).json({ success: true });
  } catch { res.status(500).json({ success: false, error: "Erro ao favoritar" }); }
});

favoritesRouter.delete("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    await pool.query(`DELETE FROM favorites WHERE accommodation_id=$1 AND user_id=$2`, [req.params.id, req.user!.id]);
    res.json({ success: true });
  } catch { res.status(500).json({ success: false, error: "Erro ao remover" }); }
});

// ─── REVIEWS ──────────────────────────────────────────────────────────────────
reviewsRouter.get("/:accommodation_id", async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT r.*, u.name as user_name FROM reviews r JOIN users u ON r.user_id = u.id WHERE r.accommodation_id=$1 ORDER BY r."createdAt" DESC`,
      [req.params.accommodation_id]
    );
    res.json({ success: true, data: result.rows });
  } catch { res.status(500).json({ success: false, error: "Erro ao buscar avaliações" }); }
});

reviewsRouter.post("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  const { accommodation_id, rating, comment } = req.body;
  if (!accommodation_id || !rating || !comment) {
    return res.status(400).json({ success: false, error: "Campos obrigatórios" });
  }
  try {
    const exists = await pool.query(`SELECT id FROM reviews WHERE user_id=$1 AND accommodation_id=$2`, [req.user!.id, accommodation_id]);
    if ((exists.rowCount ?? 0) > 0) {
      await pool.query(`UPDATE reviews SET rating=$1,comment=$2 WHERE user_id=$3 AND accommodation_id=$4`, [rating, comment, req.user!.id, accommodation_id]);
    } else {
      await pool.query(`INSERT INTO reviews (id,user_id,accommodation_id,rating,comment) VALUES ($1,$2,$3,$4,$5)`,
        [nanoid(), req.user!.id, accommodation_id, rating, comment]);
    }
    await pool.query(`UPDATE accommodations SET rating=(SELECT AVG(rating) FROM reviews WHERE accommodation_id=$1) WHERE id=$1`, [accommodation_id]);
    res.status(201).json({ success: true, message: "Avaliação enviada" });
  } catch { res.status(500).json({ success: false, error: "Erro ao enviar avaliação" }); }
});
