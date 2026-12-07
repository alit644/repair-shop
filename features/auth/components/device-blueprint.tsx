export function DeviceBlueprint() {
  return (
    <figure className="relative w-full max-w-lg select-none" aria-label="مخطط هندسي للقطع الداخلية لجهاز إلكتروني">
      <svg
        viewBox="0 0 560 520"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-auto w-full"
        role="img"
        aria-labelledby="blueprint-title"
      >
        <title id="blueprint-title">
          مخطط CAD للوحة الأم والبطارية ووصلات الشحن داخل جهاز إلكتروني
        </title>

        <defs>
          {/* شبكة هندسية دقيقة خلفية */}
          <pattern
            id="cad-grid"
            width="24"
            height="24"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 24 0 L 0 0 0 24"
              stroke="#1c2026"
              strokeWidth="0.75"
            />
          </pattern>

          {/* تظليل خطوط مائلة لخلية البطارية */}
          <pattern
            id="batt-hatch"
            width="8"
            height="8"
            patternUnits="userSpaceOnUse"
            patternTransform="rotate(45)"
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="8"
              stroke="#24282e"
              strokeWidth="1"
            />
          </pattern>
        </defs>

        {/* خلفية الشبكة وإطار الرسم الهندسي */}
        <rect
          x="12"
          y="12"
          width="536"
          height="496"
          rx="4"
          fill="url(#cad-grid)"
          stroke="#24282e"
          strokeWidth="1"
        />

        {/* علامات محاذاة الزوايا (CAD Registration Marks) */}
        <g stroke="#353b44" strokeWidth="1">
          <path d="M24 32 V24 H32" />
          <path d="M528 24 H536 V32" />
          <path d="M24 488 V496 H32" />
          <path d="M528 496 H536 V488" />
        </g>

        {/* خطوط قياس الأبعاد العلوية واليسرى */}
        <g stroke="#353b44" strokeWidth="0.75">
          {/* البعد الأفقي */}
          <line x1="168" y1="42" x2="368" y2="42" />
          <line x1="168" y1="36" x2="168" y2="48" />
          <line x1="368" y1="36" x2="368" y2="48" />
          {/* البعد العمودي */}
          <line x1="136" y1="64" x2="136" y2="454" />
          <line x1="130" y1="64" x2="142" y2="64" />
          <line x1="130" y1="454" x2="142" y2="454" />
        </g>

        <text
          x="268"
          y="36"
          textAnchor="middle"
          fill="#7d8590"
          fontFamily="ui-monospace, SFMono-Regular, monospace"
          fontSize="9"
          letterSpacing="0.08em"
        >
          71.5 MM
        </text>
        <text
          x="126"
          y="260"
          textAnchor="middle"
          fill="#7d8590"
          fontFamily="ui-monospace, SFMono-Regular, monospace"
          fontSize="9"
          letterSpacing="0.08em"
          transform="rotate(-90 126 260)"
        >
          147.6 MM
        </text>

        {/* الهيكل الخارجي للجهاز (CNC Frame) */}
        <rect
          x="168"
          y="64"
          width="200"
          height="390"
          rx="26"
          fill="#14171a"
          stroke="#4b535f"
          strokeWidth="1.5"
        />
        <rect
          x="176"
          y="72"
          width="184"
          height="374"
          rx="20"
          fill="#111315"
          stroke="#24282e"
          strokeWidth="1"
        />

        {/* براغي التثبيت الداخلية (Standoffs) */}
        <g stroke="#4b535f" strokeWidth="1" fill="#171a1d">
          <circle cx="192" cy="88" r="4" />
          <circle cx="344" cy="88" r="4" />
          <circle cx="192" cy="430" r="4" />
          <circle cx="344" cy="430" r="4" />
        </g>

        {/* وحدة الكاميرات العلوية */}
        <g>
          <rect
            x="186"
            y="84"
            width="68"
            height="72"
            rx="10"
            fill="#171a1d"
            stroke="#353b44"
            strokeWidth="1"
          />
          {/* عدسة 1 */}
          <circle cx="206" cy="105" r="12" fill="#111315" stroke="#4b535f" strokeWidth="1" />
          <circle cx="206" cy="105" r="5" stroke="#7d8590" strokeWidth="0.75" />
          {/* عدسة 2 */}
          <circle cx="206" cy="136" r="12" fill="#111315" stroke="#4b535f" strokeWidth="1" />
          <circle cx="206" cy="136" r="5" stroke="#7d8590" strokeWidth="0.75" />
          {/* عدسة 3 */}
          <circle cx="236" cy="120" r="11" fill="#111315" stroke="#4b535f" strokeWidth="1" />
          <circle cx="236" cy="120" r="4" stroke="#d99b38" strokeWidth="0.9" />
        </g>

        {/* اللوحة الأم (Logic Board / PCB) */}
        <g>
          <path
            d="M262 84 H342 C347 84 350 87 350 92 V298 H312 V264 H262 V84 Z"
            fill="#171a1d"
            stroke="#353b44"
            strokeWidth="1.2"
          />

          {/* مسارات نحاسية (Copper Traces) */}
          <g stroke="#d99b38" strokeWidth="1" strokeOpacity="0.65" strokeLinecap="round">
            <path d="M276 130 H292 L298 136 V154" />
            <path d="M284 124 H300 L306 130 V154" />
            <path d="M312 198 V218 L322 228 H338" />
            <path d="M304 198 V226 L316 238 H338" />
            <path d="M326 254 V288" />
            <path d="M334 254 V288" />
          </g>

          {/* المعالج الرئيسي (SoC / CPU) */}
          <rect
            x="284"
            y="154"
            width="44"
            height="44"
            rx="3"
            fill="#111315"
            stroke="#d99b38"
            strokeWidth="1.2"
          />
          <rect
            x="293"
            y="163"
            width="26"
            height="26"
            rx="1"
            fill="#171a1d"
            stroke="#353b44"
            strokeWidth="0.8"
          />
          <text
            x="306"
            y="179"
            textAnchor="middle"
            fill="#eef0f3"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
            fontSize="8"
            fontWeight="600"
          >
            SoC
          </text>

          {/* شريحة إدارة الشحن (PMIC / IC-CHG) */}
          <rect
            x="318"
            y="224"
            width="24"
            height="30"
            rx="2"
            fill="#111315"
            stroke="#d99b38"
            strokeWidth="1"
          />
          <circle cx="323" cy="229" r="1.5" fill="#d99b38" />

          {/* موصل فلاتة الشاشة (Display Flex Connector) */}
          <rect
            x="268"
            y="222"
            width="10"
            height="32"
            rx="1"
            fill="#111315"
            stroke="#7d8590"
            strokeWidth="1"
          />
          <line x1="273" y1="226" x2="273" y2="250" stroke="#d99b38" strokeWidth="1" strokeDasharray="2 2" />

          {/* مكثفات ومقاومات SMD صغيرة */}
          <g fill="#4b535f">
            <rect x="272" y="96" width="8" height="4" rx="0.5" />
            <rect x="284" y="96" width="8" height="4" rx="0.5" />
            <rect x="296" y="96" width="8" height="4" rx="0.5" />
            <rect x="334" y="106" width="6" height="10" rx="0.5" />
            <rect x="334" y="120" width="6" height="10" rx="0.5" />
          </g>
        </g>

        {/* البطارية (Li-Ion Battery Cell) */}
        <g>
          <path
            d="M186 168 H254 V274 H304 V372 H186 V168 Z"
            fill="url(#batt-hatch)"
            stroke="#4b535f"
            strokeWidth="1.2"
          />
          <rect
            x="194"
            y="286"
            width="98"
            height="76"
            rx="2"
            fill="#14171a"
            stroke="#24282e"
            strokeWidth="0.8"
          />
          <text
            x="243"
            y="314"
            textAnchor="middle"
            fill="#a6aeb8"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
            fontSize="9"
            fontWeight="600"
            letterSpacing="0.06em"
          >
            LI-ION CELL
          </text>
          <text
            x="243"
            y="330"
            textAnchor="middle"
            fill="#7d8590"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
            fontSize="8"
          >
            3.85V · 4200mAh
          </text>
          <line x1="210" y1="342" x2="276" y2="342" stroke="#24282e" strokeWidth="1" />
          <text
            x="243"
            y="354"
            textAnchor="middle"
            fill="#d99b38"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
            fontSize="7.5"
          >
            TEST PASS
          </text>
        </g>

        {/* محرك الاهتزاز والسماعة السفلية */}
        <g>
          <rect
            x="186"
            y="382"
            width="92"
            height="34"
            rx="4"
            fill="#171a1d"
            stroke="#353b44"
            strokeWidth="1"
          />
          <line x1="202" y1="399" x2="262" y2="399" stroke="#24282e" strokeWidth="1" strokeDasharray="3 3" />

          <rect
            x="286"
            y="382"
            width="64"
            height="34"
            rx="4"
            fill="#171a1d"
            stroke="#353b44"
            strokeWidth="1"
          />
          <circle cx="318" cy="399" r="9" stroke="#4b535f" strokeWidth="1" />
        </g>

        {/* منفذ الشحن USB-C وفلاتة التوصيل السفلية */}
        <g>
          <path
            d="M256 424 H280 V450 H256 Z"
            fill="#171a1d"
            stroke="#d99b38"
            strokeWidth="1.2"
          />
          <line x1="262" y1="430" x2="262" y2="444" stroke="#d99b38" strokeWidth="1" />
          <line x1="268" y1="430" x2="268" y2="444" stroke="#d99b38" strokeWidth="1" />
          <line x1="274" y1="430" x2="274" y2="444" stroke="#d99b38" strokeWidth="1" />
          {/* مسار الفلاتة من المنفذ إلى اللوحة */}
          <path
            d="M268 424 V416 H330 V298"
            stroke="#d99b38"
            strokeWidth="1"
            strokeDasharray="3 3"
            strokeOpacity="0.7"
          />
        </g>

        {/* خطوط الإشارة الفنية (CAD Callouts) — الجهة اليمنى */}
        <g fontFamily="ui-monospace, SFMono-Regular, monospace">
          {/* SoC Callout */}
          <polyline
            points="328,176 410,176 426,160 524,160"
            stroke="#d99b38"
            strokeWidth="1"
          />
          <circle cx="328" cy="176" r="2.5" fill="#d99b38" />
          <text x="524" y="153" textAnchor="end" fill="#eef0f3" fontSize="9.5" fontWeight="600">
            U01 // MAIN SoC
          </text>
          <text x="524" y="172" textAnchor="end" fill="#7d8590" fontSize="8">
            BGA-REBALL READY
          </text>

          {/* PMIC Callout */}
          <polyline
            points="342,238 416,238 430,252 524,252"
            stroke="#7d8590"
            strokeWidth="1"
          />
          <circle cx="342" cy="238" r="2.5" fill="#d99b38" />
          <text x="524" y="245" textAnchor="end" fill="#eef0f3" fontSize="9.5" fontWeight="600">
            U04 // IC-CHG
          </text>
          <text x="524" y="264" textAnchor="end" fill="#7d8590" fontSize="8">
            POWER DELIVERY 5V/9V
          </text>

          {/* USB-C Callout */}
          <polyline
            points="280,438 418,438 432,424 524,424"
            stroke="#7d8590"
            strokeWidth="1"
          />
          <circle cx="280" cy="438" r="2.5" fill="#d99b38" />
          <text x="524" y="417" textAnchor="end" fill="#eef0f3" fontSize="9.5" fontWeight="600">
            CN2 // USB-C FLEX
          </text>
          <text x="524" y="436" textAnchor="end" fill="#7d8590" fontSize="8">
            PORT &amp; MIC ASSEMBLY
          </text>

          {/* Battery Callout — الجهة اليسرى */}
          <polyline
            points="186,318 118,318 104,332 34,332"
            stroke="#7d8590"
            strokeWidth="1"
          />
          <circle cx="186" cy="318" r="2.5" fill="#a6aeb8" />
          <text x="34" y="325" textAnchor="start" fill="#eef0f3" fontSize="9.5" fontWeight="600">
            BT1 // CELL
          </text>
          <text x="34" y="344" textAnchor="start" fill="#7d8590" fontSize="8">
            4200mAh L-PACK
          </text>
        </g>

        {/* شريط بيانات المخطط السفلي (Title Block) */}
        <g>
          <line x1="12" y1="476" x2="548" y2="476" stroke="#24282e" strokeWidth="1" />
          <text
            x="26"
            y="495"
            fill="#7d8590"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
            fontSize="8.5"
            letterSpacing="0.08em"
          >
            DWG NO: WS-014 // REV 2.4
          </text>
          <text
            x="534"
            y="495"
            textAnchor="end"
            fill="#d99b38"
            fontFamily="ui-monospace, SFMono-Regular, monospace"
            fontSize="8.5"
            letterSpacing="0.08em"
          >
            SCALE 1:1 · DIAGNOSTIC VIEW
          </text>
        </g>
      </svg>
    </figure>
  );
}
