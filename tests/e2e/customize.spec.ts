import { test, expect } from "@playwright/test";

test.describe("E2-S3 Ship Weapon Customization", () => {
  test("locks LOCKED slots permanently, swaps unlocked slot, and toggles Tier filter", async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/ships/roks-bulgasari-bbg-01-chtvrowj/customize");
    await expect(page.getByRole("heading", { name: "ROKS BULGASARI (BBG-01)" })).toBeVisible();
    await expect(page.getByText("Slot terkunci permanen").first()).toBeVisible();

    // Open weapon picker on first unlocked slot
    await page.getByRole("button", { name: "Ganti Senjata" }).first().click();
    await page.getByLabel("Cari senjata").fill("LRAShM");
    await page.getByRole("button", { name: "Pilih" }).first().click();

    await expect(page.getByText("CUSTOM").first()).toBeVisible();

    // Toggle Tier filter
    const tierToggle = page.getByRole("switch", { name: /Filter sesuai Tier kapal/ });
    await tierToggle.click();
    await expect(tierToggle).toHaveAttribute("aria-checked", "false");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);

    await page.screenshot({
      path: `test-results/e2-s3-${testInfo.project.name}.png`,
      fullPage: false,
    });
  });
});
