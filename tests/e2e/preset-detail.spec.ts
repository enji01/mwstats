import { test, expect } from "@playwright/test";

test.describe("E2-S6 Preset Detail Page (Edit, Delete, Compare)", () => {
  test("displays preset actions, supports compare key, edit roundtrip, and safe delete", async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    const stamp = Date.now();
    const initialName = `Preset Detail ${testInfo.project.name} ${stamp}`;
    const updatedName = `Preset Updated ${testInfo.project.name} ${stamp}`;

    const createRes = await page.request.post("/api/presets", {
      data: {
        shipSlug: "roks-bulgasari-bbg-01-chtvrowj",
        name: initialName,
        note: `Note ${testInfo.project.name}`,
        overrides: {},
      },
    });
    expect(createRes.status()).toBe(201);
    const created = (await createRes.json()) as { preset: { id: number } };
    const presetId = created.preset.id;

    try {
      await page.goto(`/presets/${presetId}`);
      await expect(page.getByText(initialName)).toBeVisible();
      await expect(page.getByRole("link", { name: "Edit Kustomisasi" })).toBeVisible();
      await expect(page.getByRole("button", { name: "Hapus Kustomisasi" })).toBeVisible();
      await expect(page.getByRole("button", { name: "Compare" })).toBeVisible();
      await expect(page.getByRole("button", { name: "Simpan Kustomisasi" })).toHaveCount(0);

      // Compare adds preset:<id>
      await page.getByRole("button", { name: "Compare" }).click();
      await expect(page.getByRole("button", { name: "In Compare" })).toBeVisible();
      const trayRaw = await page.evaluate(() =>
        window.localStorage.getItem("mwstats_compare_tray_v1")
      );
      expect(trayRaw).toContain(`preset:${presetId}`);

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow).toBe(false);

      await page.screenshot({
        path: `test-results/e2-s6-${testInfo.project.name}.png`,
        fullPage: false,
      });

      // Edit roundtrip
      await page.getByRole("link", { name: "Edit Kustomisasi" }).click();
      await expect(page).toHaveURL(
        new RegExp(`/ships/roks-bulgasari-bbg-01-chtvrowj/customize.*presetId=${presetId}`)
      );
      await page.getByRole("button", { name: "Selesai" }).click();
      await expect(page).toHaveURL(new RegExp(`presetId=${presetId}`));

      await page.getByRole("button", { name: "Simpan Kustomisasi" }).click();
      const dialog = page.getByRole("dialog");
      await dialog.getByLabel(/Nama Preset/).fill(updatedName);
      await dialog.getByRole("button", { name: "Simpan" }).click();

      await expect(page).toHaveURL(new RegExp(`/presets/${presetId}\\?updated=1`));
      await expect(page.getByText(updatedName).first()).toBeVisible();

      // Delete confirmation flow
      await page.getByRole("button", { name: "Hapus Kustomisasi" }).click();
      const delDialog = page.getByRole("dialog");
      await expect(delDialog).toBeVisible();
      await delDialog.getByRole("button", { name: "Ya, Hapus Preset" }).click();

      await expect(page).toHaveURL(/\/presets\?deleted=1/);
      await expect(page.getByText(updatedName)).toHaveCount(0);
      expect(errors).toEqual([]);
    } finally {
      await page.request.delete(`/api/presets/${presetId}`);
    }
  });
});
