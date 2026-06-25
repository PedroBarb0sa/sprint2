import express, { Express, Request, Response } from "express";
import cors from "cors";
import dotenv from "dotenv";
import { pool, initializeDatabase } from "./db";
import authRouter from "./routes/auth";
import accommodationsRouter from "./routes/accommodations";
import bookingsRouter from "./routes/bookings";
import civicPointsRouter from "./routes/civicPoints";
import adminRouter from "./routes/admin";
import { reviewsRouter, favoritesRouter } from "./routes/social";

dotenv.config();

const app: Express = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Inicializar Banco de Dados
initializeDatabase().catch(console.error);

// ==================== ROTAS ====================
app.use("/api/auth", authRouter);
app.use("/api/accommodations", accommodationsRouter);
app.use("/api/bookings", bookingsRouter);
app.use("/api/civic-points", civicPointsRouter);
app.use("/api/reviews", reviewsRouter);
app.use("/api/favorites", favoritesRouter);
app.use("/api/admin", adminRouter);

// HEALTH CHECK com verificação do banco
app.get("/api/health", async (_req: Request, res: Response) => {
  try {
    await pool.query("SELECT 1");
    res.json({
      success: true,
      message: "API e PostgreSQL funcionando",
      timestamp: new Date().toISOString(),
      database: "connected",
    });
  } catch {
    res.status(503).json({
      success: false,
      message: "API funcionando mas banco de dados offline",
      database: "disconnected",
    });
  }
});

app.listen(PORT, () => {
  console.log(`✅ Servidor SunHost rodando em http://localhost:${PORT}`);
  console.log(`📡 Health check: http://localhost:${PORT}/api/health`);
});

export default app;
