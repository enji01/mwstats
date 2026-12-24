import { test, expect } from "@playwright/test";

test.describe("E2-S5 Save Preset & Presets List", () => {
  test("saves customized build via modal to SQLite, persists across reload, and renders in /presets", async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    const stamp = Date.now();
    const uniqueName = `Build E2E ${testInfo.project.name} ${stamp}`;
    const uniqueNote = `Catatan uji ${testInfo.project.name} ${stamp}`;
    let savedId: string | null = null;

    try {
      await page.goto("/ships/roks-bulgasari-bbg-01-chtvrowj/customize");
      await page.getByRole("button", { name: "Ganti Senjata" }).first().click();
      await page.getByLabel("Cari senjata").fill("LRAShM");
      await page.getByRole("button", { name: "Pilih" }).first().click();
      await page.getByRole("button", { name: "Selesai" }).click();

      await expect(page).toHaveURL(/\/ships\/roks-bulgasari-bbg-01-chtvrowj\/custom/);
      await page.getByRole("button", { name: "Simpan Kustomisasi" }).click();

      const dialog = page.getByRole("dialog");
      await expect(dialog).toBeVisible();

      // Empty name validation
      await dialog.getByRole("button", { name: "Simpan" }).click();
      await expect(dialog.getByText("Nama Preset wajib diisi.")).toBeVisible();

      await dialog.getByLabel(/Nama Preset/).fill(uniqueName);
      await dialog.getByLabel(/Catatan/).fill(uniqueNote);
      await dialog.getByRole("button", { name: "Simpan" }).click();

      await expect(page).toHaveURL(/\/presets\?saved=\d+/);
      savedId = new URL(page.url()).searchParams.get("saved");
      expect(savedId).toBeTruthy();

      await expect(page.getByText(uniqueName)).toBeVisible();
      await expect(page.getByText(uniqueNote)).toBeVisible();

      // Reload to confirm SQLite persistence
      await page.reload();
      await expect(page.getByText(uniqueName)).toBeVisible();

      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth
      );
      expect(overflow).toBe(false);
      expect(errors).toEqual([]);

      await page.screenshot({
        path: `test-results/e2-s5-${testInfo.project.name}.png`,
        fullPage: false,
      });
    } finally {
      if (savedId) {
        await page.request.delete(`/api/presets/${savedId}`);
      }
    }
  });
});
