
import { createApp } from "./app.js";
const port = process.env.PORT || 3000;
createApp().listen(port, () => console.log(`Reserva360 listening on ${port}`));
