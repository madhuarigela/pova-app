import { expect, test, type Page } from "@playwright/test";

async function fitsViewport(page: Page) {
  await expect.poll(() => page.evaluate(() =>
    document.documentElement.scrollWidth <= window.innerWidth + 1
  )).toBe(true);
}

const views = [
  ["Today", "A little space for you."],
  ["Calendar", "Your calendar"],
  ["Journal", "Your journal"],
  ["Insights", "Understand your patterns"],
  ["Settings", "Make it yours"],
] as const;

for (const [width, height] of [[320, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900]] as const) {
  test(`dashboard and editors fit ${width} × ${height}`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/dashboard");
    const nav = page.getByRole("navigation", { name: width >= 1024 ? "Main navigation" : "Mobile navigation" });
    await expect(nav).toBeVisible();
    for (const [label, heading] of views) {
      await nav.getByRole("button", { name: label, exact: true }).click();
      await expect(page.getByRole("heading", { name: heading, exact: true })).toBeVisible();
      await fitsViewport(page);
    }
    await nav.getByRole("button", { name: "Today", exact: true }).click();
    for (const [trigger, title] of [["Daily check-in", "Daily check-in"], ["Start period", "Log a period"]]) {
      await page.getByRole("button", { name: trigger, exact: true }).click();
      const dialog = page.getByRole("dialog", { name: title, exact: true });
      await expect(dialog).toBeVisible();
      const box = await dialog.boundingBox();
      expect(box).not.toBeNull();
      expect(box!.x).toBeGreaterThanOrEqual(-1);
      expect(box!.y).toBeGreaterThanOrEqual(-1);
      expect(box!.x + box!.width).toBeLessThanOrEqual(width + 1);
      expect(box!.y + box!.height).toBeLessThanOrEqual(height + 1);
      await fitsViewport(page);
      await dialog.getByRole("button", { name: "Close", exact: true }).click();
      await expect(dialog).toBeHidden();
    }
  });
}
