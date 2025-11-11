import type { FrameSpec } from '../types/polaroid'

const BASE_WIDTH = 1800
const BASE_HEIGHT = 2300

// Reduced border sizes for better decorative pattern visibility
const windowRect = { x: 120, y: 120, w: 1560, h: 1560 }
const captionRect = { x: 180, y: 1800, w: 1440, h: 340 }

const encodeSvg = (markup: string) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(markup.trim())}`

const makeOverlay = ({
  frameFill,
  stroke,
  shadow,
  noiseOpacity = 0.03,
  decorativePattern,
}: {
  frameFill: string
  stroke: string
  shadow: string
  noiseOpacity?: number
  decorativePattern?: string
}) =>
  encodeSvg(`
    <svg width="${BASE_WIDTH}" height="${BASE_HEIGHT}" viewBox="0 0 ${BASE_WIDTH} ${BASE_HEIGHT}" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <mask id="window-mask" maskUnits="userSpaceOnUse">
          <rect width="${BASE_WIDTH}" height="${BASE_HEIGHT}" rx="120" fill="white"/>
          <rect x="${windowRect.x}" y="${windowRect.y}" width="${windowRect.w}" height="${windowRect.h}" rx="48" fill="black"/>
        </mask>
        <mask id="border-only-mask" maskUnits="userSpaceOnUse">
          <rect width="${BASE_WIDTH}" height="${BASE_HEIGHT}" rx="120" fill="white"/>
          <rect x="100" y="100" width="${BASE_WIDTH - 200}" height="${BASE_HEIGHT - 200}" rx="50" fill="black"/>
        </mask>
        <filter id="shadow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="24" stdDeviation="28" flood-color="${shadow}" flood-opacity="0.5"/>
        </filter>
        <filter id="noise">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="4" stitchTiles="stitch"/>
          <feColorMatrix type="saturate" values="0"/>
        </filter>
        <filter id="paper-texture">
          <feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="5" result="noise"/>
          <feDiffuseLighting in="noise" lighting-color="white" surfaceScale="1.5">
            <feDistantLight azimuth="45" elevation="60"/>
          </feDiffuseLighting>
        </filter>
        ${decorativePattern || ''}
      </defs>
      <g filter="url(#shadow)">
        <rect width="${BASE_WIDTH}" height="${BASE_HEIGHT}" rx="120" fill="${frameFill}" mask="url(#window-mask)"/>
        <rect x="${captionRect.x}" y="${captionRect.y}" width="${captionRect.w}" height="${captionRect.h}" rx="32" fill="${frameFill}"/>
        ${decorativePattern ? `<rect width="${BASE_WIDTH}" height="${BASE_HEIGHT}" rx="120" fill="url(#decorative-pattern)" mask="url(#border-only-mask)" opacity="0.85"/>` : ''}
        <rect width="${BASE_WIDTH}" height="${BASE_HEIGHT}" rx="120" fill="black" filter="url(#noise)" opacity="${noiseOpacity}" mask="url(#window-mask)" style="mix-blend-mode: multiply"/>
        <rect width="${BASE_WIDTH}" height="${BASE_HEIGHT}" rx="120" fill="white" filter="url(#paper-texture)" opacity="0.15" mask="url(#window-mask)" style="mix-blend-mode: overlay"/>
        <rect width="${BASE_WIDTH}" height="${BASE_HEIGHT}" rx="120" fill="none" stroke="${stroke}" stroke-width="18" opacity="0.35"/>
      </g>
    </svg>
  `)

// Decorative pattern definitions
const marblePattern = `
  <pattern id="decorative-pattern" patternUnits="userSpaceOnUse" width="800" height="800">
    <rect width="800" height="800" fill="#1e3a5f"/>
    <g opacity="0.7">
      <path d="M0,400 Q200,350 400,380 T800,400" fill="none" stroke="#4a7ba7" stroke-width="60" opacity="0.4"/>
      <path d="M0,200 Q300,180 600,220 T800,200" fill="none" stroke="#6b9fd8" stroke-width="40" opacity="0.3"/>
      <path d="M0,600 Q250,620 500,590 T800,600" fill="none" stroke="#8ebce8" stroke-width="50" opacity="0.35"/>
      <ellipse cx="150" cy="300" rx="80" ry="120" fill="#93c5fd" opacity="0.25"/>
      <ellipse cx="650" cy="500" rx="100" ry="90" fill="#7eb3e8" opacity="0.2"/>
      <ellipse cx="400" cy="650" rx="70" ry="100" fill="#5a9dd8" opacity="0.3"/>
    </g>
  </pattern>
`

const floralPattern = `
  <pattern id="decorative-pattern" patternUnits="userSpaceOnUse" width="400" height="400">
    <rect width="400" height="400" fill="#f8e8f0"/>
    <g opacity="0.6">
      <circle cx="100" cy="100" r="40" fill="#ff69b4" opacity="0.3"/>
      <circle cx="90" cy="110" r="35" fill="#ff85c1" opacity="0.25"/>
      <circle cx="110" cy="110" r="35" fill="#ff85c1" opacity="0.25"/>
      <circle cx="100" cy="90" r="35" fill="#ff85c1" opacity="0.25"/>
      <path d="M100,140 Q100,180 90,200" fill="none" stroke="#4a9d5f" stroke-width="4"/>
      <ellipse cx="85" cy="185" rx="8" ry="15" fill="#6fb583" opacity="0.4"/>

      <circle cx="300" cy="300" r="35" fill="#ff1493" opacity="0.35"/>
      <circle cx="290" cy="310" r="30" fill="#ff69b4" opacity="0.3"/>
      <circle cx="310" cy="310" r="30" fill="#ff69b4" opacity="0.3"/>
      <circle cx="300" cy="290" r="30" fill="#ff69b4" opacity="0.3"/>
      <path d="M300,330 Q305,360 315,375" fill="none" stroke="#4a9d5f" stroke-width="3"/>
    </g>
  </pattern>
`

const goldLeafPattern = `
  <pattern id="decorative-pattern" patternUnits="userSpaceOnUse" width="600" height="600">
    <rect width="600" height="600" fill="#fef7e6"/>
    <g opacity="0.5">
      <ellipse cx="150" cy="200" rx="60" ry="20" fill="#d4af37" opacity="0.4" transform="rotate(-25 150 200)"/>
      <ellipse cx="450" cy="100" rx="50" ry="18" fill="#c9a227" opacity="0.45" transform="rotate(35 450 100)"/>
      <ellipse cx="300" cy="450" rx="55" ry="22" fill="#dbb945" opacity="0.35" transform="rotate(15 300 450)"/>
      <ellipse cx="100" cy="500" rx="45" ry="20" fill="#d4af37" opacity="0.4" transform="rotate(-40 100 500)"/>
      <ellipse cx="500" cy="400" rx="50" ry="19" fill="#c9a227" opacity="0.38" transform="rotate(20 500 400)"/>
      <path d="M200,150 Q220,160 230,180" fill="none" stroke="#b8941f" stroke-width="3" opacity="0.3"/>
      <path d="M400,250 Q420,270 410,300" fill="none" stroke="#b8941f" stroke-width="2" opacity="0.35"/>
    </g>
  </pattern>
`

const vintageFloralPattern = `
  <pattern id="decorative-pattern" patternUnits="userSpaceOnUse" width="500" height="500">
    <rect width="500" height="500" fill="#f5e6d3"/>
    <g opacity="0.5">
      <path d="M100,100 L120,80 L140,100 L120,120 Z" fill="#8b6f47" opacity="0.3"/>
      <path d="M95,95 L120,70 L145,95 L120,120 Z" fill="#a0826d" opacity="0.25"/>
      <circle cx="120" cy="100" r="15" fill="#c19a6b" opacity="0.35"/>

      <path d="M400,200 L415,185 L430,200 L415,215 Z" fill="#8b6f47" opacity="0.35"/>
      <path d="M395,195 L415,175 L435,195 L415,215 Z" fill="#a0826d" opacity="0.28"/>
      <circle cx="415" cy="200" r="12" fill="#c19a6b" opacity="0.32"/>

      <path d="M250,400 L265,385 L280,400 L265,415 Z" fill="#8b6f47" opacity="0.32"/>
      <circle cx="265" cy="400" r="13" fill="#c19a6b" opacity="0.3"/>

      <path d="M150,350 Q180,340 200,360" fill="none" stroke="#8b6f47" stroke-width="2" opacity="0.25"/>
      <path d="M350,120 Q380,110 400,130" fill="none" stroke="#8b6f47" stroke-width="2" opacity="0.28"/>
    </g>
  </pattern>
`

const makePreview = (fill: string, accent: string) =>
  encodeSvg(`
    <svg width="240" height="300" viewBox="0 0 240 300" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width="240" height="300" rx="28" fill="${fill}" stroke="rgba(0,0,0,0.08)"/>
      <rect x="24" y="28" width="192" height="192" rx="16" fill="${accent}"/>
      <rect x="24" y="230" width="192" height="42" rx="12" fill="${fill}" stroke="rgba(0,0,0,0.08)"/>
    </svg>
  `)

export const FRAME_BASE_SIZE = {
  width: BASE_WIDTH,
  height: BASE_HEIGHT,
}

export const frames: FrameSpec[] = [
  {
    id: 'classic-white',
    name: 'Classic White',
    description: 'Clean matte white with generous caption bar.',
    preview: makePreview('#ffffff', '#cfd8dc'),
    overlay: makeOverlay({
      frameFill: '#ffffff',
      stroke: '#d9d9d9',
      shadow: '#d0d0d0',
      noiseOpacity: 0.025,
    }),
    background: '#ffffff',
    shadow: '0 25px 55px rgba(15, 23, 42, 0.18)',
    size: FRAME_BASE_SIZE,
    window: windowRect,
    caption: captionRect,
  },
  {
    id: 'soft-cream',
    name: 'Soft Cream',
    description: 'Warm paper tone for cozy shots.',
    preview: makePreview('#fef7f1', '#ffe0c8'),
    overlay: makeOverlay({
      frameFill: '#fef7f1',
      stroke: '#f2d7c4',
      shadow: '#e7c6a3',
      noiseOpacity: 0.035,
    }),
    background: '#fef7f1',
    shadow: '0 25px 55px rgba(139, 92, 63, 0.25)',
    size: FRAME_BASE_SIZE,
    window: windowRect,
    caption: captionRect,
  },
  {
    id: 'charcoal',
    name: 'Charcoal',
    description: 'High contrast charcoal border.',
    preview: makePreview('#2b2b30', '#555a6b'),
    overlay: makeOverlay({
      frameFill: '#2b2b30',
      stroke: '#000000',
      shadow: '#0d0d0d',
      noiseOpacity: 0.045,
    }),
    background: '#2b2b30',
    textColor: '#f5f5f5',
    shadow: '0 25px 55px rgba(0, 0, 0, 0.45)',
    size: FRAME_BASE_SIZE,
    window: windowRect,
    caption: captionRect,
  },
  {
    id: 'pastel-mint',
    name: 'Pastel Mint',
    description: 'Playful mint frame with subtle grain.',
    preview: makePreview('#e9fbf3', '#bfeadd'),
    overlay: makeOverlay({
      frameFill: '#e9fbf3',
      stroke: '#a4d9c6',
      shadow: '#8bc5ae',
      noiseOpacity: 0.03,
    }),
    background: '#e9fbf3',
    shadow: '0 25px 55px rgba(45, 212, 191, 0.2)',
    size: FRAME_BASE_SIZE,
    window: windowRect,
    caption: captionRect,
  },
  {
    id: 'sunset-coral',
    name: 'Sunset Coral',
    description: 'Soft coral border with warm undertones.',
    preview: makePreview('#ffe7df', '#ffc0ad'),
    overlay: makeOverlay({
      frameFill: '#ffe7df',
      stroke: '#f6b9a5',
      shadow: '#f4a48b',
      noiseOpacity: 0.028,
    }),
    background: '#ffe7df',
    shadow: '0 30px 60px rgba(244, 114, 82, 0.25)',
    size: FRAME_BASE_SIZE,
    window: windowRect,
    caption: captionRect,
  },
  {
    id: 'midnight-indigo',
    name: 'Midnight Indigo',
    description: 'Moody indigo tone with crisp edges.',
    preview: makePreview('#1e2238', '#646b9a'),
    overlay: makeOverlay({
      frameFill: '#1e2238',
      stroke: '#0f172a',
      shadow: '#05060a',
      noiseOpacity: 0.04,
    }),
    background: '#1e2238',
    textColor: '#e0e7ff',
    shadow: '0 30px 60px rgba(15, 23, 42, 0.55)',
    size: FRAME_BASE_SIZE,
    window: windowRect,
    caption: captionRect,
  },
  {
    id: 'kraft-paper',
    name: 'Kraft Paper',
    description: 'Textured kraft-inspired frame for retro vibes.',
    preview: makePreview('#f2e4cf', '#d7c0a6'),
    overlay: makeOverlay({
      frameFill: '#f2e4cf',
      stroke: '#d4b896',
      shadow: '#b99972',
      noiseOpacity: 0.05,
    }),
    background: '#f2e4cf',
    shadow: '0 25px 55px rgba(120, 72, 15, 0.25)',
    size: FRAME_BASE_SIZE,
    window: windowRect,
    caption: captionRect,
  },
  {
    id: 'lavender-dream',
    name: 'Lavender Dream',
    description: 'Soft lavender with dreamy finish.',
    preview: makePreview('#f3e8ff', '#d8b4fe'),
    overlay: makeOverlay({
      frameFill: '#f3e8ff',
      stroke: '#e9d5ff',
      shadow: '#c084fc',
      noiseOpacity: 0.032,
    }),
    background: '#f3e8ff',
    shadow: '0 25px 55px rgba(168, 85, 247, 0.22)',
    size: FRAME_BASE_SIZE,
    window: windowRect,
    caption: captionRect,
  },
  {
    id: 'ocean-blue',
    name: 'Ocean Blue',
    description: 'Deep ocean tones with subtle waves.',
    preview: makePreview('#dbeafe', '#93c5fd'),
    overlay: makeOverlay({
      frameFill: '#dbeafe',
      stroke: '#bfdbfe',
      shadow: '#60a5fa',
      noiseOpacity: 0.038,
    }),
    background: '#dbeafe',
    shadow: '0 28px 58px rgba(59, 130, 246, 0.24)',
    size: FRAME_BASE_SIZE,
    window: windowRect,
    caption: captionRect,
  },
  {
    id: 'rose-gold',
    name: 'Rose Gold',
    description: 'Elegant rose gold metallic effect.',
    preview: makePreview('#fce7f3', '#f9a8d4'),
    overlay: makeOverlay({
      frameFill: '#fce7f3',
      stroke: '#fbcfe8',
      shadow: '#f472b6',
      noiseOpacity: 0.025,
    }),
    background: '#fce7f3',
    shadow: '0 30px 60px rgba(236, 72, 153, 0.26)',
    size: FRAME_BASE_SIZE,
    window: windowRect,
    caption: captionRect,
  },
  {
    id: 'vintage-sepia',
    name: 'Vintage Sepia',
    description: 'Aged sepia tones for timeless photos.',
    preview: makePreview('#faf5f0', '#e8d4bc'),
    overlay: makeOverlay({
      frameFill: '#faf5f0',
      stroke: '#d4b896',
      shadow: '#a88860',
      noiseOpacity: 0.055,
    }),
    background: '#faf5f0',
    shadow: '0 25px 55px rgba(120, 72, 15, 0.28)',
    size: FRAME_BASE_SIZE,
    window: windowRect,
    caption: captionRect,
  },
  {
    id: 'neon-pop',
    name: 'Neon Pop',
    description: 'Vibrant neon pink for bold statements.',
    preview: makePreview('#fff0f5', '#ffc0e0'),
    overlay: makeOverlay({
      frameFill: '#fff0f5',
      stroke: '#ff69b4',
      shadow: '#ff1493',
      noiseOpacity: 0.02,
    }),
    background: '#fff0f5',
    shadow: '0 32px 64px rgba(255, 20, 147, 0.3)',
    size: FRAME_BASE_SIZE,
    window: windowRect,
    caption: captionRect,
  },
  {
    id: 'marble-blue',
    name: 'Marble Blue',
    description: 'Elegant blue marble swirls on borders.',
    preview: makePreview('#d7e8f5', '#5a9dd8'),
    overlay: makeOverlay({
      frameFill: '#e8f3fb',
      stroke: '#7eb3e8',
      shadow: '#4a7ba7',
      noiseOpacity: 0.025,
      decorativePattern: marblePattern,
    }),
    background: '#e8f3fb',
    shadow: '0 28px 58px rgba(59, 130, 246, 0.28)',
    size: FRAME_BASE_SIZE,
    window: windowRect,
    caption: captionRect,
  },
  {
    id: 'floral-pink',
    name: 'Floral Pink',
    description: 'Delicate pink flowers along the frame.',
    preview: makePreview('#fce7f3', '#ff85c1'),
    overlay: makeOverlay({
      frameFill: '#fff0f8',
      stroke: '#ff85c1',
      shadow: '#ff1493',
      noiseOpacity: 0.02,
      decorativePattern: floralPattern,
    }),
    background: '#fff0f8',
    shadow: '0 30px 60px rgba(255, 20, 147, 0.25)',
    size: FRAME_BASE_SIZE,
    window: windowRect,
    caption: captionRect,
  },
  {
    id: 'gold-leaf',
    name: 'Gold Leaf',
    description: 'Luxurious gold leaf accents.',
    preview: makePreview('#fef7e6', '#d4af37'),
    overlay: makeOverlay({
      frameFill: '#fffaf0',
      stroke: '#d4af37',
      shadow: '#b8941f',
      noiseOpacity: 0.03,
      decorativePattern: goldLeafPattern,
    }),
    background: '#fffaf0',
    shadow: '0 32px 64px rgba(212, 175, 55, 0.3)',
    size: FRAME_BASE_SIZE,
    window: windowRect,
    caption: captionRect,
  },
  {
    id: 'vintage-floral',
    name: 'Vintage Floral',
    description: 'Antique botanical illustration style.',
    preview: makePreview('#f5e6d3', '#a0826d'),
    overlay: makeOverlay({
      frameFill: '#f8ede0',
      stroke: '#a0826d',
      shadow: '#8b6f47',
      noiseOpacity: 0.045,
      decorativePattern: vintageFloralPattern,
    }),
    background: '#f8ede0',
    shadow: '0 28px 58px rgba(139, 111, 71, 0.3)',
    size: FRAME_BASE_SIZE,
    window: windowRect,
    caption: captionRect,
  },
]

export const DEFAULT_FRAME_ID = frames[0].id

export const getFrameById = (id: string) =>
  frames.find((frame) => frame.id === id) ?? frames[0]
