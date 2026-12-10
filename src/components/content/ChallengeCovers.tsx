/** Original cover artwork for the weekly challenge cards. Decorative: the card title carries the meaning. */
const INDIGO = "#3F408C";
const SUN = "#FED700";
const SOFT = "#EEF0FA";

export function Christmas2050Cover() {
  return (
    <svg viewBox="0 0 400 240" className="h-full w-full" aria-hidden xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="240" fill={INDIGO} />
      {/* stars and snow */}
      {[
        [30, 30], [70, 62], [150, 24], [212, 50], [268, 20], [360, 96], [24, 120], [120, 110], [300, 128], [380, 30],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r={i % 3 === 0 ? 2.6 : 1.7} fill="#fff" opacity={i % 2 ? 0.9 : 0.6} />
      ))}
      {/* moon */}
      <circle cx="330" cy="54" r="24" fill={SUN} />
      <circle cx="341" cy="46" r="21" fill={INDIGO} />

      {/* ground */}
      <path d="M0 200 Q 100 176 200 196 T 400 190 V240 H0Z" fill="#fff" />
      <path d="M0 214 Q 120 200 230 214 T 400 210 V240 H0Z" fill={SOFT} />

      {/* circuit tree */}
      <g stroke={SUN} strokeWidth="4" strokeLinejoin="round" fill="none">
        <path d="M200 52 L244 112 H156Z" />
        <path d="M200 84 L258 152 H142Z" />
        <path d="M200 118 L274 192 H126Z" />
      </g>
      <g stroke="#fff" strokeWidth="2" opacity=".85">
        <path d="M200 70 V188" />
        <path d="M178 104 H222 M168 140 H232 M156 176 H244" />
      </g>
      {[
        [178, 104], [222, 104], [168, 140], [232, 140], [156, 176], [244, 176], [200, 128], [200, 160],
      ].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="5" fill={i % 2 ? SUN : "#fff"} />
      ))}
      <rect x="191" y="192" width="18" height="12" rx="2" fill={SUN} />
      <path d="M200 30 l5 10 l11 2 l-8 8 l2 11 l-10 -5 l-10 5 l2 -11 l-8 -8 l11 -2z" fill={SUN} />

      {/* delivery drone with a gift */}
      <g>
        <path d="M70 84 h44" stroke="#fff" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="66" cy="80" rx="13" ry="3.5" fill="#fff" opacity=".9" />
        <ellipse cx="118" cy="80" rx="13" ry="3.5" fill="#fff" opacity=".9" />
        <rect x="80" y="84" width="24" height="12" rx="5" fill="#fff" />
        <path d="M92 96 v12" stroke="#fff" strokeWidth="2" strokeDasharray="3 3" />
        <rect x="80" y="108" width="24" height="22" rx="3" fill={SUN} />
        <path d="M92 108 v22 M80 117 h24" stroke={INDIGO} strokeWidth="3" />
      </g>
      <path d="M126 104 Q 150 130 136 160" stroke="#fff" strokeWidth="2" strokeDasharray="2 6" fill="none" strokeLinecap="round" opacity=".6" />

      {/* small robot snowman */}
      <g>
        <circle cx="318" cy="182" r="17" fill="#fff" stroke={INDIGO} strokeWidth="3" />
        <rect x="304" y="148" width="28" height="22" rx="6" fill="#fff" stroke={INDIGO} strokeWidth="3" />
        <circle cx="313" cy="159" r="3" fill={INDIGO} />
        <circle cx="323" cy="159" r="3" fill={INDIGO} />
        <path d="M318 148 v-9" stroke="#fff" strokeWidth="3" />
        <circle cx="318" cy="137" r="4" fill={SUN} />
        <circle cx="318" cy="182" r="4" fill={SUN} />
      </g>
    </svg>
  );
}

export function Upgrade2027Cover() {
  return (
    <svg viewBox="0 0 400 240" className="h-full w-full" aria-hidden xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">
      <rect width="400" height="240" fill={SUN} />
      {/* grid */}
      <g stroke={INDIGO} strokeOpacity=".09" strokeWidth="1.5">
        {Array.from({ length: 11 }, (_, i) => (
          <path key={`v${i}`} d={`M${i * 40} 0 V240`} />
        ))}
        {Array.from({ length: 7 }, (_, i) => (
          <path key={`h${i}`} d={`M0 ${i * 40} H400`} />
        ))}
      </g>

      {/* skyline */}
      <path
        d="M0 206 H36 V172 H64 V188 H92 V150 H120 V196 H150 V164 H176 V206 H232 V178 H256 V140 H286 V190 H312 V160 H340 V206 H400 V240 H0Z"
        fill="#fff"
        stroke={INDIGO}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <g fill={SUN} stroke={INDIGO} strokeWidth="2">
        <rect x="100" y="160" width="8" height="8" />
        <rect x="264" y="152" width="8" height="8" />
        <rect x="264" y="168" width="8" height="8" />
        <rect x="320" y="172" width="8" height="8" />
      </g>

      {/* 2027 with upgrade arrow */}
      <text x="40" y="104" fontSize="78" fontWeight="900" fill={INDIGO} style={{ fontFamily: "var(--font-display)" }} letterSpacing="-2">
        2027
      </text>
      <g>
        <circle cx="300" cy="70" r="34" fill={INDIGO} />
        <path d="M300 88 V54 M286 68 L300 54 L314 68" stroke={SUN} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>

      {/* progress bar */}
      <rect x="40" y="118" width="230" height="16" rx="8" fill="#fff" stroke={INDIGO} strokeWidth="3" />
      <rect x="44" y="122" width="168" height="8" rx="4" fill={INDIGO} />
      <text x="40" y="150" fontSize="11" fontWeight="800" fill={INDIGO} style={{ fontFamily: "var(--font-display)" }} letterSpacing="1.5">
        UPGRADING… 73%
      </text>

      {/* gears */}
      <g>
        <circle cx="356" cy="122" r="17" fill="none" stroke={INDIGO} strokeWidth="7" strokeDasharray="5 4.5" />
        <circle cx="356" cy="122" r="13" fill={INDIGO} />
        <circle cx="356" cy="122" r="5" fill={SOFT} />
        <circle cx="330" cy="138" r="10" fill="none" stroke={INDIGO} strokeWidth="5" strokeDasharray="4 3.5" />
        <circle cx="330" cy="138" r="7" fill={INDIGO} />
      </g>
    </svg>
  );
}
