
import express from "express";
import { rooms, createReservation } from "./domain/booking.js";

export function createApp() {
  const app = express();
  app.use(express.json());
  app.get("/api/health", (_req, res) => res.status(200).json({ status: "ok" }));
  app.get("/api/rooms", (_req, res) => res.status(200).json({ data: rooms }));
  app.post("/api/reservations", (req, res) => {
    const result = createReservation(req.body);
    if (result.error) return res.status(result.status).json({ error: result.error });
    return res.status(201).json({ data: result.reservation });
  });
  app.use(express.static("dist"));
  return app;
}
