import { test, expect } from "@playwright/test";

test.describe("E1-S3 Ship Detail & DPM/Burst View", () => {
  test("displays Kustomisasi left of Compare, Base/Upgraded DPM & Burst, and LOCKED slots", async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/ships/roks-bulgasari-bbg-01-chtvrowj");
    await expect(page.getByRole("heading", { name: "ROKS BULGASARI (BBG-01)" })).toBeVisible();

    const kustomisasiBtn = page.getByRole("link", { name: "Kustomisasi" });
    const compareBtn = page.getByRole("button", { name: "Compare" });
    await expect(kustomisasiBtn).toBeVisible();
    await expect(compareBtn).toBeVisible();

    const kustBox = await kustomisasiBtn.boundingBox();
    const cmpBox = await compareBtn.boundingBox();
    expect(kustBox && cmpBox && kustBox.x < cmpBox.x).toBe(true);

    await expect(page.getByRole("heading", { name: "Maximum potential DPM" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Burst damage" })).toBeVisible();
    await expect(page.getByText("LOCKED").first()).toBeVisible();

    // Test UP toggle on Statistics
    const upSwitch = page.getByRole("switch", { name: "Toggle Statistics upgrade" });
    await upSwitch.click();
    await expect(upSwitch).toHaveAttribute("aria-checked", "true");

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);

    await page.screenshot({
      path: `test-results/e1-s3-${testInfo.project.name}.png`,
      fullPage: false,
    });
  });
});
