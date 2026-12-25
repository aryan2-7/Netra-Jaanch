// Shrinks a square photo the same way Python (Pillow, bilinear) did for the training photos.
// The browser's own drawImage does it differently, and that moved scores by up to 0.05.

// which of the old pixels go into each new pixel, and how much each one counts
function plan(from, to) {
  const scale = from / to
  const reach = Math.max(1, scale)
  return Array.from({ length: to }, (_, i) => {
    const mid = (i + 0.5) * scale
    const start = Math.max(0, Math.floor(mid - reach + 0.5))
    const end = Math.min(from, Math.floor(mid + reach + 0.5))
    const share = []
    for (let j = start; j < end; j++) share.push(Math.max(0, 1 - Math.abs(j + 0.5 - mid) / reach))
    const sum = share.reduce((a, b) => a + b, 0)
    return { start, share: share.map((v) => v / sum) }
  })
}

// takes and gives back ImageData. to is the new width and height
export function shrink(photo, to) {
  const from = photo.width
  const steps = plan(from, to)
  const out = new ImageData(to, to)
  // sideways first, then down, rounded to whole numbers in between. Pillow does it in this order
  const half = new Uint8Array(from * to * 3)
  for (let y = 0; y < from; y++) {
    for (let x = 0; x < to; x++) {
      const { start, share } = steps[x]
      for (let c = 0; c < 3; c++) {
        let v = 0.5
        for (let k = 0; k < share.length; k++) v += share[k] * photo.data[(y * from + start + k) * 4 + c]
        half[(y * to + x) * 3 + c] = v
      }
    }
  }
  for (let y = 0; y < to; y++) {
    const { start, share } = steps[y]
    for (let x = 0; x < to; x++) {
      for (let c = 0; c < 3; c++) {
        let v = 0.5
        for (let k = 0; k < share.length; k++) v += share[k] * half[((start + k) * to + x) * 3 + c]
        out.data[(y * to + x) * 4 + c] = Math.floor(v)
      }
      out.data[(y * to + x) * 4 + 3] = 255
    }
  }
  return out
}
