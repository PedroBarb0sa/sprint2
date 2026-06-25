import { Router, Response } from "express";
import { nanoid } from "nanoid";
import { pool } from "../db";
import { authMiddleware, AuthRequest } from "../middleware/auth";

const router = Router();

const PLACEHOLDER_IMAGES = [
  "https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=800",
  "https://images.unsplash.com/photo-1507089947368-19c1da9775ae?w=800",
  "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800",
  "https://images.unsplash.com/photo-1464146072230-91cabc968266?w=800",
  "https://images.unsplash.com/photo-1416331108676-a22ccb276e35?w=800",
  "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800",
];

// GET /api/accommodations
router.get("/", async (req: AuthRequest, res: Response) => {
  const { search, minPrice, maxPrice } = req.query;
  let query = `SELECT a.*, u.name as owner_name, u.avatar as owner_avatar FROM accommodations a LEFT JOIN users u ON a.owner_id = u.id WHERE a.approved = true`;
  const params: (string | number)[] = [];
  let idx = 1;
  if (search) { query += ` AND (a.title ILIKE $${idx} OR a.location ILIKE $${idx})`; params.push(`%${search}%`); idx++; }
  if (minPrice) { query += ` AND a.price >= $${idx}`; params.push(Number(minPrice)); idx++; }
  if (maxPrice) { query += ` AND a.price <= $${idx}`; params.push(Number(maxPrice)); idx++; }
  query += ` ORDER BY a."createdAt" DESC`;
  try {
    const result = await pool.query(query, params);
    res.json({ success: true, data: result.rows, count: result.rowCount });
  } catch (err) {
    res.status(500).json({ success: false, error: "Erro ao buscar acomodações" });
  }
});

// GET /api/accommodations/pending (admin)
router.get("/pending", authMiddleware, async (req: AuthRequest, res: Response) => {
  if (req.user!.role !== "admin") return res.status(403).json({ success: false, error: "Sem permissão" });
  try {
    const result = await pool.query(`SELECT a.*, u.name as owner_name FROM accommodations a LEFT JOIN users u ON a.owner_id = u.id WHERE a.approved = false ORDER BY a."createdAt" DESC`);
    res.json({ success: true, data: result.rows });
  } catch (err) {
    res.status(500).json({ success: false, error: "Erro ao buscar pendentes" });
  }
});

// GET /api/accommodations/:id
router.get("/:id", async (req: AuthRequest, res: Response) => {
  try {
    const result = await pool.query(
      `SELECT a.*, u.name as owner_name, u.avatar as owner_avatar FROM accommodations a LEFT JOIN users u ON a.owner_id = u.id WHERE a.id = $1`,
      [req.params.id]
    );
    if ((result.rowCount ?? 0) === 0) return res.status(404).json({ success: false, error: "Não encontrada" });
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: "Erro ao buscar acomodação" });
  }
});

// POST /api/accommodations
router.post("/", authMiddleware, async (req: AuthRequest, res: Response) => {
  const { title, location, price, description, civic_points, images } = req.body;
  if (!title || !location || !price || !description) {
    return res.status(400).json({ success: false, error: "Campos obrigatórios: title, location, price, description" });
  }
  try {
    const id = nanoid();
    let finalImages = images && Array.isArray(images) && images.length > 0 ? images : [];
    // Preenche com placeholders até ter pelo menos 3
    while (finalImages.length < 3) {
      finalImages.push(PLACEHOLDER_IMAGES[finalImages.length % PLACEHOLDER_IMAGES.length]);
    }
    const approved = finalImages.length >= 5 ? false : false; // sempre pendente, admin aprova
    const result = await pool.query(
      `INSERT INTO accommodations (id,title,location,price,description,civic_points,images,owner_id,approved) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [id, title, location, parseFloat(price), description, parseInt(civic_points) || 10, finalImages, req.user!.id, false]
    );
    await pool.query(
      `INSERT INTO civic_points_transactions (id,user_id,points,type,description) VALUES ($1,$2,$3,'earned',$4)`,
      [nanoid(), req.user!.id, 20, "Acomodação cadastrada"]
    );
    res.status(201).json({ success: true, message: "Acomodação enviada para aprovação", data: result.rows[0] });
  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, error: "Erro ao criar acomodação" });
  }
});

// PUT /api/accommodations/:id
router.put("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  const { title, location, price, description, civic_points, images } = req.body;
  try {
    const existing = await pool.query(`SELECT * FROM accommodations WHERE id = $1`, [req.params.id]);
    if ((existing.rowCount ?? 0) === 0) return res.status(404).json({ success: false, error: "Não encontrada" });
    const acc = existing.rows[0];
    if (acc.owner_id !== req.user!.id && req.user!.role !== "admin") {
      return res.status(403).json({ success: false, error: "Sem permissão" });
    }
    const result = await pool.query(
      `UPDATE accommodations SET title=COALESCE($1,title), location=COALESCE($2,location), price=COALESCE($3,price), description=COALESCE($4,description), civic_points=COALESCE($5,civic_points), images=COALESCE($6,images), "updatedAt"=CURRENT_TIMESTAMP WHERE id=$7 RETURNING *`,
      [title, location, price ? parseFloat(price) : null, description, civic_points ? parseInt(civic_points) : null, images || null, req.params.id]
    );
    res.json({ success: true, data: result.rows[0] });
  } catch (err) {
    res.status(500).json({ success: false, error: "Erro ao atualizar" });
  }
});

// PATCH /api/accommodations/:id/approve (admin)
router.patch("/:id/approve", authMiddleware, async (req: AuthRequest, res: Response) => {
  if (req.user!.role !== "admin") return res.status(403).json({ success: false, error: "Sem permissão" });
  const { approved } = req.body;
  try {
    await pool.query(`UPDATE accommodations SET approved=$1,"updatedAt"=CURRENT_TIMESTAMP WHERE id=$2`, [approved, req.params.id]);
    // Se aprovada, dar pontos ao dono
    if (approved) {
      const acc = await pool.query(`SELECT owner_id FROM accommodations WHERE id=$1`, [req.params.id]);
      if (acc.rows[0]?.owner_id) {
        await pool.query(`INSERT INTO civic_points_transactions (id,user_id,points,type,description) VALUES ($1,$2,$3,'earned',$4)`,
          [nanoid(), acc.rows[0].owner_id, 50, "Acomodação aprovada pelo admin"]);
      }
    }
    res.json({ success: true, message: approved ? "Aprovada" : "Reprovada" });
  } catch (err) {
    res.status(500).json({ success: false, error: "Erro ao aprovar" });
  }
});

// DELETE /api/accommodations/:id
router.delete("/:id", authMiddleware, async (req: AuthRequest, res: Response) => {
  try {
    const existing = await pool.query(`SELECT * FROM accommodations WHERE id=$1`, [req.params.id]);
    if ((existing.rowCount ?? 0) === 0) return res.status(404).json({ success: false, error: "Não encontrada" });
    if (existing.rows[0].owner_id !== req.user!.id && req.user!.role !== "admin") {
      return res.status(403).json({ success: false, error: "Sem permissão" });
    }
    await pool.query(`DELETE FROM accommodations WHERE id=$1`, [req.params.id]);
    res.json({ success: true, message: "Removida com sucesso" });
  } catch (err) {
    res.status(500).json({ success: false, error: "Erro ao remover" });
  }
});

export default router;
