import { test, expect } from "@playwright/test";

test.describe("E2-S2 Filter Drawer & Global Search", () => {
  test("filters ships via right-side drawer and searches across categories", async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/ships");
    await page.getByRole("button", { name: "Filter" }).click();
    await expect(page.getByRole("dialog", { name: "Filter Ships" })).toBeVisible();
    await page.getByLabel("Filter by name").fill("Bulgasari");
    await page.getByRole("button", { name: "Apply filters" }).click();

    await expect(page.getByRole("heading", { name: "ROKS BULGASARI (BBG-01)" })).toBeVisible();

    const viewport = page.viewportSize();
    if (viewport && viewport.width >= 1024) {
      await page.getByLabel("Search units").fill("Sea Archer");
      await page.getByRole("button", { name: "Cari" }).click();
      await expect(page).toHaveURL(/\/search\?q=Sea(%20|\+)Archer/);
    } else {
      await page.goto("/search?q=Sea+Archer");
    }
    await expect(page.getByRole("heading", { name: "Sea Archer", exact: true })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);

    await page.screenshot({
      path: `test-results/e2-s2-${testInfo.project.name}.png`,
      fullPage: false,
    });
  });
});
