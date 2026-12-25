import { test, expect } from "@playwright/test";

test.describe("E2-S4 Custom Ship Stats Page", () => {
  test("navigates from customize Selesai to /custom with updated Modules, DPM/Burst, and action bar", async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/ships/roks-bulgasari-bbg-01-chtvrowj/customize");
    await expect(page.getByRole("heading", { name: "ROKS BULGASARI (BBG-01)" })).toBeVisible();

    // Swap first unlocked slot to LRAShM
    await page.getByRole("button", { name: "Ganti Senjata" }).first().click();
    await page.getByLabel("Cari senjata").fill("LRAShM");
    await page.getByRole("button", { name: "Pilih" }).first().click();

    await page.getByRole("button", { name: "Selesai" }).click();
    await expect(page).toHaveURL(/\/ships\/roks-bulgasari-bbg-01-chtvrowj\/custom\?slots=/);

    await expect(page.getByRole("heading", { name: "ROKS BULGASARI (BBG-01)" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Maximum potential DPM" })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Burst damage" })).toBeVisible();

    // Flipping UP switch updates DPM & Burst dynamically
    const dpmSwitch = page.getByRole("switch", { name: "Toggle DPM upgrade" });
    await dpmSwitch.click();
    await expect(dpmSwitch).toHaveAttribute("aria-checked", "true");

    // Simpan Kustomisasi button appears next to Compare
    const saveBtn = page.getByRole("button", { name: "Simpan Kustomisasi" });
    const compareBtn = page.getByRole("button", { name: "Compare" });
    await expect(saveBtn).toBeVisible();
    await expect(compareBtn).toBeVisible();

    const saveBox = await saveBtn.boundingBox();
    const compareBox = await compareBtn.boundingBox();
    expect(saveBox).not.toBeNull();
    expect(compareBox).not.toBeNull();
    expect(saveBox!.x).toBeLessThan(compareBox!.x);

    // LOCKED badge still present and LRAShM appears in Modules
    await expect(page.getByText("LOCKED").first()).toBeVisible();
    await expect(page.getByRole("heading", { name: "LRAShM" }).first()).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);

    await page.screenshot({
      path: `test-results/e2-s4-${testInfo.project.name}.png`,
      fullPage: false,
    });
  });
});
