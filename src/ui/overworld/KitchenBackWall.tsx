import styles from './KitchenOverworld.module.css'

export interface KitchenBackWallProps {
  serviceActive: boolean
}

/**
 * Illustrated 2.5D diner back wall running across the top of the kitchen map:
 * backsplash tiles, wall clock, spice shelf, Service Pass window with waiting guests,
 * hanging copper/cast-iron pans, and Friday Feast ticket rail.
 */
export function KitchenBackWall({ serviceActive }: KitchenBackWallProps) {
  return (
    <div className={styles.backWall} aria-hidden="true">
      {/* Left Wall Bay: Vintage clock + wooden spice shelf */}
      <div className={styles.wallBayLeft}>
        <svg viewBox="0 0 210 100" className={styles.wallBaySvg} preserveAspectRatio="xMidYMid meet">
          {/* Vintage Kitchen Clock */}
          <circle cx="48" cy="40" r="24" fill="#6b3e24" />
          <circle cx="48" cy="40" r="20" fill="#fffaf0" stroke="#c98d12" strokeWidth="2" />
          <line x1="48" y1="40" x2="48" y2="27" stroke="#3a2318" strokeWidth="2.6" strokeLinecap="round" />
          <line x1="48" y1="40" x2="58" y2="44" stroke="#c8453e" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="48" cy="40" r="2.6" fill="#3a2318" />

          {/* Wooden Spice Shelf */}
          <rect x="92" y="56" width="102" height="10" rx="3" fill="#9e6238" stroke="#5d351c" strokeWidth="1.8" />
          <rect x="100" y="66" width="9" height="12" rx="2" fill="#774423" />
          <rect x="177" y="66" width="9" height="12" rx="2" fill="#774423" />
          {/* Spice jars */}
          <rect x="102" y="34" width="16" height="22" rx="4" fill="#f7eedb" stroke="#7d5336" strokeWidth="1.5" />
          <rect x="103" y="30" width="14" height="6" rx="2" fill="#c8453e" />
          <rect x="105" y="42" width="10" height="11" rx="2" fill="#c8453e" opacity="0.85" />

          <rect x="124" y="31" width="16" height="25" rx="4" fill="#f7eedb" stroke="#7d5336" strokeWidth="1.5" />
          <rect x="125" y="27" width="14" height="6" rx="2" fill="#3f9469" />
          <rect x="127" y="40" width="10" height="13" rx="2" fill="#4aa16f" opacity="0.85" />

          <rect x="146" y="36" width="16" height="20" rx="4" fill="#f7eedb" stroke="#7d5336" strokeWidth="1.5" />
          <rect x="147" y="32" width="14" height="6" rx="2" fill="#c98d12" />
          <rect x="149" y="43" width="10" height="10" rx="2" fill="#efb32f" opacity="0.9" />

          <rect x="169" y="28" width="17" height="28" rx="5" fill="#d99a1e" stroke="#6b4418" strokeWidth="1.5" />
          <rect x="173" y="22" width="9" height="7" rx="2" fill="#3a2318" />
        </svg>
      </div>

      {/* Center Bay: Diner Service Pass Window + Awning + Peeking Customers */}
      <div className={styles.wallPassWindow} data-active={serviceActive || undefined}>
        <svg viewBox="0 0 360 112" className={styles.wallPassSvg} preserveAspectRatio="none">
          {/* Warm dining room interior glow */}
          <rect x="10" y="14" width="340" height="84" rx="10" fill={serviceActive ? '#ffe7ba' : '#f4dec2'} stroke="#5c331b" strokeWidth="4" />
          <rect x="16" y="20" width="328" height="72" rx="6" fill="url(#passGlow)" opacity="0.9" />
          <defs>
            <linearGradient id="passGlow" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fff3d6" />
              <stop offset="100%" stopColor="#f2c98a" />
            </linearGradient>
          </defs>

          {/* 3 cute waiting customers peeking over the pass ledge */}
          {/* Guest 1 (Left - eager diner with glasses/cap) */}
          <g transform="translate(86, 56)">
            <path d="M-22 36 Q-22 14 0 14 Q22 14 22 36 Z" fill="#3d73a8" stroke="#3a2318" strokeWidth="2" />
            <circle cx="0" cy="0" r="15" fill="#f2bf96" stroke="#3a2318" strokeWidth="2" />
            <path d="M-15 -3 Q-12 -18 0 -18 Q12 -18 15 -3 Z" fill="#4f3326" />
            <circle cx="-5" cy="1" r="1.8" fill="#3a2318" />
            <circle cx="5" cy="1" r="1.8" fill="#3a2318" />
            <path d={serviceActive ? 'M-5 6 Q0 11 5 6' : 'M-4 7 Q0 9 4 7'} fill="none" stroke="#3a2318" strokeWidth="1.8" strokeLinecap="round" />
          </g>

          {/* Guest 2 (Center - Friday Feast stakeholder) */}
          <g transform="translate(180, 50)">
            <path d="M-25 42 Q-25 16 0 16 Q25 16 25 42 Z" fill="#c8453e" stroke="#3a2318" strokeWidth="2" />
            <circle cx="0" cy="0" r="16.5" fill="#f5c69d" stroke="#3a2318" strokeWidth="2" />
            <path d="M-16 -4 Q-10 -20 4 -18 Q16 -16 16 -3 Q8 -10 -4 -8 Z" fill="#6b442a" />
            <circle cx="-5.5" cy="1" r="2" fill="#3a2318" />
            <circle cx="5.5" cy="1" r="2" fill="#3a2318" />
            <circle cx="-9" cy="4.5" r="2.2" fill="#e58572" opacity="0.55" />
            <circle cx="9" cy="4.5" r="2.2" fill="#e58572" opacity="0.55" />
            <path d={serviceActive ? 'M-6 6 Q0 13 6 6' : 'M-4 7 Q0 9 4 7'} fill="none" stroke="#3a2318" strokeWidth="2" strokeLinecap="round" />
            {serviceActive && (
              <path d="M22 -14 L26 -22 M28 -8 L34 -12" stroke="#efb32f" strokeWidth="2.5" strokeLinecap="round" />
            )}
          </g>

          {/* Guest 3 (Right - QA reviewer with beanie) */}
          <g transform="translate(274, 57)">
            <path d="M-21 35 Q-21 14 0 14 Q21 14 21 35 Z" fill="#3f9469" stroke="#3a2318" strokeWidth="2" />
            <circle cx="0" cy="0" r="14.5" fill="#e4ab82" stroke="#3a2318" strokeWidth="2" />
            <path d="M-15 -2 Q-14 -17 0 -17 Q14 -17 15 -2 Z" fill="#efb32f" stroke="#3a2318" strokeWidth="1.8" />
            <circle cx="-4.5" cy="1" r="1.8" fill="#3a2318" />
            <circle cx="4.5" cy="1" r="1.8" fill="#3a2318" />
            <path d={serviceActive ? 'M-5 6 Q0 10 5 6' : 'M-3 7 Q0 8 3 7'} fill="none" stroke="#3a2318" strokeWidth="1.8" strokeLinecap="round" />
          </g>

          {/* Classic Red & Cream Striped Diner Awning Valance */}
          <path d="M4 2 H356 V22 Q336 30 316 22 Q296 30 276 22 Q256 30 236 22 Q216 30 196 22 Q176 30 156 22 Q136 30 116 22 Q96 30 76 22 Q56 30 36 22 Q20 30 4 22 Z" fill="#c8453e" stroke="#6d221d" strokeWidth="2" />
          {[36, 116, 196, 276].map((x) => (
            <path
              key={x}
              d={`M${x} 2 H${x + 40} V22 Q${x + 20} 30 ${x} 22 Z`}
              fill="#fff7ea"
            />
          ))}

          {/* Wooden Service Pass Ledge + Gleaming Brass Bell */}
          <rect x="6" y="88" width="348" height="16" rx="5" fill="#c5844d" stroke="#5d351c" strokeWidth="2.4" />
          <rect x="12" y="89" width="336" height="5" rx="2" fill="#deb07e" opacity="0.65" />
          <g transform="translate(306, 72)">
            <ellipse cx="14" cy="17" rx="13" ry="4" fill="#6b4418" />
            <path d="M4 16 Q4 4 14 4 Q24 4 24 16 Z" fill="#efb32f" stroke="#7d5207" strokeWidth="1.6" />
            <circle cx="14" cy="3" r="2.6" fill="#ffd970" stroke="#7d5207" strokeWidth="1.2" />
          </g>
        </svg>
      </div>

      {/* Right Wall Bay: Hanging copper pans + Friday Feast order ticket board */}
      <div className={styles.wallBayRight}>
        <svg viewBox="0 0 210 100" className={styles.wallBaySvg} preserveAspectRatio="xMidYMid meet">
          {/* Iron Pan Rack */}
          <rect x="12" y="18" width="112" height="5" rx="2.5" fill="#3a2318" />
          {/* Skillet 1 */}
          <rect x="34" y="21" width="4" height="19" rx="2" fill="#4f3326" />
          <circle cx="36" cy="52" r="14" fill="#b86b3a" stroke="#5d351c" strokeWidth="2" />
          <circle cx="36" cy="52" r="9.5" fill="#3a2318" opacity="0.82" />
          {/* Skillet 2 */}
          <rect x="70" y="21" width="4" height="16" rx="2" fill="#4f3326" />
          <circle cx="72" cy="48" r="12" fill="#d38b52" stroke="#5d351c" strokeWidth="2" />
          <circle cx="72" cy="48" r="8" fill="#4e3529" />
          {/* Ladle */}
          <rect x="103" y="21" width="3.5" height="27" rx="1.7" fill="#b8c4cc" stroke="#596670" strokeWidth="1" />
          <circle cx="105" cy="52" r="7" fill="#dce4ea" stroke="#596670" strokeWidth="1.4" />

          {/* Order Ticket / Menu Rail */}
          <rect x="136" y="16" width="60" height="56" rx="6" fill="#4d3125" stroke="#8a5a3c" strokeWidth="2.5" />
          <rect x="143" y="24" width="20" height="28" rx="2" fill="#fffaf0" />
          <path d="M146 30 H159 M146 36 H157 M146 42 H159" stroke="#c8453e" strokeWidth="1.8" strokeLinecap="round" />
          <rect x="169" y="24" width="20" height="24" rx="2" fill="#fef4d7" />
          <path d="M172 30 H185 M172 36 H183" stroke="#3f9469" strokeWidth="1.8" strokeLinecap="round" />
          <text x="166" y="64" textAnchor="middle" fill="#f7eedb" fontSize="8" fontWeight="700">
            ORDER #14
          </text>
        </svg>
      </div>
    </div>
  )
}
