import styles from "./developer-illustration.module.css";

/** Someone at their desk while the code writes itself. Decorative only. */
export function DeveloperIllustration() {
  return (
    <svg
      viewBox="0 0 480 480"
      fill="none"
      aria-hidden
      className="h-auto w-full max-w-130"
    >
      <path
        d="M28 432H452"
        stroke="#131a33"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <g className={styles.window}>
        <g transform="translate(14 -6)">
          <rect x="214" y="44" width="232" height="164" rx="14" fill="#fff" />
          <path
            d="M214 58a14 14 0 0 1 14-14h204a14 14 0 0 1 14 14v18H214Z"
            fill="#1b5cff"
          />
          <circle cx="232" cy="60" r="4.5" fill="#fff" />
          <circle cx="247" cy="60" r="4.5" fill="#fff" fillOpacity=".6" />
          <circle cx="262" cy="60" r="4.5" fill="#fff" fillOpacity=".6" />
          <g strokeWidth="9" strokeLinecap="round">
            <path
              className={styles.line}
              pathLength={1}
              style={{ animationDelay: "0s" }}
              d="M236 98H290"
              stroke="#1b5cff"
            />
            <path
              className={styles.line}
              pathLength={1}
              style={{ animationDelay: "0.5s" }}
              d="M308 98H372"
              stroke="#131a33"
            />
            <path
              className={styles.line}
              pathLength={1}
              style={{ animationDelay: "1s" }}
              d="M256 119H330"
              stroke="#ff6f4e"
            />
            <path
              className={styles.line}
              pathLength={1}
              style={{ animationDelay: "1.5s" }}
              d="M348 119H414"
              stroke="#c9d6f7"
            />
            <path
              className={styles.line}
              pathLength={1}
              style={{ animationDelay: "2s" }}
              d="M256 140H302"
              stroke="#131a33"
            />
            <path
              className={styles.line}
              pathLength={1}
              style={{ animationDelay: "2.5s" }}
              d="M320 140H392"
              stroke="#ffc02e"
            />
            <path
              className={styles.line}
              pathLength={1}
              style={{ animationDelay: "3s" }}
              d="M256 161H350"
              stroke="#c9d6f7"
            />
            <path
              className={styles.line}
              pathLength={1}
              style={{ animationDelay: "3.5s" }}
              d="M236 182H276"
              stroke="#1b5cff"
            />
          </g>
          <rect
            className={styles.caret}
            x="290"
            y="174"
            width="4"
            height="16"
            rx="2"
            fill="#131a33"
          />
        </g>
      </g>
      <g>
        <path
          d="M66 372C66 330 64 300 70 268"
          stroke="#131a33"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          className={styles.leaf}
          style={{ transformOrigin: "69px 290px" }}
          d="M69 290C40 284 26 258 32 230C58 236 74 260 69 290Z"
          fill="#12805c"
        />
        <path
          className={styles.leaf}
          style={{ transformOrigin: "68px 312px", animationDelay: "-2s" }}
          d="M68 312C70 280 90 262 112 262C114 290 96 312 68 312Z"
          fill="#1fa678"
        />
        <path
          className={styles.leaf}
          style={{ transformOrigin: "66px 344px" }}
          d="M66 344C44 346 24 332 18 312C42 306 62 320 66 344Z"
          fill="#1fa678"
        />
        <path
          className={styles.leaf}
          style={{ transformOrigin: "70px 272px", animationDelay: "-2s" }}
          d="M70 272C58 250 62 226 78 210C94 228 92 254 70 272Z"
          fill="#12805c"
        />
      </g>
      <path
        d="M36 368H98L90 424a9 9 0 0 1-9 8H53a9 9 0 0 1-9-8Z"
        fill="#ff6f4e"
      />
      <path d="M32 362H102V378H32Z" fill="#e4553a" />
      {/* Stool */}
      <path
        d="M166 344V424M134 430H198"
        stroke="#131a33"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <rect x="122" y="334" width="96" height="16" rx="8" fill="#1b5cff" />
      {/* Far leg */}
      <path
        d="M172 316H262L286 408"
        stroke="#3b4888"
        strokeWidth="34"
        strokeLinejoin="round"
      />
      <path d="M279 404H308C320 408 328 418 329 430H279Z" fill="#d3dcf5" />
      <path d="M279 424H329V432H279Z" fill="#1447cc" />
      {/* Near leg */}
      <path
        d="M164 316H246L240 408"
        stroke="#131a33"
        strokeWidth="38"
        strokeLinejoin="round"
        strokeLinecap="round"
      />
      <rect x="222" y="396" width="37" height="14" fill="#f2a27e" />
      <path d="M221 406H258C274 408 284 418 285 430H221Z" fill="#fff" />
      <path d="M221 424H285V432H221Z" fill="#1b5cff" />
      <g className={styles.body}>
        {/* Far arm */}
        <path
          d="M200 226L236 272L286 270"
          stroke="#e0a01a"
          strokeWidth="24"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
        {/* Torso */}
        <path
          d="M126 332C122 280 124 232 146 214C160 203 196 202 208 216C220 236 208 288 208 332Z"
          fill="#ffc02e"
        />
        <path d="M126 320H208.500V334H126Z" fill="#e0a01a" />
        {/* Head */}
        <g className={styles.head}>
          <circle cx="138" cy="106" r="19" fill="#131a33" />
          <path
            d="M144 160C134 118 160 94 190 98C216 100 226 118 220 140L176 178C164 180 150 176 144 160Z"
            fill="#131a33"
          />
          <path
            d="M174 212V170H200V206C196 218 180 220 174 212Z"
            fill="#e58d68"
          />
          <path
            d="M166 138C172 124 214 118 220 136C225 152 222 172 212 182C200 192 178 188 170 176C164 166 164 150 166 138Z"
            fill="#f2a27e"
          />
          <path
            d="M160 152C158 118 184 104 208 110C224 114 226 130 220 142C206 142 192 136 184 128C182 142 174 152 166 156Z"
            fill="#131a33"
          />
          <g className={styles.eyes} fill="#131a33">
            <ellipse cx="198" cy="153" rx="2.800" ry="3.800" />
            <ellipse cx="214" cy="153" rx="2.800" ry="3.800" />
          </g>
          <path
            d="M207 154L211 164H205"
            stroke="#c96f4c"
            strokeWidth="2.200"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M196 172C201 177 207 177 211 173"
            stroke="#131a33"
            strokeWidth="2.400"
            strokeLinecap="round"
          />
          <ellipse
            cx="190"
            cy="166"
            rx="6"
            ry="4"
            fill="#ff6f4e"
            fillOpacity=".45"
          />
          <path
            d="M168 150C160 112 182 97 201 100"
            stroke="#1b5cff"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <rect
            x="159"
            y="142"
            width="19"
            height="30"
            rx="9.500"
            fill="#1b5cff"
          />
        </g>
        <path
          d="M168 208C176 220 198 220 206 210"
          stroke="#e0a01a"
          strokeWidth="9"
          strokeLinecap="round"
        />
      </g>
      {/* Desk */}
      <path
        d="M424 298V430M352 298V430"
        stroke="#131a33"
        strokeWidth="7"
        strokeLinecap="round"
      />
      <rect x="232" y="288" width="218" height="13" rx="6.500" fill="#131a33" />
      {/* Laptop */}
      <path
        d="M282 284H352"
        stroke="#c9d6f7"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M352 283L374 224"
        stroke="#fff"
        strokeWidth="9"
        strokeLinecap="round"
      />
      {/* Mug */}
      <g
        className={styles.steam}
        stroke="#fff"
        strokeWidth="3.500"
        strokeLinecap="round"
      >
        <path d="M406 248C400 240 412 236 406 226" />
        <path d="M418 248C412 240 424 236 418 226" />
      </g>
      <path
        d="M426 264H432a7 7 0 0 1 0 14H426"
        stroke="#ff6f4e"
        strokeWidth="5"
      />
      <path
        d="M397 256H427V280a8 8 0 0 1-8 8H405a8 8 0 0 1-8-8Z"
        fill="#ff6f4e"
      />
      {/* Near arm */}
      <g className={styles.body}>
        <g className={styles.arm}>
          <path
            d="M164 236L190 292L262 276"
            stroke="#ffc02e"
            strokeWidth="29"
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <path
            d="M150 242L176 298C180 306 186 308 194 306L264 291"
            stroke="#e0a01a"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            className={styles.hand}
            d="M268 264C282 260 298 264 304 274C304 281 296 283 288 282L272 286Z"
            fill="#f2a27e"
          />
        </g>
      </g>
    </svg>
  );
}
