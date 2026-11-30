/**
 * Procedural textures. The demo ships no image files: every surface is painted into a canvas at
 * boot, which keeps the download tiny, guarantees a coherent palette and lets grime scale with the
 * geometry. Results are cached, so repeated materials share one GPU texture.
 */
import * as THREE from 'three'

const cache = new Map<string, THREE.Texture>()

function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function canvas(size = 512): { c: HTMLCanvasElement; ctx: CanvasRenderingContext2D } {
  const c = document.createElement('canvas')
  c.width = size
  c.height = size
  const ctx = c.getContext('2d')!
  return { c, ctx }
}

function finish(c: HTMLCanvasElement, repeat = 1, aniso = 4): THREE.Texture {
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.wrapS = THREE.RepeatWrapping
  tex.wrapT = THREE.RepeatWrapping
  tex.repeat.set(repeat, repeat)
  tex.anisotropy = aniso
  tex.needsUpdate = true
  return tex
}

function noiseOverlay(ctx: CanvasRenderingContext2D, size: number, amount: number, rand: () => number, alpha = 0.5): void {
  const img = ctx.getImageData(0, 0, size, size)
  const data = img.data
  for (let i = 0; i < data.length; i += 4) {
    const n = (rand() - 0.5) * amount
    data[i] = Math.max(0, Math.min(255, data[i] + n))
    data[i + 1] = Math.max(0, Math.min(255, data[i + 1] + n))
    data[i + 2] = Math.max(0, Math.min(255, data[i + 2] + n))
    if (alpha < 1) data[i + 3] = Math.min(255, data[i + 3])
  }
  ctx.putImageData(img, 0, 0)
}

function stains(ctx: CanvasRenderingContext2D, size: number, rand: () => number, count: number, color: string, maxR = 90): void {
  for (let i = 0; i < count; i += 1) {
    const x = rand() * size
    const y = rand() * size
    const r = 8 + rand() * maxR
    const g = ctx.createRadialGradient(x, y, 0, x, y, r)
    g.addColorStop(0, color)
    g.addColorStop(1, 'rgba(0,0,0,0)')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
  }
}

function cracks(ctx: CanvasRenderingContext2D, size: number, rand: () => number, count: number): void {
  ctx.strokeStyle = 'rgba(12,12,12,0.55)'
  for (let i = 0; i < count; i += 1) {
    let x = rand() * size
    let y = rand() * size
    ctx.lineWidth = 0.6 + rand() * 1.4
    ctx.beginPath()
    ctx.moveTo(x, y)
    const steps = 4 + Math.floor(rand() * 7)
    for (let s = 0; s < steps; s += 1) {
      x += (rand() - 0.5) * 46
      y += (rand() - 0.5) * 46
      ctx.lineTo(x, y)
    }
    ctx.stroke()
  }
}

/** Coarse poured concrete with damp patches and hairline cracks. */
export function concreteTexture(): THREE.Texture {
  const key = 'concrete'
  if (cache.has(key)) return cache.get(key)!
  const size = 512
  const { c, ctx } = canvas(size)
  const rand = rng(1337)
  ctx.fillStyle = '#4c4c49'
  ctx.fillRect(0, 0, size, size)
  stains(ctx, size, rand, 26, 'rgba(26,28,24,0.28)', 120)
  stains(ctx, size, rand, 10, 'rgba(120,112,90,0.16)', 70)
  cracks(ctx, size, rand, 16)
  // Aggregate speckles.
  for (let i = 0; i < 2400; i += 1) {
    ctx.fillStyle = rand() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(0,0,0,0.08)'
    ctx.fillRect(rand() * size, rand() * size, 1.5, 1.5)
  }
  noiseOverlay(ctx, size, 22, rand)
  const tex = finish(c, 1)
  cache.set(key, tex)
  return tex
}

/** Dirty ceramic floor tiles with dark grout and scuffed traffic lanes. */
export function tileTexture(): THREE.Texture {
  const key = 'tile'
  if (cache.has(key)) return cache.get(key)!
  const size = 512
  const { c, ctx } = canvas(size)
  const rand = rng(99)
  ctx.fillStyle = '#2b2c29'
  ctx.fillRect(0, 0, size, size)
  const cells = 4
  const step = size / cells
  for (let y = 0; y < cells; y += 1) {
    for (let x = 0; x < cells; x += 1) {
      const shade = 118 + Math.floor(rand() * 26)
      ctx.fillStyle = `rgb(${shade},${shade + 2},${shade - 6})`
      ctx.fillRect(x * step + 3, y * step + 3, step - 6, step - 6)
      // Highlight bevel.
      ctx.fillStyle = 'rgba(255,255,255,0.06)'
      ctx.fillRect(x * step + 3, y * step + 3, step - 6, 2)
    }
  }
  stains(ctx, size, rand, 22, 'rgba(30,24,16,0.3)', 100)
  stains(ctx, size, rand, 6, 'rgba(90,30,20,0.12)', 60)
  cracks(ctx, size, rand, 10)
  noiseOverlay(ctx, size, 16, rand)
  const tex = finish(c, 1)
  cache.set(key, tex)
  return tex
}

/** Riveted steel plating with rust streaks. */
export function metalTexture(): THREE.Texture {
  const key = 'metal'
  if (cache.has(key)) return cache.get(key)!
  const size = 512
  const { c, ctx } = canvas(size)
  const rand = rng(2024)
  const g = ctx.createLinearGradient(0, 0, size, size)
  g.addColorStop(0, '#3d4247')
  g.addColorStop(0.5, '#33383d')
  g.addColorStop(1, '#41474c')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  // Panel seams.
  ctx.strokeStyle = 'rgba(10,12,14,0.7)'
  ctx.lineWidth = 3
  for (let i = 0; i <= 2; i += 1) {
    ctx.beginPath()
    ctx.moveTo(0, (i * size) / 2)
    ctx.lineTo(size, (i * size) / 2)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo((i * size) / 2, 0)
    ctx.lineTo((i * size) / 2, size)
    ctx.stroke()
  }
  // Rivets.
  for (let y = 16; y < size; y += 64) {
    for (let x = 16; x < size; x += 64) {
      ctx.fillStyle = 'rgba(20,22,24,0.9)'
      ctx.beginPath()
      ctx.arc(x, y, 3.2, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(190,200,210,0.16)'
      ctx.beginPath()
      ctx.arc(x - 0.8, y - 1.1, 1.6, 0, Math.PI * 2)
      ctx.fill()
    }
  }
  // Rust weeping downwards.
  for (let i = 0; i < 40; i += 1) {
    const x = rand() * size
    const y = rand() * size * 0.6
    const len = 20 + rand() * 150
    const grd = ctx.createLinearGradient(x, y, x, y + len)
    grd.addColorStop(0, 'rgba(112,54,26,0.5)')
    grd.addColorStop(1, 'rgba(112,54,26,0)')
    ctx.fillStyle = grd
    ctx.fillRect(x, y, 1 + rand() * 6, len)
  }
  stains(ctx, size, rand, 12, 'rgba(96,48,20,0.3)', 70)
  noiseOverlay(ctx, size, 18, rand)
  const tex = finish(c, 1)
  cache.set(key, tex)
  return tex
}

/** Peeling institutional paint: cream above, green dado below, heavy grime at the join. */
export function paintedTexture(): THREE.Texture {
  const key = 'painted'
  if (cache.has(key)) return cache.get(key)!
  const size = 512
  const { c, ctx } = canvas(size)
  const rand = rng(7)
  ctx.fillStyle = '#8d8a76'
  ctx.fillRect(0, 0, size, size)
  ctx.fillStyle = '#4d5c4a'
  ctx.fillRect(0, size * 0.62, size, size * 0.38)
  ctx.fillStyle = 'rgba(20,20,16,0.5)'
  ctx.fillRect(0, size * 0.62 - 3, size, 6)
  // Peeling flakes.
  for (let i = 0; i < 130; i += 1) {
    const x = rand() * size
    const y = rand() * size
    const w = 6 + rand() * 26
    const h = 4 + rand() * 18
    ctx.fillStyle = rand() > 0.5 ? 'rgba(70,66,52,0.55)' : 'rgba(140,136,116,0.4)'
    ctx.beginPath()
    ctx.ellipse(x, y, w / 2, h / 2, rand() * Math.PI, 0, Math.PI * 2)
    ctx.fill()
  }
  stains(ctx, size, rand, 18, 'rgba(30,26,16,0.28)', 110)
  stains(ctx, size, rand, 8, 'rgba(60,80,50,0.22)', 60)
  noiseOverlay(ctx, size, 20, rand)
  const tex = finish(c, 1)
  cache.set(key, tex)
  return tex
}

/** Weathered timber for crates and pallets. */
export function woodTexture(): THREE.Texture {
  const key = 'wood'
  if (cache.has(key)) return cache.get(key)!
  const size = 512
  const { c, ctx } = canvas(size)
  const rand = rng(45)
  ctx.fillStyle = '#6a5334'
  ctx.fillRect(0, 0, size, size)
  for (let i = 0; i < 60; i += 1) {
    const y = rand() * size
    ctx.strokeStyle = `rgba(${30 + rand() * 30},${22 + rand() * 20},${12 + rand() * 12},0.5)`
    ctx.lineWidth = 0.8 + rand() * 2.4
    ctx.beginPath()
    ctx.moveTo(0, y)
    for (let x = 0; x <= size; x += 32) ctx.lineTo(x, y + Math.sin(x * 0.03 + i) * 3)
    ctx.stroke()
  }
  // Plank seams.
  ctx.strokeStyle = 'rgba(20,14,8,0.75)'
  ctx.lineWidth = 4
  for (let i = 0; i <= 4; i += 1) {
    ctx.beginPath()
    ctx.moveTo(0, (i * size) / 4)
    ctx.lineTo(size, (i * size) / 4)
    ctx.stroke()
  }
  noiseOverlay(ctx, size, 16, rand)
  const tex = finish(c, 1)
  cache.set(key, tex)
  return tex
}

/** Dark grate pattern with alpha, used on ventilation covers. */
export function grateTexture(): THREE.Texture {
  const key = 'grate'
  if (cache.has(key)) return cache.get(key)!
  const size = 256
  const { c, ctx } = canvas(size)
  ctx.fillStyle = '#0c0d0e'
  ctx.fillRect(0, 0, size, size)
  ctx.strokeStyle = '#5b6167'
  ctx.lineWidth = 10
  for (let i = 0; i <= 8; i += 1) {
    ctx.beginPath()
    ctx.moveTo((i * size) / 8, 0)
    ctx.lineTo((i * size) / 8, size)
    ctx.stroke()
    ctx.beginPath()
    ctx.moveTo(0, (i * size) / 8)
    ctx.lineTo(size, (i * size) / 8)
    ctx.stroke()
  }
  const tex = finish(c, 1)
  cache.set(key, tex)
  return tex
}

/** Diagonal hazard stripes. */
export function hazardTexture(): THREE.Texture {
  const key = 'hazard'
  if (cache.has(key)) return cache.get(key)!
  const size = 256
  const { c, ctx } = canvas(size)
  const rand = rng(3)
  ctx.fillStyle = '#c9a227'
  ctx.fillRect(0, 0, size, size)
  ctx.fillStyle = '#1b1b18'
  ctx.save()
  ctx.translate(size / 2, size / 2)
  ctx.rotate(-Math.PI / 4)
  for (let x = -size * 1.5; x < size * 1.5; x += 64) ctx.fillRect(x, -size, 32, size * 2)
  ctx.restore()
  stains(ctx, size, rand, 16, 'rgba(40,34,16,0.4)', 60)
  noiseOverlay(ctx, size, 22, rand)
  const tex = finish(c, 1)
  cache.set(key, tex)
  return tex
}

/** A readable label plate. `variant` selects the colour language. */
export function signTexture(text: string, variant: 'plate' | 'warning' | 'exit' | 'chalk' = 'plate', sub = ''): THREE.Texture {
  const key = `sign:${text}:${variant}:${sub}`
  if (cache.has(key)) return cache.get(key)!
  const w = 512
  const h = 160
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  const bg = variant === 'exit' ? '#123d2a' : variant === 'warning' ? '#7a1c14' : variant === 'chalk' ? '#1b1d19' : '#2a2c2b'
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = variant === 'warning' ? '#e8c25a' : '#b9b49f'
  ctx.lineWidth = 6
  ctx.strokeRect(7, 7, w - 14, h - 14)
  ctx.fillStyle = variant === 'warning' ? '#f3d98a' : variant === 'exit' ? '#b8ffcf' : '#d8d2bb'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  const fontSize = text.length > 18 ? 34 : text.length > 12 ? 42 : 52
  ctx.font = `600 ${fontSize}px ManusCC0, system-ui, sans-serif`
  ctx.fillText(text.toUpperCase(), w / 2, sub ? h / 2 - 16 : h / 2)
  if (sub) {
    ctx.font = '400 24px ManusCC0, system-ui, sans-serif'
    ctx.fillStyle = 'rgba(220,214,190,0.75)'
    ctx.fillText(sub.toUpperCase(), w / 2, h / 2 + 34)
  }
  // Wear.
  const rand = rng(text.length * 97 + 11)
  for (let i = 0; i < 40; i += 1) {
    ctx.fillStyle = `rgba(0,0,0,${0.1 + rand() * 0.25})`
    ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 18, 1 + rand() * 6)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  cache.set(key, tex)
  return tex
}

/** CRT / terminal screen face with scanlines and a soft glow. */
export function screenTexture(kind: 'terminal' | 'security' | 'generator' | 'systems' | 'dead' = 'terminal'): THREE.Texture {
  const key = `screen:${kind}`
  if (cache.has(key)) return cache.get(key)!
  const size = 256
  const { c, ctx } = canvas(size)
  const rand = rng(kind.length * 31 + 5)
  const dead = kind === 'dead'
  ctx.fillStyle = dead ? '#0a0b0b' : '#04120d'
  ctx.fillRect(0, 0, size, size)
  if (!dead) {
    const tint = kind === 'security' ? '#7dffcf' : kind === 'generator' ? '#ffb066' : '#8fe8ff'
    ctx.fillStyle = tint
    ctx.font = '600 18px monospace'
    ctx.fillText(kind === 'systems' ? 'DISTRIBUIÇÃO' : kind === 'security' ? 'CAM 04' : 'SISTEMA', 14, 30)
    for (let i = 0; i < 14; i += 1) {
      const y = 52 + i * 13
      ctx.fillStyle = `${tint}${i % 4 === 0 ? 'cc' : '66'}`
      ctx.fillRect(14, y, 40 + rand() * 190, 4)
    }
    if (kind === 'security') {
      ctx.strokeStyle = '#7dffcf88'
      ctx.strokeRect(150, 140, 90, 80)
      ctx.beginPath()
      ctx.moveTo(150, 220)
      ctx.lineTo(240, 140)
      ctx.stroke()
    }
    // Scanlines.
    ctx.fillStyle = 'rgba(0,0,0,0.28)'
    for (let y = 0; y < size; y += 4) ctx.fillRect(0, y, size, 1.5)
    const glow = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size * 0.8)
    glow.addColorStop(0, 'rgba(255,255,255,0.12)')
    glow.addColorStop(1, 'rgba(0,0,0,0.6)')
    ctx.fillStyle = glow
    ctx.fillRect(0, 0, size, size)
  }
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  cache.set(key, tex)
  return tex
}

/** Wall poster with the station's own branding. */
export function posterTexture(title: string, lines: string[]): THREE.Texture {
  const key = `poster:${title}:${lines.join('|')}`
  if (cache.has(key)) return cache.get(key)!
  const w = 384
  const h = 512
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  const ctx = c.getContext('2d')!
  ctx.fillStyle = '#c9bfa2'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#20221f'
  ctx.fillRect(0, 0, w, 96)
  ctx.fillStyle = '#d9cfae'
  ctx.font = '700 38px ManusCC0, system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText(title.toUpperCase(), w / 2, 62)
  ctx.fillStyle = '#2a2c27'
  ctx.font = '400 22px ManusCC0, system-ui, sans-serif'
  ctx.textAlign = 'left'
  lines.forEach((line, i) => ctx.fillText(line, 28, 150 + i * 34))
  const rand = rng(title.length * 13)
  for (let i = 0; i < 70; i += 1) {
    ctx.fillStyle = `rgba(60,50,30,${0.05 + rand() * 0.18})`
    ctx.fillRect(rand() * w, rand() * h, 2 + rand() * 26, 2 + rand() * 10)
  }
  ctx.strokeStyle = 'rgba(30,26,18,0.6)'
  ctx.lineWidth = 4
  ctx.strokeRect(10, 10, w - 20, h - 20)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  cache.set(key, tex)
  return tex
}

/** Soft radial shadow used under props instead of real-time shadow maps. */
export function blobShadowTexture(): THREE.Texture {
  const key = 'blob'
  if (cache.has(key)) return cache.get(key)!
  const size = 128
  const { c, ctx } = canvas(size)
  const g = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2)
  g.addColorStop(0, 'rgba(0,0,0,0.62)')
  g.addColorStop(0.55, 'rgba(0,0,0,0.32)')
  g.addColorStop(1, 'rgba(0,0,0,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, size, size)
  const tex = new THREE.CanvasTexture(c)
  cache.set(key, tex)
  return tex
}
