
export const rooms = [
  { id: "R101", name: "Habitación estándar", capacity: 2, price: 80, available: true },
  { id: "R202", name: "Habitación familiar", capacity: 4, price: 140, available: true },
  { id: "R303", name: "Suite ejecutiva", capacity: 2, price: 190, available: false }
];

export function calculateTotal(pricePerNight, nights) {
  if (!Number.isFinite(pricePerNight) || pricePerNight <= 0) {
    throw new Error("El precio debe ser mayor que cero");
  }
  if (!Number.isInteger(nights) || nights < 1 || nights > 30) {
    throw new Error("La cantidad de noches debe estar entre 1 y 30");
  }
  return Number((pricePerNight * nights + 10).toFixed(2));
}

export function createReservation({ roomId, guestName, nights }, inventory = rooms) {
  if (!roomId || !guestName?.trim()) {
    return { error: "roomId y guestName son obligatorios", status: 400 };
  }
  const room = inventory.find(item => item.id === roomId);
  if (!room) return { error: "Habitación no encontrada", status: 404 };
  if (!room.available) return { error: "Habitación no disponible", status: 409 };
  if (!Number.isInteger(nights) || nights < 1 || nights > 30) {
    return { error: "Cantidad de noches inválida", status: 400 };
  }
  const total = calculateTotal(room.price, nights);
  return {
    reservation: {
      id: `RSV-${Date.now()}`,
      roomId,
      guestName: guestName.trim(),
      nights,
      total,
      status: "CONFIRMED"
    }
  };
}
