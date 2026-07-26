import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { runMigrations } from "./config/db";
import { authRouter } from "./modules/auth/auth.routes";
import { feedRouter } from "./modules/feed/feed.routes";

dotenv.config();
runMigrations();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "tiny-meta-mvp" });
});

app.use("/auth", authRouter);
app.use("/feed", feedRouter);

app.use((_req, res) => {
  res.status(404).json({ error: "Rota não encontrada." });
});

app.listen(PORT, () => {
  console.log(`🚀 Tiny Meta MVP rodando em http://localhost:${PORT}`);
});
