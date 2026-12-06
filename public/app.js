
const roomsNode = document.querySelector("#rooms");
const roomSelect = document.querySelector("#roomId");
const message = document.querySelector("#message");

async function loadRooms() {
  const response = await fetch("/api/rooms");
  const payload = await response.json();
  const available = payload.data.filter(room => room.available);
  roomsNode.innerHTML = available.map(room =>
    `<article class="room" data-testid="room-${room.id}">
      <h3>${room.name}</h3><p>Capacidad: ${room.capacity} personas</p>
      <p class="price">$${room.price} / noche</p>
    </article>`).join("");
  roomSelect.innerHTML = '<option value="">Selecciona una habitación</option>' +
    available.map(room => `<option value="${room.id}">${room.name}</option>`).join("");
}
document.querySelector("#booking-form").addEventListener("submit", async event => {
  event.preventDefault();
  message.textContent = "";
  const form = new FormData(event.currentTarget);
  const response = await fetch("/api/reservations", {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      guestName: form.get("guestName"),
      roomId: form.get("roomId"),
      nights: Number(form.get("nights"))
    })
  });
  const payload = await response.json();
  if (!response.ok) {
    message.className = "error";
    message.textContent = payload.error;
    return;
  }
  message.className = "success";
  message.textContent = `Reserva confirmada: ${payload.data.id}. Total: $${payload.data.total}`;
});
loadRooms().catch(() => { message.className = "error"; message.textContent = "No se pudo cargar la disponibilidad"; });
