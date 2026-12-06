
import test, { before } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { createApp } from "../../src/app.js";

let app;
before(() => { app = createApp(); });

test("GET /api/health devuelve estado ok", async () => {
  const response = await request(app).get("/api/health");
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: "ok" });
});
test("GET /api/rooms devuelve el inventario", async () => {
  const response = await request(app).get("/api/rooms");
  assert.equal(response.status, 200);
  assert.ok(response.body.data.length >= 1);
  assert.ok(response.body.data.some(room => room.id === "R101"));
});
test("POST /api/reservations crea una reserva", async () => {
  const response = await request(app).post("/api/reservations").send({
    roomId: "R101", guestName: "María López", nights: 2
  });
  assert.equal(response.status, 201);
  assert.equal(response.body.data.total, 160);
  assert.equal(response.body.data.status, "CONFIRMED");
});
test("POST /api/reservations rechaza habitación no disponible", async () => {
  const response = await request(app).post("/api/reservations").send({
    roomId: "R303", guestName: "María López", nights: 1
  });
  assert.equal(response.status, 409);
  assert.match(response.body.error, /no disponible/i);
});
test("POST /api/reservations valida campos obligatorios", async () => {
  const response = await request(app).post("/api/reservations").send({ roomId:"R101" });
  assert.equal(response.status, 400);
});
