import express from "express";
import { createServer } from "node:http";
import { Server } from "socket.io";
import { fileURLToPath } from "node:url";
import path from "node:path";
import { build } from "vite";

const root = path.dirname(fileURLToPath(import.meta.url));
const distPath = path.join(root, "dist");
const PORT = Number(process.env.PORT) || 25568;

async function start() {
  console.log("Compilation de ChessW...");
  await build({ root, configFile: path.join(root, "vite.config.js") });

  const app = express();
  const httpServer = createServer(app);
  const io = new Server(httpServer, {
    cors: { origin: true, methods: ["GET", "POST"] }
  });

  app.use(express.json());

  app.get("/api/health", (_req, res) => {
    res.json({ status: "online", name: "ChessW", version: "1.0.0" });
  });

  io.on("connection", (socket) => {
    console.log("Connexion au site :", socket.id);
    socket.on("disconnect", () => console.log("Déconnexion :", socket.id));
  });

  app.use(express.static(distPath));
  app.get("/{*path}", (_req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log("--------------------------------");
    console.log("          CHESSW");
    console.log("--------------------------------");
    console.log(`Site disponible sur le port ${PORT}`);
  });
}

start().catch((error) => {
  console.error("Erreur au démarrage :", error);
  process.exit(1);
});