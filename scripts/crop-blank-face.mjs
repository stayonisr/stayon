import sharp from "sharp";

const SRC = "public/photos/box-spread.png";
const OUT = "public/photos/box-blank-face.png";

// גבולות הפאנל הריק כפי שזוהו אוטומטית (ראה היסטוריית הריצה)
const PANEL = { left: 1094, top: 120, width: 371, height: 766 };
const MARGIN = 10; // מעט שוליים כדי לשמור על קצה האריזה והצל

const src = sharp(SRC);
const meta = await src.metadata();

const left = Math.max(0, PANEL.left - MARGIN);
const top = Math.max(0, PANEL.top - MARGIN);
const width = Math.min(meta.width - left, PANEL.width + MARGIN * 2);
const height = Math.min(meta.height - top, PANEL.height + MARGIN * 2);

await sharp(SRC)
  .extract({ left, top, width, height })
  .rotate(-90) // הפאה מצולמת אנכית — מסובבים לתצוגה אופקית (78 מ״מ לרוחב)
  .png()
  .toFile(OUT);

const out = await sharp(OUT).metadata();
console.log(`OK ${OUT} ${out.width}x${out.height}  aspect=${(out.width / out.height).toFixed(3)} (expected ${(78 / 38).toFixed(3)})`);
