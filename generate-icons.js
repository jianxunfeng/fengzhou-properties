/**
 * 生成 PWA 图标 (192x192 和 512x512)
 * 纯色背景 + 文字 — 无需任何依赖
 */
const fs = require('fs');
const path = require('path');
const { createCanvas } = (() => { try { return require('canvas'); } catch { return {}; } })();

// 如果没有 canvas 库，使用纯二进制方式生成简单PNG
function generateSimplePNG(size, color, text) {
  // 如果没有canvas，生成一个简单的最小PNG（纯色方块）
  if (!createCanvas) {
    return generateMinimalPNG(size, color);
  }

  const canvas = createCanvas(size, size);
  const ctx = canvas.getContext('2d');

  // 背景
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, size, size);

  // 内框
  const margin = size * 0.15;
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = size * 0.04;
  ctx.strokeRect(margin, margin, size - margin * 2, size - margin * 2);

  // 文字
  const fontSize = size * 0.35;
  ctx.fillStyle = '#ffffff';
  ctx.font = `${fontSize}px sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, size / 2, size / 2);

  return canvas.toBuffer('image/png');
}

// 无canvas时的后备方案：最小有效PNG
function generateMinimalPNG(size, color) {
  // 创建一个最小的有效PNG（纯色块）
  // PNG签名 + IHDR + IDAT + IEND
  const { encode } = (() => {
    const zlib = require('zlib');
    return { encode: (buf) => zlib.deflateSync(buf) };
  })();

  // 简单纯色PNG
  const r = parseInt(color.slice(1, 3), 16);
  const g = parseInt(color.slice(3, 5), 16);
  const b = parseInt(color.slice(5, 7), 16);

  // 原始像素数据（每行：filter byte + RGB*width）
  const rawData = Buffer.alloc(size * (1 + size * 3));
  for (let y = 0; y < size; y++) {
    const offset = y * (1 + size * 3);
    rawData[offset] = 0; // filter: none
    for (let x = 0; x < size; x++) {
      rawData[offset + 1 + x * 3] = r;
      rawData[offset + 2 + x * 3] = g;
      rawData[offset + 3 + x * 3] = b;
    }
  }

  const compressed = encode(rawData);

  // 构建PNG
  const chunks = [];
  // PNG signature
  chunks.push(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  // IHDR
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0); ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; ihdr[9] = 2; // 8bit RGB
  chunks.push(createChunk('IHDR', ihdr));
  // IDAT
  chunks.push(createChunk('IDAT', compressed));
  // IEND
  chunks.push(createChunk('IEND', Buffer.alloc(0)));

  return Buffer.concat(chunks);
}

function createChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeB = Buffer.from(type, 'ascii');
  const crc = crc32(Buffer.concat([typeB, data]));
  const crcB = Buffer.alloc(4);
  crcB.writeUInt32BE(crc, 0);
  return Buffer.concat([len, typeB, data, crcB]);
}

function crc32(buf) {
  let crc = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    crc ^= buf[i];
    for (let j = 0; j < 8; j++) {
      crc = (crc >>> 1) ^ (crc & 1 ? 0xEDB88320 : 0);
    }
  }
  return (crc ^ 0xFFFFFFFF) >>> 0;
}

// 生成图标
const publicDir = path.join(__dirname, 'public');
const distDir = path.join(__dirname, 'dist3');

[publicDir, distDir].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

try {
  const icon192 = generateSimplePNG(192, '#1E2A3A', '风舟');
  const icon512 = generateSimplePNG(512, '#1E2A3A', '风舟');

  [publicDir, distDir].forEach(dir => {
    fs.writeFileSync(path.join(dir, 'icon-192.png'), icon192);
    fs.writeFileSync(path.join(dir, 'icon-512.png'), icon512);
  });

  console.log('✅ PWA图标已生成 (192x192 + 512x512)');
} catch (e) {
  console.log('⚠️ 图标生成失败:', e.message);
  console.log('  可以手动放置 icon-192.png 和 icon-512.png 到 public/ 目录');
}
