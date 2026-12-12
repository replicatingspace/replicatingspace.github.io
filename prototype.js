const body = document.body
const theme = document.querySelector('#theme')
const motion = document.querySelector('#motion')
const canvas = document.querySelector('canvas')
const ctx = canvas.getContext('2d')
let light = false

const tau = 2 * Math.PI
const base = document.createElement('canvas')
const b = base.getContext('2d')
const clamp = x => Math.max(0, Math.min(1, x))
const ease = x => clamp(x) ** 2 * (3 - 2 * clamp(x))
function gradient(c, x, y, dx, dy, colors) {
  const g = c.createLinearGradient(x, y, x + dx, y + dy)
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color))
  return g
}
function glow(c, x, y, w, h, color) {
  c.save()
  c.translate(x, y)
  c.scale(w, h)
  const g = c.createRadialGradient(0, 0, 0, 0, 0, 1)
  g.addColorStop(0, color)
  g.addColorStop(1, color.slice(0, 7) + '00')
  c.fillStyle = g
  c.fillRect(-1, -1, 2, 2)
  c.restore()
}
function line(c, x, y, X, Y, color, width = 1) {
  c.beginPath()
  c.moveTo(x, y)
  c.lineTo(X, Y)
  c.strokeStyle = color
  c.lineWidth = width
  c.stroke()
}
function ring(y, r, color, width = 1, start = 0, end = tau) {
  b.beginPath()
  b.ellipse(400, y, r, r * .365, 0, start, end)
  if (width) {
    b.strokeStyle = color
    b.lineWidth = width
    b.stroke()
  } else {
    b.fillStyle = color
    b.fill()
  }
}
function apparatus() {
  const hair = light ? '#23587835' : '#85c3ff35'
  const ice = light ? '#067fa7' : '#aeedff'
  const metal = gradient(b, 182, 0, 436, 0, ['#17263b','#63788d','#1b2c40','#091220','#32465b','#8294a4','#19283d','#060d18','#3c5169','#101b2b','#647e95'])
  glow(b, 400, 397, 380, 380, light ? '#83c5e040' : '#224c7575')
  for (let i = -9; i <= 9; i++) {
    for (const dir of [-1, 1]) line(b, 0, 560 + i*42 - dir*167, 800, 560 + i*42 + dir*167, light ? '#30628916' : '#98cfff12')
  }
  for (const r of [246, 275, 342]) ring(565, r, hair)
  for (let i = 0; i < 120; i++) {
    const a = i * tau / 120
    const r = i % 5 ? 279 : 287
    line(b, 400+275*Math.cos(a), 565+100*Math.sin(a), 400+r*Math.cos(a), 565+r*.365*Math.sin(a), hair)
  }
  glow(b, 400, 578, 266, 110, '#000818ed')
  glow(b, 400, 568, 298, 123, '#34caff55')
  for (let y = 581; y >= 549; y--) {
    const offset = y - 549
    ring(y, offset > 26 ? 204 : 218, offset === 25 ? '#7593a2' : offset === 14 ? '#9adcff' : [13,15,22,5].includes(offset) ? '#030c17' : metal, 0)
  }
  ring(549, 218, '#92b3ce')
  ring(549, 216, gradient(b, 220, 500, 310, 106, ['#53677e','#19293b','#364e67','#0e1d2f','#6a8298']), 0)
  ring(549, 210, '#0b1725', 3)
  ring(549, 204, '#adcee280')
  ring(549, 190, '#0a1523', 0)
  ring(549, 188, '#52738d', 2)
  ring(549, 173, '#1d3952', 7)
  ring(549, 163, '#75dbff', 1.5)
  ring(549, 158, '#28445d', 3)
  for (let i = 0; i < 16; i++) {
    const a = i*tau/16
    ring(549, 197, '#071422', 10, a, a+.012)
    ring(549, 197, '#cef6ff', 2, a+.022, a+.063)
    ring(549, 178, ice, 2, a+.09, a+.32)
    if (i < 8) ring(562, 218, '#c4faff', 2, a+.07, a+.31)
  }
  for (let r = 42; r < 150; r += 22) ring(549, r, '#65ceff55', .7)
  glow(b, 400, 549, 205, 71, '#42dfff97')
  glow(b, 400, 549, 112, 27, '#adffffb5')
  for (let i = 0; i < 50; i++) {
    const x = 400 + 151*Math.sin(i*27)
    const y = 548 + Math.cos(i*27)*53
    const top = 115 + (i*73)%300
    line(b, x, top, x, y, gradient(b, x, top, 0, y-top, ['#62ceff00',light ? '#0084bd41' : '#88e7ff55']), i%4 ? .55 : 1)
  }
}

const blocks = []
for (let z = -1; z <= 1; z++) {
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) blocks.push({x,y,z, rank: Math.abs(x)+Math.abs(y)+Math.abs(z)})
  }
}
blocks.sort((a,b) => a.x+a.y+a.z-b.x-b.y-b.z)
function cube(x, y, core, shade, flash) {
  ctx.save()
  ctx.translate(x, y)
  const h = 53, w = 43, d = 18
  const top = core ? ['#f9ffff','#60edff'] : ['#b3cce2','#526e8b','#243950','#85a1b8']
  const left = core ? ['#53eaff','#008cce'] : ['#455e79','#14253c','#324961']
  const right = core ? ['#c5ffff','#00bbf2'] : ['#192c45','#07111f','#22354a']
  function face(points, colors, dx, dy) {
    ctx.beginPath()
    for (const [X,Y] of points) ctx.lineTo(X,Y)
    ctx.closePath()
    ctx.fillStyle = gradient(ctx, ...points[0], dx, dy, colors)
    ctx.fill()
    if (shade || flash) {
      ctx.fillStyle = `rgba(112,218,255,${shade+flash*.65})`
      ctx.fill()
    }
    ctx.strokeStyle = core ? '#ecffff' : '#badaf4be'
    ctx.lineWidth = 1.15
    ctx.stroke()
    ctx.save()
    ctx.clip()
    ctx.lineWidth = 4.8
    ctx.strokeStyle = '#c6edff29'
    ctx.stroke()
    ctx.restore()
  }
  face([[-w,0],[0,d],[0,d+h],[-w,h]], left, 36, h)
  face([[0,d],[w,0],[w,h],[0,d+h]], right, 45, 36)
  face([[-w,0],[0,-d],[w,0],[0,d]], top, 67, 20)
  line(ctx, -w,0,0,d,'#eefaffcc',1.4)
  line(ctx, 0,d,w,0,'#bcf5ff',1.1)
  if (core || flash > .1) glow(ctx, 0, 18, 81, 77, core ? '#3eefffbb' : '#96ebff66')
  ctx.restore()
}

let time = 4.9
function draw() {
  const t = time % 10
  const shape = Math.floor(time / 10) % 3
  const deploy = ease((t-7.6)/2.2)
  const power = ease(t/.8)*(1-ease((t-8.6)/1.4))
  ctx.clearRect(0,0,800,800)
  ctx.drawImage(base,0,0,800,800)
  ctx.globalAlpha = power
  glow(ctx,400,534,178,138,'#34cbff56')
  glow(ctx,400,546,110,15,'#d9ffffcd')
  for (let i = 1; i <= 164; i++) {
    const a = i*41.17
    const f = (i*.618 + t*(.1 + i%4*.03))%1
    const x = 400 + Math.cos(a)*(40+i%117)
    const y = 550 + Math.sin(a)*38 - f*(185+i%5*63)
    ctx.globalAlpha = power*Math.sin(f*3.14)*.85
    line(ctx,x,y,x,y+1.8+i%3,light ? '#0085ba' : '#a2ebff',i%3 ? 1 : 2)
  }
  const center = 302 - deploy*235 - 4*Math.sin(t*1.5)
  for (const {x,y,z,rank} of blocks) {
    if (shape === 0 && ((x===1 && y===1 && z>=0) || (x===-1 && y===1 && z===1))) continue
    if (shape === 1 && rank > 1 && z !== -1 && !(x===0 && z===0)) continue
    if (shape === 2 && rank > 1 && (x!==0 && y!==0 || z===1)) continue
    const start = rank ? .6 + rank*.65 + ((x*3+y*5+z*7+20)%9)*.13 : .25
    const progress = ease((t-start)/1.55)
    if (!progress) continue
    const gap = 1-progress
    const X = 400+(x-y)*(46+gap*66)
    const Y = center+(x+y)*(19.5+gap*22)-z*(58+gap*70)+gap*56
    ctx.globalAlpha = progress*(1-ease((deploy-.3)/.7))
    cube(X,Y,!rank,rank && (x+y+z+3)%3===0 ? .12 : 0,gap)
    if (!rank) glow(ctx,X,Y,165,158,'#04cbff66')
  }
  ctx.globalAlpha = power*(1-deploy)
  glow(ctx,400,center+63,110,82,'#16caff47')
  ctx.globalAlpha = 1
}
function resize() {
  const size = Math.min(1700, Math.round(canvas.clientWidth*devicePixelRatio))
  canvas.width = canvas.height = base.width = base.height = size
  for (const c of [ctx,b]) c.setTransform(size/800,0,0,size/800,0,0)
  apparatus()
  draw()
}
new ResizeObserver(resize).observe(canvas)
theme.onclick = () => {
  light = body.classList.toggle('light')
  theme.setAttribute('aria-label', `Switch to ${light ? 'dark' : 'light'} theme`)
  resize()
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
let paused = false
let frame, last
function animate(now) {
  if (now-last >= 32) {
    time += Math.min(now-last,100)/1000
    last = now
    draw()
  }
  frame = requestAnimationFrame(animate)
}
function playback() {
  cancelAnimationFrame(frame)
  motion.hidden = reduced.matches || navigator.hardwareConcurrency <= 2 || navigator.deviceMemory <= 2
  if (motion.hidden) {
    time = 5.8
    draw()
  } else if (!paused && !document.hidden) {
    last = performance.now()
    frame = requestAnimationFrame(animate)
  }
}
motion.onclick = () => {
  paused = !paused
  motion.querySelector('span').textContent = paused ? 'Play animation' : 'Pause animation'
  motion.querySelector('path').setAttribute('d',paused ? 'M3 1l10 6-10 6Z' : 'M3 2h2v10H3zm6 0h2v10H9z')
  playback()
}
reduced.onchange = playback
document.addEventListener('visibilitychange',playback)
resize()
playback()
