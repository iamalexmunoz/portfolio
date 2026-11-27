/**
 * Iconos pixelados: cada uno es un mapa de bits de 7×7 ("X" = píxel encendido) que se dibuja
 * como rectángulos SVG con bordes duros. Se escalan sin perder el aspecto de píxel.
 */
const ICONS = {
  play: ['X......', 'XXX....', 'XXXXX..', 'XXXXXXX', 'XXXXX..', 'XXX....', 'X......'],
  pause: ['XX...XX', 'XX...XX', 'XX...XX', 'XX...XX', 'XX...XX', 'XX...XX', 'XX...XX'],
  sound: ['...X...', '..XX..X', 'XXXX.X.', 'XXXX.X.', 'XXXX.X.', '..XX..X', '...X...'],
  muted: ['...X...', '..XX...', 'XXXXX.X', 'XXXX.X.', 'XXXXX.X', '..XX...', '...X...'],
  expand: ['XXX.XXX', 'X.....X', 'X.....X', '.......', 'X.....X', 'X.....X', 'XXX.XXX'],
  collapse: ['..X.X..', '..X.X..', 'XXX.XXX', '.......', 'XXX.XXX', '..X.X..', '..X.X..'],
  sun: ['X..X..X', '.X...X.', '..XXX..', 'XXXXXXX', '..XXX..', '.X...X.', 'X..X..X'],
  moon: ['..XXX..', '.XX....', 'XX.....', 'XX.....', 'XX.....', '.XX....', '..XXX..'],
} as const

export type PixelIconName = keyof typeof ICONS

export function PixelIcon({ name, size = 14 }: { name: PixelIconName; size?: number }) {
  const rows = ICONS[name]
  const cells: Array<{ x: number; y: number }> = []
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) if (row[x] === 'X') cells.push({ x, y })
  })

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 7 7"
      shapeRendering="crispEdges"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      {cells.map(({ x, y }) => (
        <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} />
      ))}
    </svg>
  )
}
