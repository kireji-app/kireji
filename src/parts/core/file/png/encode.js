const rowStride = WIDTH + 1  // 1 filter byte + WIDTH index bytes.
const filteredRows = new Uint8Array(HEIGHT * rowStride)
for (let y = 0; y < HEIGHT; y++) {
 filteredRows[y * rowStride] = 0  // Filter type: none.
 for (let x = 0; x < WIDTH; x++)
  filteredRows[y * rowStride + 1 + x] = PIXEL_INDICES[y * WIDTH + x]
}

// No compression.
const BLOCK_MAX = 65535
const deflateBlocks = []
for (let offset = 0; offset < filteredRows.length; offset += BLOCK_MAX) {
 const block = filteredRows.slice(offset, offset + BLOCK_MAX)
 const isFinal = offset + BLOCK_MAX >= filteredRows.length ? 1 : 0
 const len = block.length
 const nlen = (~len) & 0xFFFF
 deflateBlocks.push(
  isFinal,
  len & 0xFF, (len >>> 8) & 0xFF,
  nlen & 0xFF, (nlen >>> 8) & 0xFF,
  ...block
 )
}

// Zlib wrapper.
const idatData = [0x78, 0x01, ...deflateBlocks, ...FileUtils.uint32BE(FileUtils.adler32(filteredRows))]

const pngBytes = new Uint8Array([
 // Signature.
 137, 80, 78, 71, 13, 10, 26, 10,
 // IHDR: dimensions, 8-bit depth, color type 3 (indexed).
 ...PNG.makeChunk('IHDR', [...FileUtils.uint32BE(WIDTH), ...FileUtils.uint32BE(HEIGHT), 8, 3, 0, 0, 0]),
 // PLTE: RGB triplets.
 ...PNG.makeChunk('PLTE', PALETTE.flat()),
 // tRNS: palette index 0 is fully transparent.
 ...PNG.makeChunk('tRNS', [0x00]),
 // IDAT: zlib-wrapped deflate pixel data.
 ...PNG.makeChunk('IDAT', idatData),
 // IEND: empty terminator.
 ...PNG.makeChunk('IEND', [])
])

// Base 64.
let binary = ''
for (let i = 0; i < pngBytes.length; i += 1024)
 binary += String.fromCharCode(...pngBytes.subarray(i, i + 1024))

return btoa(binary)