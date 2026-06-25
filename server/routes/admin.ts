import { Router, Response } from "express";
import { pool } from "../db";
import { authMiddleware, adminMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();
router.use(authMiddleware, adminMiddleware);

router.get("/stats", async (_req: AuthRequest, res: Response) => {
  try {
    const [users, accs, approved, reviews, points] = await Promise.all([
      pool.query(`SELECT COUNT(*) as count FROM users`),
      pool.query(`SELECT COUNT(*) as count FROM accommodations`),
      pool.query(`SELECT COUNT(*) as count FROM accommodations WHERE approved=true`),
      pool.query(`SELECT COUNT(*) as count FROM reviews`),
      pool.query(`SELECT COALESCE(SUM(CASE WHEN type='earned' THEN points ELSE 0 END),0) as total FROM civic_points_transactions`),
    ]);
    res.json({ success: true, data: {
      totalUsers: parseInt(users.rows[0].count),
      totalAccommodations: parseInt(accs.rows[0].count),
      approvedAccommodations: parseInt(approved.rows[0].count),
      totalReviews: parseInt(reviews.rows[0].count),
      totalPointsDistributed: parseInt(points.rows[0].total),
    }});
  } catch { res.status(500).json({ success: false, error: "Erro ao buscar estatísticas" }); }
});

router.get("/users", async (_req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(`SELECT id,name,email,role,avatar,"createdAt" FROM users ORDER BY "createdAt" DESC`);
    res.json({ success: true, data: result.rows });
  } catch { res.status(500).json({ success: false, error: "Erro ao buscar usuários" }); }
});

router.get("/accommodations", async (_req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(`SELECT a.*,u.name as owner_name FROM accommodations a LEFT JOIN users u ON a.owner_id=u.id ORDER BY a."createdAt" DESC`);
    res.json({ success: true, data: result.rows });
  } catch { res.status(500).json({ success: false, error: "Erro" }); }
});

router.delete("/accommodations/:id", async (req: AuthRequest, res: Response) => {
  try {
    await pool.query(`DELETE FROM accommodations WHERE id=$1`, [req.params.id]);
    res.json({ success: true });
  } catch { res.status(500).json({ success: false, error: "Erro" }); }
});

export default router;
