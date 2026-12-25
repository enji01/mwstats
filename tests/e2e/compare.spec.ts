import { test, expect } from "@playwright/test";

test.describe("E3-S1 Sticky Compare Tray & /compare 3-Column Page", () => {
  test("enforces max 3 items in tray and compares default Ship vs custom Preset side-by-side", async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    const stamp = Date.now();
    const presetName = `Preset Compare ${testInfo.project.name} ${stamp}`;

    // Create a custom preset with swapped missile slot for Bulgasari
    const customCreate = await page.request.post("/api/presets", {
      data: {
        shipSlug: "roks-bulgasari-bbg-01-chtvrowj",
        name: presetName,
        note: "Compare preset",
        overrides: {},
      },
    });
    expect(customCreate.status()).toBe(201);
    const created = (await customCreate.json()) as { preset: { id: number } };
    const presetId = created.preset.id;

    try {
      // 1. Verify max 3 cap on catalog grid
      await page.goto("/ships");
      const compareBtns = page.getByRole("button", { name: /^Compare$/ });
      await compareBtns.nth(0).click();
      await compareBtns.nth(1).click();
      await compareBtns.nth(2).click();

      const tray = page.getByRole("complementary", { name: "Compare tray" });
      await expect(tray).toBeVisible();
      await expect(tray.getByText(/3\/3/).first()).toBeVisible();

      // Clicking 4th triggers limit toast and stays 3/3
      await page.getByRole("button", { name: /^Compare$/ }).first().click();
      await expect(tray.getByText("Maksimal 3 item untuk dibandingkan.")).toBeVisible();
      await expect(tray.getByText(/Compare \(3\/3\)/)).toBeVisible();

      // Clear tray and compare default Bulgasari + custom Preset
      await tray.getByRole("button", { name: "Clear" }).click();
      await expect(tray).toHaveCount(0);

      await page.goto("/ships/roks-bulgasari-bbg-01-chtvrowj");
      await page.getByRole("button", { name: "Compare" }).click();

      await page.goto(`/presets/${presetId}`);
      await page.getByRole("button", { name: "Compare" }).click();

      await expect(tray.getByText(/Compare \(2\/3\)/)).toBeVisible();
      await tray.getByRole("link", { name: /Compare \(2\/3\)/ }).click();

      await expect(page).toHaveURL(/\/compare\?kind=ship/);
      await expect(page.getByRole("heading", { name: "Compare (2/3)" })).toBeVisible();
      await expect(page.getByText("PRESET", { exact: true })).toBeVisible();
      await expect(page.getByText(presetName)).toBeVisible();

      // Empty 3rd slot shows '+' button and '–' placeholder cells, plus full stats sections
      const addSlotBtn = page.getByRole("button", { name: "Tambah unit ke Compare" });
      await expect(addSlotBtn).toBeVisible();
      await expect(page.getByText("Damage Control")).toBeVisible();
      await expect(page.getByText("Stealth")).toBeVisible();

      // Toggle global UP switch updates stats and damage dynamically
      const upSwitch = page.getByRole("switch", { name: "Toggle compare upgrade stats" });
      const dpmRow = page.locator("tr").filter({
        has: page.locator("td", { hasText: /^Maximum potential DPM$/ }),
      });
      const dpmBefore = await dpmRow.textContent();
      await upSwitch.click();
      await expect(upSwitch).toHaveAttribute("aria-checked", "true");
      const dpmAfter = await dpmRow.textContent();
      expect(dpmAfter).not.toBe(dpmBefore);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow).toBe(false);
      expect(errors).toEqual([]);

      await page.screenshot({
        path: `test-results/e3-s1-${testInfo.project.name}.png`,
        fullPage: false,
      });
    } finally {
      await page.request.delete(`/api/presets/${presetId}`);
    }
  });
});
