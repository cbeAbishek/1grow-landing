import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOT = process.cwd();
const OUT_ROOT = path.join(ROOT, "public", "personas");

const PERSONA_SOURCES = [
  {
    id: "solo",
    input: path.join(ROOT, "public", "assert", "solo-agent.gif"),
  },
  {
    id: "business",
    input: path.join(ROOT, "public", "assert", "business-agent.gif"),
  },
  {
    id: "complete",
    input: path.join(ROOT, "public", "assert", "businessman-crossing-arms.gif"),
  },
];

const MASCOT_SOURCES = [
  {
    id: "solo",
    src: "/assert/mascot-solo.png",
    input: path.join(ROOT, "public", "assert", "mascot-solo.png"),
  },
  {
    id: "business",
    src: "/assert/mascot-bussines.png",
    input: path.join(ROOT, "public", "assert", "mascot-bussines.png"),
  },
  {
    id: "complete",
    src: "/assert/mascot-scale.png",
    input: path.join(ROOT, "public", "assert", "mascot-scale.png"),
  },
  {
    id: "footer",
    src: "/assert/mscot-footer.png",
    input: path.join(ROOT, "public", "assert", "mscot-footer.png"),
  },
];

const MASCOTS_MANIFEST_PATH = path.join(
  ROOT,
  "public",
  "assert",
  "mascots.manifest.json"
);

/**
 * Remove tiny disconnected alpha islands (speck artifacts <= maxSpeckPixels)
 * while preserving the main character silhouette.
 */
function removeStraySpecks(frame, width, height, maxSpeckPixels = 8) {
  const visited = new Uint8Array(width * height);
  const isSolid = (x, y) => frame[(y * width + x) * 4 + 3] > 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const startIdx = y * width + x;
      if (!isSolid(x, y) || visited[startIdx]) continue;

      const queue = [startIdx];
      const component = [];
      visited[startIdx] = 1;

      while (queue.length > 0) {
        const idx = queue.pop();
        component.push(idx);
        const cx = idx % width;
        const cy = (idx - cx) / width;

        for (let dy = -1; dy <= 1; dy++) {
          for (let dx = -1; dx <= 1; dx++) {
            if (dx === 0 && dy === 0) continue;
            const nx = cx + dx;
            const ny = cy + dy;
            if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
            const nIdx = ny * width + nx;
            if (!visited[nIdx] && isSolid(nx, ny)) {
              visited[nIdx] = 1;
              queue.push(nIdx);
            }
          }
        }
      }

      if (component.length <= maxSpeckPixels) {
        for (const idx of component) {
          const off = idx * 4;
          frame[off] = 0;
          frame[off + 1] = 0;
          frame[off + 2] = 0;
          frame[off + 3] = 0;
        }
      }
    }
  }
}

/**
 * Defringe 1px outer silhouette edges against bright matte halos and convert
 * binary 1-bit GIF transparency into soft 8-bit anti-aliased alpha.
 */
function cleanAndSoftenEdges(frame, width, height) {
  const src = new Uint8Array(frame);
  const alphaAt = (x, y) => {
    if (x < 0 || x >= width || y < 0 || y >= height) return 0;
    return src[(y * width + x) * 4 + 3];
  };

  const isEdgePixel = (x, y) => {
    if (alphaAt(x, y) === 0) return false;
    return (
      alphaAt(x - 1, y) === 0 ||
      alphaAt(x + 1, y) === 0 ||
      alphaAt(x, y - 1) === 0 ||
      alphaAt(x, y + 1) === 0
    );
  };

  // Pass 1: 1px defringe on boundary pixels with bright matte halo relative to interior
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!isEdgePixel(x, y)) continue;
      const off = (y * width + x) * 4;
      const r = src[off];
      const g = src[off + 1];
      const b = src[off + 2];
      const luma = 0.299 * r + 0.587 * g + 0.114 * b;

      if (luma <= 195) continue;

      // Sample interior (non-edge opaque) pixels in 5x5 neighborhood
      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let intCount = 0;

      for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
          if (alphaAt(nx, ny) === 255 && !isEdgePixel(nx, ny)) {
            const nOff = (ny * width + nx) * 4;
            sumR += src[nOff];
            sumG += src[nOff + 1];
            sumB += src[nOff + 2];
            intCount++;
          }
        }
      }

      if (intCount > 0) {
        const avgR = sumR / intCount;
        const avgG = sumG / intCount;
        const avgB = sumB / intCount;
        const avgLuma = 0.299 * avgR + 0.587 * avgG + 0.114 * avgB;
        if (luma - avgLuma > 38) {
          frame[off] = Math.round(avgR);
          frame[off + 1] = Math.round(avgG);
          frame[off + 2] = Math.round(avgB);
        }
      }
    }
  }

  // Pass 2: Extend RGB 1px outward into transparent boundary pixels so 8-bit AA
  // blends cleanly with foreground color instead of black (0,0,0).
  const defringed = new Uint8Array(frame);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const off = (y * width + x) * 4;
      if (defringed[off + 3] > 0) continue;

      let sumR = 0;
      let sumG = 0;
      let sumB = 0;
      let count = 0;

      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (dx === 0 && dy === 0) continue;
          const nx = x + dx;
          const ny = y + dy;
          if (nx < 0 || nx >= width || ny < 0 || ny >= height) continue;
          const nOff = (ny * width + nx) * 4;
          if (defringed[nOff + 3] > 0) {
            sumR += defringed[nOff];
            sumG += defringed[nOff + 1];
            sumB += defringed[nOff + 2];
            count++;
          }
        }
      }

      if (count > 0) {
        frame[off] = Math.round(sumR / count);
        frame[off + 1] = Math.round(sumG / count);
        frame[off + 2] = Math.round(sumB / count);
      }
    }
  }

  // Pass 3: Soft 8-bit alpha AA ONLY on pixels touching the 1px boundary
  const kernel = [1, 2, 1, 2, 4, 2, 1, 2, 1];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const off = (y * width + x) * 4;
      const centerA = defringed[off + 3];

      let touchesDifferent = false;
      for (let dy = -1; dy <= 1 && !touchesDifferent; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          const nA =
            nx < 0 || nx >= width || ny < 0 || ny >= height
              ? 0
              : defringed[(ny * width + nx) * 4 + 3];
          if (nA !== centerA) {
            touchesDifferent = true;
            break;
          }
        }
      }

      if (!touchesDifferent) continue;

      let weighted = 0;
      let kIdx = 0;
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          const nx = x + dx;
          const ny = y + dy;
          const nA =
            nx < 0 || nx >= width || ny < 0 || ny >= height
              ? 0
              : defringed[(ny * width + nx) * 4 + 3];
          weighted += nA * kernel[kIdx++];
        }
      }

      const smoothedA = Math.round(weighted / 16);
      frame[off + 3] = smoothedA;
      if (smoothedA === 0) {
        frame[off] = 0;
        frame[off + 1] = 0;
        frame[off + 2] = 0;
      }
    }
  }
}

function formatBytes(bytes) {
  return `${(bytes / 1024).toFixed(1)} KB`;
}

async function processPersona({ id, input }) {
  if (!fs.existsSync(input)) {
    throw new Error(`Missing source GIF: ${input}`);
  }

  const outDir = path.join(OUT_ROOT, id);
  fs.mkdirSync(outDir, { recursive: true });

  const meta = await sharp(input, { animated: true }).metadata();
  const width = meta.width;
  const height = meta.pageHeight || meta.height;
  const frameCount = meta.pages || 1;
  const rawDelays = Array.isArray(meta.delay)
    ? meta.delay
    : Array.from({ length: frameCount }, () => 100);
  const delays = rawDelays.map((d) => (d <= 10 ? 100 : d));
  const durationMs = delays.reduce((acc, d) => acc + d, 0);

  // Decode all frames fully composited (sharp coalesces GIF disposal methods)
  const { data } = await sharp(input, { animated: true })
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const frameByteLength = width * height * 4;
  const cleanedStacked = Buffer.allocUnsafe(frameByteLength * frameCount);

  let unionMinX = width;
  let unionMinY = height;
  let unionMaxX = -1;
  let unionMaxY = -1;

  for (let p = 0; p < frameCount; p++) {
    const start = p * frameByteLength;
    const frame = Buffer.from(data.subarray(start, start + frameByteLength));

    removeStraySpecks(frame, width, height, 8);
    cleanAndSoftenEdges(frame, width, height);

    frame.copy(cleanedStacked, start);

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (frame[(y * width + x) * 4 + 3] > 8) {
          if (x < unionMinX) unionMinX = x;
          if (x > unionMaxX) unionMaxX = x;
          if (y < unionMinY) unionMinY = y;
          if (y > unionMaxY) unionMaxY = y;
        }
      }
    }
  }

  const oncePath = path.join(outDir, "once.webp");
  const firstPath = path.join(outDir, "first.webp");
  const lastPath = path.join(outDir, "last.webp");
  const manifestPath = path.join(outDir, "manifest.json");

  const stackedInput = {
    raw: {
      width,
      height: height * frameCount,
      channels: 4,
      pages: frameCount,
      pageHeight: height,
    },
  };

  await sharp(cleanedStacked, stackedInput)
    .webp({ lossless: true, effort: 6, loop: 1, delay: delays })
    .toFile(oncePath);

  const firstFrame = cleanedStacked.subarray(0, frameByteLength);
  const lastFrame = cleanedStacked.subarray(
    (frameCount - 1) * frameByteLength,
    frameCount * frameByteLength
  );

  await sharp(firstFrame, { raw: { width, height, channels: 4 } })
    .webp({ lossless: true, effort: 6 })
    .toFile(firstPath);

  await sharp(lastFrame, { raw: { width, height, channels: 4 } })
    .webp({ lossless: true, effort: 6 })
    .toFile(lastPath);

  const visWidthPx = unionMaxX >= unionMinX ? unionMaxX - unionMinX + 1 : width;
  const visHeightPx = unionMaxY >= unionMinY ? unionMaxY - unionMinY + 1 : height;
  const visCenterXPx =
    unionMaxX >= unionMinX ? (unionMinX + unionMaxX + 1) / 2 : width / 2;

  const manifest = {
    id,
    width,
    height,
    frameCount,
    durationMs,
    fps: Number(((frameCount * 1000) / durationMs).toFixed(2)),
    delays,
    visualCenterX: Number((visCenterXPx / width).toFixed(4)),
    visualTop: Number((unionMinY / height).toFixed(4)),
    visualBottom: Number(((unionMaxY + 1) / height).toFixed(4)),
    visualWidth: Number((visWidthPx / width).toFixed(4)),
    visualBoundsPx: {
      left: unionMinX,
      top: unionMinY,
      right: unionMaxX,
      bottom: unionMaxY,
      width: visWidthPx,
      height: visHeightPx,
    },
  };

  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");

  const sizes = {
    src: fs.statSync(input).size,
    once: fs.statSync(oncePath).size,
    first: fs.statSync(firstPath).size,
    last: fs.statSync(lastPath).size,
  };

  return { manifest, sizes };
}

async function measureMascots() {
  const manifest = {};
  console.log("Measuring mascot PNG visible bounding boxes (alpha > 8)...\n");

  for (const entry of MASCOT_SOURCES) {
    if (!fs.existsSync(entry.input)) {
      throw new Error(`Missing mascot asset: ${entry.input}`);
    }
    const meta = await sharp(entry.input, { animated: true }).metadata();
    const pages = meta.pages || 1;
    const { data, info } = await sharp(entry.input)
      .ensureAlpha()
      .raw()
      .toBuffer({ resolveWithObject: true });

    const width = info.width;
    const height = info.height;
    let minX = width;
    let minY = height;
    let maxX = -1;
    let maxY = -1;

    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        if (data[(y * width + x) * 4 + 3] > 8) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }

    const bbox = {
      x: minX,
      y: minY,
      w: maxX >= minX ? maxX - minX + 1 : width,
      h: maxY >= minY ? maxY - minY + 1 : height,
    };

    manifest[entry.id] = {
      id: entry.id,
      src: entry.src,
      animated: pages > 1,
      width,
      height,
      bbox,
    };

    console.log(
      `[${entry.id}] ${entry.src} -> ${width}x${height} | animated=${pages > 1} | bbox=${JSON.stringify(bbox)}`
    );
  }

  fs.writeFileSync(
    MASCOTS_MANIFEST_PATH,
    JSON.stringify(manifest, null, 2) + "\n"
  );
  console.log(`\nWrote ${path.relative(ROOT, MASCOTS_MANIFEST_PATH)}`);
}

async function main() {
  const mascotsOnly = process.argv.includes("--mascots-only");
  await measureMascots();
  if (mascotsOnly) return;

  console.log("\nBuilding coalesced lossless WebP persona assets...\n");
  for (const entry of PERSONA_SOURCES) {
    const { manifest, sizes } = await processPersona(entry);
    console.log(
      `[${manifest.id}] ${manifest.width}x${manifest.height} | ${manifest.frameCount} frames @ ${manifest.fps} fps | ${manifest.durationMs} ms`
    );
    console.log(
      `  visualCenterX=${manifest.visualCenterX}, visualTop=${manifest.visualTop}, visualBottom=${manifest.visualBottom}, visualWidth=${manifest.visualWidth}`
    );
    console.log(
      `  sizes: gif=${formatBytes(sizes.src)} -> once.webp=${formatBytes(sizes.once)}, first.webp=${formatBytes(sizes.first)}, last.webp=${formatBytes(sizes.last)}\n`
    );
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
