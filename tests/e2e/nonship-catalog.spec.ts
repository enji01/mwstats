import { test, expect } from "@playwright/test";

test.describe("E2-S1 Modules, Aircraft, and UUVs Catalog & Detail", () => {
  test("renders module, aircraft, and UUV detail pages with UP toggle cleanly", async ({
    page,
  }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.goto("/modules/missile-battery");
    await expect(page.getByRole("heading", { name: "Missile batteries" })).toBeVisible();

    await page.goto("/modules/missile-battery/lrashm-3ufwf8kh");
    await expect(page.getByRole("heading", { name: "LRAShM" })).toBeVisible();
    await page.getByRole("switch", { name: "Toggle module upgrade" }).click();
    await expect(page.getByText("272 381")).toBeVisible();

    await page.goto("/aircraft/strike-fighter/f-35-lightning-ii-g36p7izj");
    await expect(page.getByRole("heading", { name: "F-35 Lightning II" })).toBeVisible();

    await page.goto("/uuvs/sea-archer-b5246zui");
    await expect(page.getByRole("heading", { name: "Sea Archer" })).toBeVisible();

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
    expect(errors).toEqual([]);

    await page.screenshot({
      path: `test-results/e2-s1-${testInfo.project.name}.png`,
      fullPage: false,
    });
  });
});
