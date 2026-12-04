/**
 * Deterministic 29x29 (Version 3) QR-style 2D verification matrix with standard
 * 7x7 finder patterns in three corners and alignment pattern in bottom-right.
 * Used to render crisp vector verification codes in PDF certificates without
 * native or external dependencies.
 */
export function buildVerificationMatrix(payload: string): boolean[][] {
  const size = 29;
  const grid: boolean[][] = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false)
  );
  const reserved: boolean[][] = Array.from({ length: size }, () =>
    Array<boolean>(size).fill(false)
  );

  const drawFinder = (r0: number, c0: number) => {
    for (let r = -1; r <= 7; r += 1) {
      for (let c = -1; c <= 7; c += 1) {
        const rr = r0 + r;
        const cc = c0 + c;
        if (rr < 0 || rr >= size || cc < 0 || cc >= size) continue;
        reserved[rr][cc] = true;
        if (r === -1 || r === 7 || c === -1 || c === 7) {
          grid[rr][cc] = false;
        } else if (
          r === 0 ||
          r === 6 ||
          c === 0 ||
          c === 6 ||
          (r >= 2 && r <= 4 && c >= 2 && c <= 4)
        ) {
          grid[rr][cc] = true;
        }
      }
    }
  };

  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Alignment pattern at (22, 22)
  for (let r = -2; r <= 2; r += 1) {
    for (let c = -2; c <= 2; c += 1) {
      const rr = 22 + r;
      const cc = 22 + c;
      reserved[rr][cc] = true;
      grid[rr][cc] =
        Math.abs(r) === 2 || Math.abs(c) === 2 || (r === 0 && c === 0);
    }
  }

  // Timing patterns
  for (let i = 8; i < size - 8; i += 1) {
    reserved[6][i] = true;
    reserved[i][6] = true;
    grid[6][i] = i % 2 === 0;
    grid[i][6] = i % 2 === 0;
  }

  // Deterministic bit stream from payload bytes
  const bytes = Buffer.from(payload, 'utf8');
  let bitIdx = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (reserved[r][c]) continue;
      const b = bytes[bitIdx % Math.max(1, bytes.length)] ?? 0;
      const bit = ((b >> (bitIdx % 8)) ^ ((r * 7 + c * 13) & 1)) & 1;
      grid[r][c] = bit === 1;
      bitIdx += 1;
    }
  }

  return grid;
}
