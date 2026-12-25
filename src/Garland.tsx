import type { Lang } from './site'

// Two gently sagging lengths of wire with the sockets tilted along the curve.
const bulbs = [
  [24, 15, 8],
  [76, 19, -6],
  [127, 20, 2],
  [178, 19, 5],
  [230, 15, -9],
  [280, 15, 6],
  [333, 19, -4],
  [383, 20, 3],
  [435, 19, -7],
  [486, 15, 5],
]
const tints = ['#ffc34a', '#ff77ba', '#64baff', '#48e8ca', '#bf84ff']

export function Garland({ lang }: { lang: Lang }) {
  const ru = lang === 'ru'
  return (
    <div className="garland">
      <button
        hidden
        type="button"
        data-cord=""
        aria-label={ru ? 'Гирлянда' : 'Festive lights'}
        aria-pressed="true"
        aria-describedby="cord-hint"
      >
        <span className="cord-drop" aria-hidden="true">
          <span className="cord-ring" />
        </span>
        <span id="cord-hint" role="tooltip">
          {ru ? 'Потяни или нажми' : 'Pull or click'}
        </span>
      </button>
      <svg className="garland-wire" width="100%" height="42" aria-hidden="true">
        <defs>
          {tints.map((color, i) => (
            <radialGradient id={'light-' + i} key={color}>
              <stop stopColor={color} stopOpacity=".98" />
              <stop offset=".25" stopColor={color} stopOpacity=".55" />
              <stop offset=".5" stopColor={color} stopOpacity=".18" />
              <stop offset="1" stopColor={color} stopOpacity="0" />
            </radialGradient>
          ))}
          <pattern id="festive-wire" width="510" height="42" patternUnits="userSpaceOnUse">
            <path
              d="M0 13Q127.5 27 255 13Q382.5 27 510 13"
              fill="none"
              stroke="#586071"
              strokeWidth="1.25"
            />
            {bulbs.map(([x, y, angle]) => (
              <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
                <rect x="-2.5" y="-1.2" width="5" height="4" rx="1" fill="#454759" />
                <ellipse cy="5.6" rx="3.1" ry="3.9" fill="#545564" />
                <circle cx="-.9" cy="4.3" r="1" fill="#b9bbcc" />
              </g>
            ))}
          </pattern>
          <pattern id="festive-glow" width="510" height="42" patternUnits="userSpaceOnUse">
            {bulbs.map(([x, y, angle], i) => {
              const tint = i % tints.length
              return (
                <g key={x} transform={`translate(${x} ${y}) rotate(${angle})`}>
                  <circle cy="5.6" r="15" fill={`url(#light-${tint})`} />
                  <ellipse cy="5.6" rx="3.1" ry="3.9" fill={tints[tint]} />
                  <ellipse cx="-.8" cy="4.9" rx="1.6" ry="2.1" fill="#fff" opacity=".69" />
                </g>
              )
            })}
          </pattern>
        </defs>
        <g className="garland-strand">
          <rect width="100%" height="100%" fill="url(#festive-wire)" />
          <rect className="garland-glow" width="100%" height="100%" fill="url(#festive-glow)" />
        </g>
      </svg>
    </div>
  )
}
