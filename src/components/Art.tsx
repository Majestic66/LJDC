import { useId, type CSSProperties } from "react";

// Each SVG owns its paint servers so the same sprite can appear on several reels.
export const finishes = [
  ["#ff96fa", "#ef39b7", "#9b0a65", "#490e5a"],
  ["#98f8ff", "#23b2ff", "#1551cc", "#21106e"],
  ["#e7b6ff", "#a057ff", "#6422cd", "#330b76"],
  ["#aeffdb", "#18e7c6", "#008e9c", "#063d64"],
  ["#ffbf90", "#ff5854", "#d81c44", "#620c45"],
];
export function chestStyle(i: number) {
  const [shine, paint, shade, edge] = finishes[i % finishes.length];
  return {
    "--shine": shine,
    "--paint": paint,
    "--shade": shade,
    "--edge": edge,
    "--i": i,
  } as CSSProperties;
}
export function Glint() {
  return (
    <svg viewBox="0 0 40 40" aria-hidden="true">
      <path
        fill="currentColor"
        d="M20 0C23 16 24 17 40 20Q23 22 20 40Q17 22 0 20Q17 17 20 0Z"
      />
    </svg>
  );
}
export function Chest({ number }: { number: string | number }) {
  const id = useId();
  const fill = (n: string) => "url(#" + id + n + ")";
  return (
    <svg
      className="chest"
      viewBox="0 0 200 160"
      aria-hidden="true"
      overflow="visible"
    >
      <defs>
        <linearGradient id={id + "body"} x2="0" y2="1">
          <stop stopColor="var(--shade)" />
          <stop offset=".23" stopColor="var(--paint)" />
          <stop offset=".93" stopColor="var(--shade)" />
          <stop offset="1" stopColor="var(--edge)" />
        </linearGradient>
        <linearGradient id={id + "cap"} x2=".12" y2="1">
          <stop stopColor="var(--shine)" />
          <stop offset=".26" stopColor="var(--paint)" />
          <stop offset=".31" stopColor="var(--shine)" />
          <stop offset=".48" stopColor="var(--paint)" />
          <stop offset="1" stopColor="var(--shade)" />
        </linearGradient>
        <linearGradient id={id + "gold"} x2=".08" y2="1">
          <stop stopColor="#fff7b2" />
          <stop offset=".23" stopColor="#ffdc54" />
          <stop offset=".44" stopColor="#ffb31e" />
          <stop offset=".68" stopColor="#ff8d18" />
          <stop offset=".91" stopColor="#ffcd3c" />
          <stop offset="1" stopColor="#c75211" />
        </linearGradient>
        <linearGradient id={id + "rim"}>
          <stop stopColor="#d35a10" />
          <stop offset=".07" stopColor="#ffad20" />
          <stop offset=".23" stopColor="#fff6a1" />
          <stop offset=".5" stopColor="#ffbc28" />
          <stop offset=".8" stopColor="#ffe158" />
          <stop offset="1" stopColor="#c44c12" />
        </linearGradient>
        <linearGradient id={id + "text"} x2="0" y2="1">
          <stop stopColor="white" />
          <stop offset=".62" stopColor="#fffdf3" />
          <stop offset="1" stopColor="#ffe389" />
        </linearGradient>
      </defs>
      <g strokeLinejoin="round">
        <path
          d="M13 57H187L182 136Q181 149 167 149H33Q19 149 18 136Z"
          fill={fill("body")}
          stroke="#160a3c"
          strokeWidth="8"
        />
        <path
          d="M20 68H180L177 133Q175 140 164 140H36Q25 140 23 133Z"
          fill="none"
          stroke="var(--shine)"
          strokeWidth="3"
        />
        <path d="M17 70H183L182 81H18Z" fill="var(--edge)" opacity=".55" />
        <path
          d="M22 80H88L43 139H26Z M99 80H123L80 139H56Z"
          fill="white"
          opacity=".09"
        />
        <path d="M31 140H169V147H31Z" fill={fill("rim")} />
        {[false, true].map((flip) => (
          <g
            key={String(flip)}
            transform={flip ? "translate(200) scale(-1 1)" : ""}
          >
            <path
              d="M14 65H32L35 138L19 140Z"
              fill={fill("gold")}
              stroke="#9e4114"
              strokeWidth="2"
            />
            <path d="M18 77L21 130" stroke="#fff299" strokeWidth="4" />
            <path
              d="M16 119H32L49 137V150H27Q16 150 16 141Z"
              fill={fill("gold")}
              stroke="#873014"
              strokeWidth="3"
            />
            <path
              d="M18 122H31L45 137"
              stroke="#ffffab"
              strokeWidth="3"
              fill="none"
            />
            <circle cx="29" cy="136" r="5" fill="#aa4312" />
            <circle cx="29" cy="134" r="3" fill="#ffe063" />
            <circle cx="25" cy="92" r="4" fill="#ac4513" />
            <circle cx="25" cy="90" r="3" fill="#fff49e" />
          </g>
        ))}
        <path
          d="M15 68L29 37H171L185 68Z"
          fill="#28134d"
          stroke={fill("gold")}
          strokeWidth="5"
        />
        <path
          className="chest-light"
          d="M23 65L32 43H168L177 65Z"
          fill="#fffac1"
        />
        <g className="lid">
          <path
            d="M9 65V47Q9 11 42 11H158Q191 11 191 47V65Z"
            fill={fill("cap")}
            stroke="#1b0a3f"
            strokeWidth="8"
          />
          <path
            d="M15 45Q17 15 42 15H158Q183 15 185 45"
            stroke="var(--shine)"
            fill="none"
            strokeWidth="4"
          />
          <path
            d="M58 16H94L61 56H34Z M104 16H120L89 56H75Z"
            fill="#fff"
            opacity=".16"
          />
          {[false, true].map((flip) => (
            <g
              key={String(flip)}
              transform={flip ? "translate(200) scale(-1 1)" : ""}
            >
              <path
                d="M10 58V44Q10 10 41 10H57Q36 18 36 45V58Z"
                fill={fill("gold")}
                stroke="#9f3914"
                strokeWidth="2"
              />
              <path d="M14 43Q14 15 42 13H49Q32 17 32 41Z" fill={fill("rim")} />
              <path
                d="M14 41Q14 13 43 13"
                fill="none"
                stroke="#ffffc2"
                strokeWidth="4"
              />
              <circle cx="24" cy="47" r="4" fill="#b44b12" />
              <circle cx="24" cy="45" r="3" fill="#fff39f" />
            </g>
          ))}
          <rect
            x="7"
            y="54"
            width="186"
            height="16"
            rx="6"
            fill={fill("gold")}
            stroke="#652139"
            strokeWidth="3"
          />
          <path d="M12 57H188" stroke="#fff794" strokeWidth="3" />
          <path
            d="M78 42L100 25L122 42L100 66Z"
            fill={fill("gold")}
            stroke="#932f2d"
            strokeWidth="2"
          />
          <path d="M86 42L100 32L114 42L100 57Z" fill="var(--edge)" />
          <path d="M86 42L100 32L114 42L100 47Z" fill="var(--shine)" />
          <path d="M86 42L100 47V57Z" fill="var(--paint)" />
        </g>
        <g
          className="chest-number"
          textAnchor="middle"
          fontSize="82"
          fontFamily="'Lilita One',sans-serif"
        >
          <text
            x="100"
            y="135"
            stroke="var(--edge)"
            strokeWidth="10"
            fill="var(--edge)"
          >
            {number}
          </text>
          <text
            x="100"
            y="131"
            stroke="var(--edge)"
            strokeWidth="7"
            paintOrder="stroke"
            fill={fill("text")}
          >
            {number}
          </text>
        </g>
      </g>
    </svg>
  );
}

export type SymbolId = "quille" | "boule" | "strike" | "coin";
export function Sprite({ kind }: { kind: SymbolId }) {
  const id = useId();
  return (
    <svg viewBox="0 0 120 120" className={"sprite " + kind} aria-hidden="true">
      <defs>
        <radialGradient id={id + "ball"} cx=".32" cy=".21" r=".82">
          <stop stopColor="#ffbeff" />
          <stop offset=".32" stopColor="#b55cff" />
          <stop offset=".68" stopColor="#6d22d5" />
          <stop offset=".92" stopColor="#2b0d7b" />
          <stop offset="1" stopColor="#5936df" />
        </radialGradient>
        <linearGradient id={id + "gold"} x2=".4" y2="1">
          <stop stopColor="#fff8b1" />
          <stop offset=".35" stopColor="#fff043" />
          <stop offset=".7" stopColor="#ffab0c" />
          <stop offset="1" stopColor="#ff630a" />
        </linearGradient>
        <linearGradient id={id + "pin"}>
          <stop stopColor="#8eaeff" />
          <stop offset=".25" stopColor="white" />
          <stop offset=".5" stopColor="#fffbff" />
          <stop offset=".88" stopColor="#b4bcff" />
          <stop offset="1" stopColor="#5f64b3" />
        </linearGradient>
      </defs>
      {kind === "boule" ? (
        <>
          <circle
            cx="60"
            cy="60"
            r="52"
            fill={"url(#" + id + "ball)"}
            stroke="#d7a7ff"
            strokeWidth="2"
          />
          <path
            d="M11 70Q39 113 99 34Q70 97 24 95Z"
            fill="#f462ff"
            opacity=".36"
          />
          <path
            d="M22 40Q34 16 56 18Q38 22 22 40M63 108Q98 99 110 64Q102 102 63 108"
            fill="white"
            opacity=".75"
          />
          <g fill="#1e094f" stroke="#c881fb" strokeWidth="2">
            <ellipse cx="57" cy="34" rx="8" ry="10" />
            <ellipse cx="81" cy="38" rx="8" ry="10" />
            <ellipse cx="64" cy="61" rx="9" ry="11" />
          </g>
        </>
      ) : kind === "quille" ? (
        <g transform="rotate(13 60 60)">
          <path
            d="M41 109Q25 83 46 53Q54 41 46 26C35 -2 85 -2 74 26Q66 41 74 53Q95 83 79 109Q60 115 41 109Z"
            fill={"url(#" + id + "pin)"}
            stroke="#c3d6ff"
            strokeWidth="2"
          />
          <path
            d="M48 33Q60 36 72 33V39Q60 42 48 39ZM48 43Q60 46 72 43L74 50Q60 53 46 50Z"
            fill="#f62953"
          />
          <path
            d="M47 64Q39 79 44 92"
            fill="none"
            stroke="white"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </g>
      ) : kind === "strike" ? (
        <g strokeLinejoin="round">
          <path
            d="M59 10H100L72 48H98L27 113L45 70H21Z"
            fill="#ff6115"
            stroke="#ed4b0d"
            strokeWidth="8"
          />
          <path
            d="M59 7H100L68 45H98L27 108L49 64H21Z"
            fill={"url(#" + id + "gold)"}
            stroke="#fff394"
            strokeWidth="4"
          />
          <path d="M26 61L61 10H91Z" fill="white" opacity=".53" />
        </g>
      ) : (
        <>
          <circle cx="60" cy="64" r="53" fill="#de5010" />
          <circle
            cx="60"
            cy="58"
            r="52"
            fill={"url(#" + id + "gold)"}
            stroke="#fff2a1"
            strokeWidth="3"
          />
          <circle
            cx="60"
            cy="58"
            r="41"
            fill="#ffac0b"
            stroke="#ee7007"
            strokeWidth="5"
          />
          <path
            d="M60 22L70 45L95 48L76 65L81 90L60 77L39 90L44 65L25 48L50 45Z"
            fill={"url(#" + id + "gold)"}
            stroke="#ffe889"
            strokeWidth="2"
          />
        </>
      )}
    </svg>
  );
}
