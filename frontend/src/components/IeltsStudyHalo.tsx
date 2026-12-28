"use client";

export default function IeltsStudyHalo() {
  return (
    <div className="relative flex items-center justify-center w-[280px] h-[280px] sm:w-[340px] sm:h-[340px] lg:w-[370px] lg:h-[370px] select-none">
      {/* Deep ambient blue aura */}
      <div
        className="absolute inset-[-14%] rounded-full pointer-events-none halo-breathe"
        style={{
          background:
            "radial-gradient(circle, rgba(29,111,242,0.32) 0%, rgba(37,99,235,0.14) 44%, rgba(3,4,10,0) 72%)",
        }}
      />

      {/* Outer eccentric energy arc */}
      <svg
        viewBox="0 0 400 400"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id="haloGradOuter" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#60A5FA" stopOpacity="0.95" />
            <stop offset="35%" stopColor="#1D6FF2" stopOpacity="0.85" />
            <stop offset="70%" stopColor="#3B82F6" stopOpacity="0.35" />
            <stop offset="100%" stopColor="#93C5FD" stopOpacity="0.9" />
          </linearGradient>
          <linearGradient id="haloGradInner" x1="100%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#DBEAFE" stopOpacity="0.95" />
            <stop offset="50%" stopColor="#2563EB" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#60A5FA" stopOpacity="0.2" />
          </linearGradient>
          <filter id="blueGlow" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <clipPath id="studentCircleClip">
            <circle cx="200" cy="200" r="136" />
          </clipPath>
        </defs>

        {/* Secondary tilted ring */}
        <g className="halo-spin-slow" style={{ transformOrigin: "200px 200px" }}>
          <ellipse
            cx="200"
            cy="200"
            rx="154"
            ry="145"
            transform="rotate(-18 200 200)"
            fill="none"
            stroke="url(#haloGradOuter)"
            strokeWidth="2.5"
            opacity="0.65"
            filter="url(#blueGlow)"
          />
        </g>

        {/* Primary bright blue ring */}
        <circle
          cx="200"
          cy="200"
          r="142"
          fill="#050914"
          stroke="url(#haloGradInner)"
          strokeWidth="3.5"
          filter="url(#blueGlow)"
        />

        {/* Crisp inner rim */}
        <circle
          cx="200"
          cy="200"
          r="137"
          fill="none"
          stroke="rgba(147,197,253,0.45)"
          strokeWidth="1"
        />

        {/* Orbiting starlight nodes matching reference cosmic ring */}
        <g className="halo-spin-reverse" style={{ transformOrigin: "200px 200px" }}>
          <circle cx="144" cy="70" r="4" fill="#E0F2FE" filter="url(#blueGlow)" className="sparkle-pulse" />
          <circle cx="268" cy="74" r="3.2" fill="#93C5FD" filter="url(#blueGlow)" className="sparkle-pulse-delay" />
          <circle cx="332" cy="148" r="3.5" fill="#BFDBFE" filter="url(#blueGlow)" className="sparkle-pulse" />
          <circle cx="72" cy="168" r="2.8" fill="#60A5FA" filter="url(#blueGlow)" className="sparkle-pulse-delay" />
          <circle cx="118" cy="316" r="3" fill="#93C5FD" filter="url(#blueGlow)" className="sparkle-pulse" />
          <circle cx="305" cy="296" r="2.6" fill="#DBEAFE" filter="url(#blueGlow)" className="sparkle-pulse-delay" />
          <circle cx="204" cy="58" r="2.2" fill="#FFFFFF" className="sparkle-pulse" />
          <circle cx="342" cy="212" r="2" fill="#FFFFFF" className="sparkle-pulse-delay" />
        </g>

        {/* ======= STUDENT STUDYING FOR IELTS INSIDE THE GLOWING RING ======= */}
        <g clipPath="url(#studentCircleClip)">
          {/* Midnight study backdrop */}
          <rect x="60" y="60" width="280" height="280" fill="#050814" />
          <ellipse cx="200" cy="155" rx="115" ry="95" fill="rgba(29,111,242,0.16)" />

          {/* Subtle floating Band 8.0 / LRWS ambient glyphs */}
          <g className="float-gentle" opacity="0.72">
            <rect x="106" y="108" width="46" height="20" rx="10" fill="#0D1830" stroke="#2563EB" strokeOpacity="0.6" strokeWidth="1" />
            <text x="129" y="121.5" textAnchor="middle" fill="#93C5FD" fontSize="9.5" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif">
              BAND 8+
            </text>
          </g>
          <g className="float-gentle-delay" opacity="0.68">
            <rect x="242" y="102" width="54" height="20" rx="10" fill="#0D1830" stroke="#3B82F6" strokeOpacity="0.55" strokeWidth="1" />
            <text x="269" y="115.5" textAnchor="middle" fill="#BFDBFE" fontSize="8.8" fontWeight="700" fontFamily="ui-sans-serif, system-ui, sans-serif">
              L · R · W · S
            </text>
          </g>

          {/* Subtle desk lamp beam from upper left */}
          <polygon points="104,132 192,262 66,262" fill="rgba(96,165,250,0.06)" />
          {/* Minimalist sleek desk lamp */}
          <path d="M84 252 L96 168 L114 140" fill="none" stroke="#334155" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M104 134 L126 142 L118 150 L98 142 Z" fill="#1E293B" stroke="#475569" strokeWidth="1" />
          <ellipse cx="110" cy="147" rx="8" ry="2.6" fill="#93C5FD" opacity="0.85" />

          {/* Tiny glowing audio equalizer bars (Listening practice vibe) */}
          <g transform="translate(262,140)" opacity="0.8">
            <rect x="0" y="8" width="3" height="10" rx="1.5" fill="#60A5FA" className="eq-bar-1" />
            <rect x="6" y="3" width="3" height="15" rx="1.5" fill="#3B82F6" className="eq-bar-2" />
            <rect x="12" y="6" width="3" height="12" rx="1.5" fill="#93C5FD" className="eq-bar-3" />
            <rect x="18" y="1" width="3" height="17" rx="1.5" fill="#60A5FA" className="eq-bar-2" />
            <rect x="24" y="7" width="3" height="11" rx="1.5" fill="#2563EB" className="eq-bar-1" />
          </g>

          {/* Chair back silhouette */}
          <path d="M158 192 Q158 178 174 178 L226 178 Q242 178 242 192 L246 254 L154 254 Z" fill="#0B1120" stroke="#1E293B" strokeWidth="1.5" />

          {/* Student torso / breathing motion */}
          <g className="student-bob" style={{ transformOrigin: "200px 235px" }}>
            {/* Shoulders & hoodie */}
            <path
              d="M150 256 C152 222 170 208 200 208 C230 208 248 222 250 256 Z"
              fill="#1E3A8A"
            />
            <path
              d="M164 256 C166 227 180 214 200 214 C220 214 234 227 236 256 Z"
              fill="#1D4ED8"
              opacity="0.5"
            />
            {/* Hoodie collar */}
            <path d="M186 210 Q200 223 214 210" fill="none" stroke="#60A5FA" strokeWidth="1.8" strokeOpacity="0.6" />

            {/* Neck */}
            <rect x="191" y="196" width="18" height="18" rx="7" fill="#E6B89C" />

            {/* Head tilted slightly down toward notebook */}
            <g transform="translate(0, 2)">
              {/* Hair back */}
              <path d="M172 178 C170 152 183 140 202 140 C222 140 232 153 230 178 Z" fill="#0F172A" />
              {/* Face */}
              <ellipse cx="201" cy="176" rx="23" ry="25" fill="#F1C6A8" />
              {/* Hair sweep */}
              <path
                d="M176 170 C178 148 196 141 217 148 C225 151 227 160 225 166 C216 157 198 156 183 166 Z"
                fill="#111827"
              />
              {/* Soft screen light on face */}
              <ellipse cx="201" cy="186" rx="16" ry="11" fill="#60A5FA" opacity="0.12" />
              {/* Focused blinking eyes looking down at desk */}
              <g className="eye-blink" style={{ transformOrigin: "201px 176px" }}>
                <ellipse cx="192" cy="176" rx="2.5" ry="2.6" fill="#0F172A" />
                <ellipse cx="210" cy="176" rx="2.5" ry="2.6" fill="#0F172A" />
                <circle cx="193" cy="175" r="0.8" fill="#FFFFFF" opacity="0.8" />
                <circle cx="211" cy="175" r="0.8" fill="#FFFFFF" opacity="0.8" />
              </g>
              {/* Subtle brows */}
              <path d="M187 170 Q192 168.5 197 170.5" fill="none" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
              <path d="M205 170.5 Q210 168.5 215 170" fill="none" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
              {/* Calm focused smile */}
              <path d="M196 188 Q201 191.5 206 188" fill="none" stroke="#9A5B47" strokeWidth="1.5" strokeLinecap="round" />

              {/* Sleek Over-Ear Study Headphones */}
              <path d="M174 176 C174 146 228 146 228 176" fill="none" stroke="#334155" strokeWidth="5.5" strokeLinecap="round" />
              <path d="M174 176 C174 146 228 146 228 176" fill="none" stroke="#60A5FA" strokeWidth="1.4" strokeLinecap="round" opacity="0.8" />
              <rect x="169" y="168" width="9.5" height="20" rx="4.5" fill="#1E293B" stroke="#60A5FA" strokeWidth="1.2" />
              <rect x="223.5" y="168" width="9.5" height="20" rx="4.5" fill="#1E293B" stroke="#60A5FA" strokeWidth="1.2" />
            </g>
          </g>

          {/* Left hand resting near laptop */}
          <ellipse cx="164" cy="252" rx="11" ry="6.5" fill="#F1C6A8" />
          {/* Right hand writing smoothly on IELTS notebook */}
          <g className="hand-write">
            <path d="M225 234 L242 248 L231 256 L216 244 Z" fill="#1D4ED8" />
            <ellipse cx="222" cy="251" rx="9" ry="5.5" fill="#F1C6A8" />
            {/* Blue pen */}
            <line x1="215" y1="254" x2="229" y2="239" stroke="#60A5FA" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="215" cy="254" r="1.4" fill="#E0F2FE" />
          </g>

          {/* Study Desk Surface */}
          <rect x="52" y="254" width="296" height="90" fill="#0A1020" />
          <line x1="52" y1="254" x2="348" y2="254" stroke="#2563EB" strokeOpacity="0.65" strokeWidth="2" />
          <line x1="52" y1="256" x2="348" y2="256" stroke="#93C5FD" strokeOpacity="0.22" strokeWidth="1" />

          {/* Open IELTS Notebook (right side of desk) */}
          <g transform="translate(206, 250) skewX(-8)">
            <rect x="0" y="2" width="52" height="16" rx="2" fill="#E2E8F0" />
            <rect x="26" y="2" width="26" height="16" rx="2" fill="#F8FAFC" />
            <line x1="26" y1="2" x2="26" y2="18" stroke="#94A3B8" strokeWidth="1" />
            <line x1="5" y1="6" x2="22" y2="6" stroke="#64748B" strokeWidth="1" />
            <line x1="5" y1="10" x2="20" y2="10" stroke="#94A3B8" strokeWidth="1" />
            <line x1="30" y1="6" x2="47" y2="6" stroke="#2563EB" strokeWidth="1" />
            <line x1="30" y1="10" x2="44" y2="10" stroke="#64748B" strokeWidth="1" />
          </g>

          {/* Glowing Laptop Screen (left/center desk) */}
          <g transform="translate(128, 224)">
            {/* Screen glow halo */}
            <ellipse cx="34" cy="24" rx="46" ry="22" fill="#2563EB" opacity="0.24" />
            {/* Lid back */}
            <rect x="4" y="0" width="60" height="34" rx="4" fill="#0F172A" stroke="#60A5FA" strokeWidth="1.4" />
            {/* Subtle blue glow lines simulating IELTS practice screen */}
            <rect x="10" y="7" width="20" height="3" rx="1.5" fill="#93C5FD" opacity="0.85" />
            <rect x="10" y="13" width="44" height="2.4" rx="1.2" fill="#3B82F6" opacity="0.6" />
            <rect x="10" y="18" width="36" height="2.4" rx="1.2" fill="#3B82F6" opacity="0.45" />
            <rect x="10" y="24" width="16" height="5" rx="2" fill="#1D6FF2" opacity="0.9" />
            {/* Laptop base */}
            <path d="M-2 34 L70 34 L64 39 L4 39 Z" fill="#1E293B" stroke="#334155" strokeWidth="1" />
          </g>

          {/* Coffee Mug + Rising Steam */}
          <g transform="translate(274, 240)">
            <path d="M4 -2 C2 -7 7 -9 4 -14" fill="none" stroke="#93C5FD" strokeWidth="1.4" strokeLinecap="round" className="steam-rise" opacity="0.65" />
            <path d="M11 -3 C9 -8 14 -10 11 -16" fill="none" stroke="#BFDBFE" strokeWidth="1.3" strokeLinecap="round" className="steam-rise-delay" opacity="0.55" />
            <rect x="0" y="0" width="16" height="15" rx="3" fill="#1E293B" stroke="#475569" strokeWidth="1" />
            <path d="M16 3 Q21 3 21 7.5 Q21 12 16 12" fill="none" stroke="#475569" strokeWidth="1.8" />
          </g>

          {/* Stacked Books on far left of desk */}
          <rect x="78" y="246" width="34" height="8" rx="2" fill="#1D4ED8" />
          <rect x="82" y="239" width="28" height="7" rx="2" fill="#0F172A" stroke="#3B82F6" strokeWidth="1" />

          {/* Soft vignette along lower edge of circle */}
          <rect x="60" y="276" width="280" height="70" fill="url(#bottomFade)" />
        </g>

        <defs>
          <linearGradient id="bottomFade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#050814" stopOpacity="0" />
            <stop offset="100%" stopColor="#03040A" stopOpacity="0.92" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
}
