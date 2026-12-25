import { test, expect } from "@playwright/test";

test.describe("E1-S2 Dark Tactical Shell & /ships Catalog", () => {
  test("renders sidebar, 257 ships count, 3-column grid, and submenus without overflow", async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/ships");
    await expect(page.getByRole("heading", { name: "Ships" })).toBeVisible();
    await expect(page.getByText("257", { exact: true })).toBeVisible();

    // Verify Load more loads all remaining ships in a single click
    const loadMoreBtn = page.getByRole("button", { name: /Load more/ });
    await expect(loadMoreBtn).toBeVisible();
    await loadMoreBtn.click();
    await expect(page.getByRole("button", { name: /Load more/ })).toHaveCount(0);
    await expect(page.locator("article")).toHaveCount(257);

    // Verify real local image rendered cleanly for Bulgasari
    const bulgasariImg = page.locator('img[alt="ROKS BULGASARI (BBG-01)"]');
    await bulgasariImg.scrollIntoViewIfNeeded();
    await expect(bulgasariImg).toBeVisible();
    const imgLoaded = await bulgasariImg.evaluate(
      (img: HTMLImageElement) => img.complete && img.naturalWidth > 0
    );
    expect(imgLoaded).toBe(true);

    const viewport = page.viewportSize();
    if (viewport && viewport.width >= 1024) {
      await expect(page.getByRole("link", { name: "Preset" })).toBeVisible();
      await expect(page.getByRole("button", { name: "Cari" })).toBeVisible();
      await page.getByRole("button", { name: /Modules/ }).click();
      await expect(page.getByRole("link", { name: "Missile batteries" })).toBeVisible();
      await page.getByRole("button", { name: /Back/ }).click();
    } else {
      await page.getByRole("button", { name: "Open menu" }).click();
      await expect(page.getByRole("link", { name: "Unmanned Vessels" })).toBeVisible();
      await expect(page.getByRole("button", { name: "Cari" })).toBeVisible();
      await page.getByRole("button", { name: "Close" }).click();
    }

    await page.evaluate(() => window.scrollTo(0, 0));

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);

    await page.screenshot({
      path: `test-results/e1-s2-${testInfo.project.name}.png`,
      fullPage: false,
    });
  });
});
