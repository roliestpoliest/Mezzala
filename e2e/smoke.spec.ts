import { test, expect } from "@playwright/test";

test("/ renders hero + match list", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/matches that will own/i);
  await expect(page.getByText(/matches tracked/i)).toBeVisible();
  await expect(page.getByRole("tab", { name: /list/i })).toHaveAttribute("aria-selected", "true");
});

test("city deep link renders city name", async ({ page }) => {
  await page.goto("/city/los-angeles");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(/Los Angeles/i);
});

test("match detail renders impact badge", async ({ page }) => {
  await page.goto("/match/1");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(page.getByText(/Traffic impact/i)).toBeVisible();
});
