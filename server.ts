/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import fs from "fs";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Simple File-based Persistence
  const DB_PATH = path.join(process.cwd(), 'data.json');
  
  const loadData = () => {
    if (fs.existsSync(DB_PATH)) {
      return JSON.parse(fs.readFileSync(DB_PATH, 'utf-8'));
    }
    return {
      users: [],
      tournaments: [],
      friendRequests: []
    };
  };

  const saveData = (data: any) => {
    fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
  };

  // API Routes
  app.get("/api/data", (req, res) => {
    res.json(loadData());
  });

  app.post("/api/users", (req, res) => {
    const data = loadData();
    const newUser = req.body;
    const existingIdx = data.users.findIndex((u: any) => u.id === newUser.id);
    if (existingIdx >= 0) {
      data.users[existingIdx] = newUser;
    } else {
      data.users.push(newUser);
    }
    saveData(data);
    res.json(newUser);
  });

  app.post("/api/tournaments", (req, res) => {
    const data = loadData();
    const tournament = req.body;
    const index = data.tournaments.findIndex((t: any) => t.id === tournament.id);
    if (index >= 0) {
      data.tournaments[index] = tournament;
    } else {
      data.tournaments.push(tournament);
    }
    saveData(data);
    res.json(tournament);
  });

  app.post("/api/tournaments/:id/request", (req, res) => {
    const data = loadData();
    const { userId } = req.body;
    const tournament = data.tournaments.find((t: any) => t.id === req.params.id);
    if (tournament) {
      if (!tournament.requests) tournament.requests = [];
      if (!tournament.requests.some((r: any) => r.userId === userId)) {
        tournament.requests.push({ userId, status: 'pending' });
        saveData(data);
      }
      return res.json(tournament);
    }
    res.status(404).send("Not found");
  });

  // Handle Vite
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`NUMBER 8 Server running on http://localhost:${PORT}`);
  });
}

startServer();
