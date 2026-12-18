export interface StationPropArtProps {
  stationNumber: 1 | 2 | 3 | 4 | 5 | 6 | 'service-pass'
  active?: boolean
}

/** Crisp illustrated top-down kitchen equipment artwork resting directly on wooden diner counters. */
export function StationPropArt({ stationNumber, active = false }: StationPropArtProps) {
  switch (stationNumber) {
    case 1:
      // Station 1: Glowing cast-iron grill grates + sizzling patty + ember glow
      return (
        <svg viewBox="0 0 96 52" aria-hidden="true">
          {/* Counter cast shadow */}
          <rect x="7" y="10" width="84" height="38" rx="8" fill="rgba(58, 35, 24, 0.25)" />
          <rect x="5" y="6" width="84" height="38" rx="8" fill="#3a2318" stroke="#24150e" strokeWidth="2" />
          <rect
            x="10"
            y="11"
            width="74"
            height="28"
            rx="5"
            fill={active ? '#912e1d' : '#55382b'}
          />
          {[18, 28, 38, 48, 58, 68, 76].map((x) => (
            <line
              key={x}
              x1={x}
              y1="12"
              x2={x}
              y2="38"
              stroke="#24150e"
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          ))}
          {/* Sizzling burger patty */}
          <ellipse cx="47" cy="25" rx="15" ry="9.5" fill="#8b4222" stroke="#471d0b" strokeWidth="1.6" />
          <path d="M37 22 L57 22 M36 27 L58 27" stroke="#3b1608" strokeWidth="1.8" strokeLinecap="round" />
          {active && (
            <>
              <circle cx="24" cy="17" r="2.4" fill="#efb32f" />
              <circle cx="71" cy="32" r="2.2" fill="#ffd15c" />
            </>
          )}
        </svg>
      )

    case 2:
      // Station 2: Oak cutting board + crisp lettuce leaves + pickles + chef knife
      return (
        <svg viewBox="0 0 96 52" aria-hidden="true">
          <rect x="8" y="10" width="82" height="36" rx="8" fill="rgba(58, 35, 24, 0.22)" />
          <rect x="6" y="7" width="82" height="36" rx="8" fill="#e2b983" stroke="#8a5a3c" strokeWidth="2" />
          <circle cx="14" cy="25" r="2.8" fill="#8a5a3c" />
          {/* Lettuce */}
          <path
            d="M25 25 Q29 14 38 18 Q46 13 49 23 Q48 34 37 33 Q27 35 25 25 Z"
            fill="#48a878"
            stroke="#2f7652"
            strokeWidth="1.6"
          />
          <path d="M31 24 Q37 21 43 24" stroke="#7dd4a5" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          {/* Pickles */}
          <circle cx="58" cy="19" r="5.5" fill="#67b87d" stroke="#2f7652" strokeWidth="1.5" />
          <circle cx="63" cy="30" r="5.5" fill="#67b87d" stroke="#2f7652" strokeWidth="1.5" />
          {/* Chef knife */}
          <polygon points="71,12 81,12 79,28 71,28" fill="#e6edf2" stroke="#6d7c87" strokeWidth="1.2" />
          <rect x="73" y="28" width="4.5" height="10" rx="1.6" fill="#4d3125" />
        </svg>
      )

    case 3:
      // Station 3: Slate/wood cheese board + cheddar wedge + layered slices
      return (
        <svg viewBox="0 0 96 52" aria-hidden="true">
          <rect x="10" y="10" width="78" height="36" rx="9" fill="rgba(58, 35, 24, 0.22)" />
          <rect x="8" y="7" width="78" height="36" rx="9" fill="#edd1a8" stroke="#9e6d3b" strokeWidth="2" />
          <polygon points="20,31 44,14 51,31" fill="#efb32f" stroke="#b37b08" strokeWidth="1.6" />
          <rect x="20" y="30" width="31" height="7" rx="2" fill="#d99a1e" stroke="#b37b08" strokeWidth="1.2" />
          <circle cx="32" cy="26" r="2.2" fill="#b37b08" />
          <circle cx="41" cy="23" r="1.8" fill="#b37b08" />
          {/* Stacked cheddar slices */}
          <rect x="55" y="13" width="18" height="14" rx="2.5" fill="#ffd86b" stroke="#c98d12" strokeWidth="1.4" />
          <rect x="60" y="19" width="18" height="14" rx="2.5" fill="#efb32f" stroke="#b37b08" strokeWidth="1.4" />
        </svg>
      )

    case 4:
      // Station 4: Condiment caddy (ketchup + mustard) + QA audit clipboard
      return (
        <svg viewBox="0 0 96 52" aria-hidden="true">
          <rect x="8" y="10" width="82" height="36" rx="8" fill="rgba(58, 35, 24, 0.22)" />
          <rect x="6" y="7" width="82" height="36" rx="8" fill="#f7ebd8" stroke="#9e6d3b" strokeWidth="2" />
          {/* Ketchup bottle */}
          <circle cx="24" cy="25" r="9.5" fill="#c8453e" stroke="#7d221d" strokeWidth="1.8" />
          <circle cx="24" cy="25" r="3.4" fill="#fffaf1" />
          {/* Mustard bottle */}
          <circle cx="45" cy="25" r="9.5" fill="#efb32f" stroke="#9c6a06" strokeWidth="1.8" />
          <circle cx="45" cy="25" r="3.4" fill="#fffaf1" />
          {/* Audit Clipboard */}
          <rect x="60" y="10" width="20" height="28" rx="3.5" fill="#7d4c2c" stroke="#3a2318" strokeWidth="1.4" />
          <rect x="62.5" y="14" width="15" height="22" rx="1.5" fill="#fffcf6" />
          <rect x="66.5" y="9" width="7" height="4" rx="1.2" fill="#efb32f" />
          <path d="M65 20 L74 20 M65 25 L74 25 M65 30 L72 30" stroke="#3f9469" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )

    case 5:
      // Station 5: Chrome diner bun toaster + golden sesame buns
      return (
        <svg viewBox="0 0 96 52" aria-hidden="true">
          <rect x="14" y="11" width="70" height="34" rx="9" fill="rgba(58, 35, 24, 0.24)" />
          <rect x="12" y="8" width="70" height="34" rx="9" fill="#efe2cd" stroke="#7d5336" strokeWidth="2" />
          <rect x="20" y="14" width="54" height="8" rx="3.5" fill="#3a2318" />
          <rect x="20" y="27" width="54" height="8" rx="3.5" fill="#3a2318" />
          {/* Golden toasted buns */}
          <rect x="24" y="11" width="19" height="10" rx="5" fill="#eba949" stroke="#a66914" strokeWidth="1.4" />
          <rect x="51" y="24" width="19" height="10" rx="5" fill="#eba949" stroke="#a66914" strokeWidth="1.4" />
          <circle cx="77" cy="14" r="2.6" fill={active ? '#c8453e' : '#8d7565'} />
        </svg>
      )

    case 6:
      // Station 6: Kraft burger takeout box + illuminated QA staging monitor
      return (
        <svg viewBox="0 0 96 52" aria-hidden="true">
          <rect x="10" y="11" width="78" height="34" rx="8" fill="rgba(58, 35, 24, 0.22)" />
          {/* Burger Box */}
          <rect x="10" y="10" width="35" height="30" rx="6" fill="#dfb079" stroke="#7d4c2c" strokeWidth="2" />
          <path d="M10 21 L45 21" stroke="#7d4c2c" strokeWidth="1.8" />
          <circle cx="27.5" cy="30" r="4.5" fill="#c8453e" />
          {/* Staging Monitor */}
          <rect x="51" y="9" width="35" height="28" rx="5" fill="#3a2318" />
          <rect x="54" y="12" width="29" height="18" rx="2.5" fill={active ? '#3f9469' : '#335f8c'} />
          <path d="M59 20 L65 25 L77 16" stroke="#fffaf1" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <rect x="64" y="37" width="9" height="4" rx="1.5" fill="#6e5243" />
        </svg>
      )

    case 'service-pass':
      return (
        <svg viewBox="0 0 56 36" aria-hidden="true">
          <rect x="3" y="16" width="50" height="14" rx="4" fill="#e6c496" stroke="#8a5a3c" strokeWidth="1.5" />
          <path d="M22 24 Q22 17 28 17 Q34 17 34 24 Z" fill="#efb32f" stroke="#8a5d06" strokeWidth="1.3" />
          <rect x="20" y="24" width="16" height="3" rx="1.5" fill="#8a5d06" />
        </svg>
      )
  }
}
