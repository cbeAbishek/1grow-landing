/**
 * Browser measurement script for the Use Cases positioning pass.
 * Measures all 4 categories (training, rental, event, common) across
 * 1440, 1280, 1024, 768, and 390px and prints bounding boxes in px and cqw.
 *
 * Usage (with Chrome/Playwright/Puppeteer available):
 *   node scripts/measure-use-cases.mjs http://127.0.0.1:3100/use-cases
 */

const VIEWPORTS = [1440, 1280, 1024, 768, 390];
const CATEGORIES = ["training", "rental", "event", "common"];

const TARGET_ASPECTS = {
  training: 1.03,
  rental: 1.55,
  event: 1.26,
  common: 1.1,
};

function round2(n) {
  return Math.round(n * 100) / 100;
}

async function runWithBrowser() {
  const url = process.argv[2] || "http://127.0.0.1:3100/use-cases";
  let chromium;
  try {
    ({ chromium } = await import("playwright"));
  } catch {
    console.error(
      "Playwright is not installed in this environment. Paste collectUseCaseMetrics() in browser DevTools instead."
    );
    process.exit(1);
  }

  const browser = await chromium.launch();
  const page = await browser.newPage();

  const rows = [];

  for (const width of VIEWPORTS) {
    await page.setViewportSize({ width, height: 960 });
    await page.goto(url, { waitUntil: "networkidle" });

    for (const cat of CATEGORIES) {
      await page.click(`#uc-tab-${cat}`);
      await page.waitForTimeout(400);

      const m = await page.evaluate((expectedCat) => {
        const panel = document.querySelector(`[data-cat="${expectedCat}"]`);
        const leftCol = panel?.querySelector("[data-left-col]");
        const stage = panel?.querySelector("[data-ill-stage]");
        const blob = panel?.querySelector("[data-ill-blob]");
        const ground = panel?.querySelector("[data-ill-ground]");
        const divider = panel?.querySelector("[data-divider]");
        const tagIcon = panel?.querySelector("[data-tag-icon]");
        const selectorIcon = document.querySelector(
          `#uc-tab-${expectedCat} [data-selector-icon]`
        );
        const itemPlate = panel?.querySelector("[data-item-plate]");
        const itemIcon = panel?.querySelector("[data-item-icon]");

        const rect = (el) => {
          if (!el) return null;
          const r = el.getBoundingClientRect();
          return {
            x: r.x,
            y: r.y,
            w: r.width,
            h: r.height,
            right: r.right,
            bottom: r.bottom,
          };
        };

        const lc = rect(leftCol);
        const st = rect(stage);
        const bl = rect(blob);
        const gr = rect(ground);
        const dv = rect(divider);
        const pn = rect(panel);

        const toCqw = (px) => (lc && lc.w ? (px / lc.w) * 100 : null);

        return {
          panelRect: pn,
          leftColRect: lc,
          stageRect: st,
          stageW_cqw: st ? toCqw(st.w) : null,
          stageH_cqw: st ? toCqw(st.h) : null,
          stageRightOffset_cqw: st && lc ? toCqw(lc.right - st.right) : null,
          stageBottomOffset_cqw: st && lc ? toCqw(lc.bottom - st.bottom) : null,
          blobDiamRatio: bl && st ? bl.w / st.w : null,
          groundWRatio: gr && st ? gr.w / st.w : null,
          groundHRatio: gr && st ? gr.h / st.w : null,
          dividerClearancePx: dv && st && dv.w > 0 ? dv.x - st.right : null,
          tagIconRect: rect(tagIcon),
          selectorIconRect: rect(selectorIcon),
          itemPlateRect: rect(itemPlate),
          itemIconRect: rect(itemIcon),
          horizontalOverflow:
            document.documentElement.scrollWidth > window.innerWidth,
        };
      }, cat);

      rows.push({
        vp: width,
        cat,
        targetAspect: TARGET_ASPECTS[cat],
        Wl_px: m.leftColRect ? round2(m.leftColRect.w) : null,
        stage_cqw: m.stageW_cqw
          ? `${round2(m.stageW_cqw)}x${round2(m.stageH_cqw)}`
          : null,
        rOff_cqw: m.stageRightOffset_cqw !== null ? round2(m.stageRightOffset_cqw) : null,
        bOff_cqw: m.stageBottomOffset_cqw !== null ? round2(m.stageBottomOffset_cqw) : null,
        blobRatio: m.blobDiamRatio ? round2(m.blobDiamRatio) : null,
        groundRatio: m.groundWRatio
          ? `${round2(m.groundWRatio)}x${round2(m.groundHRatio)}`
          : null,
        divClear_px:
          m.dividerClearancePx !== null ? round2(m.dividerClearancePx) : null,
        panelH_px: m.panelRect ? round2(m.panelRect.h) : null,
        overflow: m.horizontalOverflow,
      });
    }
  }

  console.table(rows);
  await browser.close();
}

runWithBrowser().catch((err) => {
  console.error(err);
  process.exit(1);
});
