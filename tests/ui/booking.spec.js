
import { test, expect } from "@playwright/test";

test("muestra habitaciones disponibles", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Habitaciones disponibles" })).toBeVisible();
  await expect(page.getByTestId("room-R101")).toBeVisible();
  await expect(page.getByTestId("room-R303")).toHaveCount(0);
});
test("permite completar una reserva desde la UI", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Nombre del huésped").fill("Ana Pérez");
  await page.getByLabel("Habitación").selectOption("R101");
  await page.getByLabel("Noches").fill("2");
  await page.getByRole("button", { name: "Confirmar reserva" }).click();
  await expect(page.getByRole("status")).toContainText("Reserva confirmada");
  await expect(page.getByRole("status")).toContainText("Total: $160");
});
test("no muestra habitaciones agotadas como opción", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#roomId option[value='R303']")).toHaveCount(0);
});
