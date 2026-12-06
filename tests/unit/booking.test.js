
import test from "node:test";
import assert from "node:assert/strict";
import { calculateTotal, createReservation } from "../../src/domain/booking.js";

test("calcula el total multiplicando tarifa por noches", () => {
  assert.equal(calculateTotal(80, 3), 240);
});
test("rechaza noches fuera del rango permitido", () => {
  assert.throws(() => calculateTotal(80, 0), /cantidad de noches/i);
});
test("rechaza precios no positivos", () => {
  assert.throws(() => calculateTotal(0, 2), /precio/i);
});
test("crea una reserva confirmada y normaliza el nombre", () => {
  const inventory = [{ id:"X1", name:"Demo", price:50, available:true }];
  const result = createReservation({ roomId:"X1", guestName:"  Luis  ", nights:2 }, inventory);
  assert.equal(result.reservation.guestName, "Luis");
  assert.equal(result.reservation.total, 100);
  assert.equal(result.reservation.status, "CONFIRMED");
});
test("no permite reservar una habitación no disponible", () => {
  const inventory = [{ id:"X2", price:50, available:false }];
  assert.equal(createReservation({ roomId:"X2", guestName:"Luis", nights:1 }, inventory).status, 409);
});
