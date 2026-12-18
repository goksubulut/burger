export interface StationPropArtProps {
  stationNumber: 1 | 2 | 3 | 4 | 5 | 6 | 'service-pass'
  active?: boolean
}

/** Lightweight illustrated top-down kitchen prop artwork for each station counter and Service Pass. */
export function StationPropArt({ stationNumber, active = false }: StationPropArtProps) {
  switch (stationNumber) {
    case 1:
      // Station 1: Glowing cast-iron grill grates + sizzling patty
      return (
        <svg viewBox="0 0 88 44" aria-hidden="true">
          <rect x="4" y="4" width="80" height="36" rx="7" fill="#3a2318" />
          <rect
            x="8"
            y="8"
            width="72"
            height="28"
            rx="4"
            fill={active ? '#7a2b1d' : '#4e3529'}
          />
          {/* Grill grates */}
          {[16, 26, 36, 46, 56, 66, 74].map((x) => (
            <line
              key={x}
              x1={x}
              y1="9"
              x2={x}
              y2="35"
              stroke="#24150e"
              strokeWidth="2.4"
              strokeLinecap="round"
            />
          ))}
          {/* Sizzling patty */}
          <ellipse cx="44" cy="22" rx="14" ry="9" fill="#8b4222" stroke="#53230f" strokeWidth="1.5" />
          <path d="M35 19 L53 19 M34 24 L54 24" stroke="#421b0c" strokeWidth="1.6" strokeLinecap="round" />
          {active && (
            <>
              <circle cx="22" cy="15" r="2.2" fill="#efb32f" opacity="0.85" />
              <circle cx="67" cy="28" r="2" fill="#efb32f" opacity="0.85" />
            </>
          )}
        </svg>
      )

    case 2:
      // Station 2: Oak cutting board + crisp lettuce leaves + pickles + chef knife
      return (
        <svg viewBox="0 0 88 44" aria-hidden="true">
          <rect x="6" y="6" width="76" height="32" rx="6" fill="#d9a973" stroke="#9e6d3b" strokeWidth="1.8" />
          <circle cx="14" cy="22" r="2.5" fill="#9e6d3b" />
          {/* Lettuce */}
          <path
            d="M24 23 Q28 13 36 17 Q43 12 46 21 Q45 31 35 30 Q26 32 24 23 Z"
            fill="#48a878"
            stroke="#2f7652"
            strokeWidth="1.4"
          />
          {/* Pickles */}
          <circle cx="56" cy="17" r="5" fill="#67b87d" stroke="#2f7652" strokeWidth="1.4" />
          <circle cx="61" cy="27" r="5" fill="#67b87d" stroke="#2f7652" strokeWidth="1.4" />
          {/* Knife */}
          <polygon points="68,12 77,12 75,26 68,26" fill="#dce4ea" stroke="#7d8c97" strokeWidth="1" />
          <rect x="70" y="26" width="4" height="9" rx="1.5" fill="#4d3125" />
        </svg>
      )

    case 3:
      // Station 3: Deli cheese board + cheddar block & slices
      return (
        <svg viewBox="0 0 88 44" aria-hidden="true">
          <rect x="8" y="6" width="72" height="32" rx="8" fill="#e6c496" stroke="#b58652" strokeWidth="1.6" />
          <polygon points="20,28 42,14 48,28" fill="#efb32f" stroke="#c98d12" strokeWidth="1.5" />
          <rect x="20" y="27" width="28" height="6" rx="2" fill="#d99a1e" />
          <circle cx="31" cy="24" r="2" fill="#c98d12" />
          <circle cx="39" cy="21" r="1.6" fill="#c98d12" />
          {/* Cheese slices */}
          <rect x="52" y="13" width="16" height="12" rx="2" fill="#ffd15c" stroke="#c98d12" strokeWidth="1.3" />
          <rect x="56" y="18" width="16" height="12" rx="2" fill="#efb32f" stroke="#c98d12" strokeWidth="1.3" />
        </svg>
      )

    case 4:
      // Station 4: Ketchup & mustard squeeze bottles + QA checklist clipboard
      return (
        <svg viewBox="0 0 88 44" aria-hidden="true">
          <rect x="6" y="6" width="76" height="32" rx="6" fill="#f5e4c9" stroke="#b89872" strokeWidth="1.4" />
          {/* Ketchup bottle */}
          <circle cx="24" cy="23" r="8.5" fill="#c8453e" stroke="#8f2b25" strokeWidth="1.5" />
          <circle cx="24" cy="23" r="3" fill="#fffaf1" />
          {/* Mustard bottle */}
          <circle cx="43" cy="23" r="8.5" fill="#efb32f" stroke="#b37b08" strokeWidth="1.5" />
          <circle cx="43" cy="23" r="3" fill="#fffaf1" />
          {/* QA Clipboard */}
          <rect x="57" y="10" width="18" height="24" rx="3" fill="#8a5a3c" />
          <rect x="59" y="13" width="14" height="19" rx="1.5" fill="#fffcf6" />
          <rect x="63" y="9" width="6" height="3.5" rx="1" fill="#c98d12" />
          <path d="M62 19 L70 19 M62 24 L70 24 M62 29 L68 29" stroke="#3f9469" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      )

    case 5:
      // Station 5: Warm retro bun toaster + golden sesame buns
      return (
        <svg viewBox="0 0 88 44" aria-hidden="true">
          <rect x="14" y="8" width="60" height="28" rx="8" fill="#f2dfc4" stroke="#9e6d3b" strokeWidth="1.8" />
          <rect x="21" y="13" width="46" height="7" rx="3" fill="#3a2318" />
          <rect x="21" y="24" width="46" height="7" rx="3" fill="#3a2318" />
          {/* Golden toasted buns */}
          <rect x="25" y="11" width="16" height="9" rx="4.5" fill="#eba949" stroke="#b8761d" strokeWidth="1.2" />
          <rect x="47" y="22" width="16" height="9" rx="4.5" fill="#eba949" stroke="#b8761d" strokeWidth="1.2" />
          <circle cx="71" cy="14" r="2.2" fill={active ? '#c8453e' : '#9b8373'} />
        </svg>
      )

    case 6:
      // Station 6: Kraft burger takeout box + mini staging monitor
      return (
        <svg viewBox="0 0 88 44" aria-hidden="true">
          <rect x="10" y="9" width="32" height="26" rx="5" fill="#d9a973" stroke="#8a5a3c" strokeWidth="1.6" />
          <path d="M10 18 L42 18" stroke="#8a5a3c" strokeWidth="1.5" />
          <circle cx="26" cy="26" r="4" fill="#c8453e" />
          {/* Staging Monitor */}
          <rect x="48" y="8" width="30" height="24" rx="4" fill="#3a2318" />
          <rect x="51" y="11" width="24" height="15" rx="2" fill={active ? '#3f9469' : '#335f8c'} />
          <path d="M55 18 L60 22 L71 14" stroke="#fffaf1" strokeWidth="2" fill="none" strokeLinecap="round" />
          <rect x="59" y="32" width="8" height="3" rx="1" fill="#6e5243" />
        </svg>
      )

    case 'service-pass':
      // Service Pass: Restaurant window + brass service bell
      return (
        <svg viewBox="0 0 56 36" aria-hidden="true">
          <rect x="3" y="16" width="50" height="14" rx="4" fill="#e6c496" stroke="#8a5a3c" strokeWidth="1.5" />
          {/* Striped awning */}
          <path d="M4 5 H52 L49 15 H7 Z" fill="#c8453e" />
          <path d="M14 5 H22 L21 15 H13 Z M34 5 H42 L41 15 H33 Z" fill="#fffaf1" />
          {/* Brass service bell */}
          <path d="M22 24 Q22 17 28 17 Q34 17 34 24 Z" fill="#efb32f" stroke="#8a5d06" strokeWidth="1.3" />
          <rect x="20" y="24" width="16" height="3" rx="1.5" fill="#8a5d06" />
        </svg>
      )
  }
}
