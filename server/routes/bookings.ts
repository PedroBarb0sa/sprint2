import { Router, Response } from "express";
import { nanoid } from "nanoid";
import { pool } from "../db";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();

// GET /api/bookings (reservas do usuário logado)
router.get("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT b.*, a.title, a.location, a.image, a.price
       FROM bookings b JOIN accommodations a ON b.accommodation_id = a.id
       WHERE b.user_id = $1 ORDER BY b."createdAt" DESC`,
      [req.user!.id]
    );
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: "Erro ao buscar reservas" });
  }
});

// POST /api/bookings
router.post("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  const { accommodation_id, check_in, check_out } = req.body;
  if (!accommodation_id || !check_in || !check_out) {
    return res.status(400).json({ success: false, error: "accommodation_id, check_in e check_out são obrigatórios" });
  }
  try {
    const acc = await pool.query(`SELECT * FROM accommodations WHERE id = $1`, [accommodation_id]);
    if ((acc.rowCount ?? 0) === 0) return res.status(404).json({ success: false, error: "Acomodação não encontrada" });
    
    const nights = Math.ceil((new Date(check_out).getTime() - new Date(check_in).getTime()) / (1000 * 60 * 60 * 24));
    const total_price = nights * parseFloat(acc.rows[0].price);
    const id = nanoid();
    
    const result = await pool.query(
      `INSERT INTO bookings (id, user_id, accommodation_id, check_in, check_out, total_price) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
      [id, req.user!.id, accommodation_id, check_in, check_out, total_price]
    );
    // Pontuar reserva
    await pool.query(
      `INSERT INTO civic_points_transactions (id, user_id, points, type, description) VALUES ($1,$2,$3,'earned',$4)`,
      [nanoid(), req.user!.id, 20, `Reserva em ${acc.rows[0].title}`]
    );
    res.status(201).json({ success: true, message: "Reserva criada com sucesso", data: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Erro ao criar reserva" });
  }
});

export default router;
