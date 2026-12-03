import type { Extremo } from "../domain/cable.ts";
const tinta: Record<string, string> = {
  naranja: "#cc6927",
  verde: "#23805f",
  azul: "#2777ab",
  marrón: "#89563c",
};
export function color(h: string) {
  return tinta[h.replace("blanco/", "")] ?? "#bcc8c5";
}
export function ClavijaSVG({ hilos, lado }: { hilos: Extremo; lado: string }) {
  return (
    <svg
      className="pieza"
      viewBox="0 0 360 224"
      role="img"
      aria-label={
        "Clavija " + lado + " vista por los contactos, pin 1 a la izquierda"
      }
    >
      <defs>
        <linearGradient id="plastico" x2="1" y2="1">
          <stop stopColor="#fafffc" />
          <stop offset=".5" stopColor="#bed0c8" />
          <stop offset="1" stopColor="#e4ede7" />
        </linearGradient>
        <linearGradient id="oro" x2="0" y2="1">
          <stop stopColor="#ad8135" />
          <stop offset=".5" stopColor="#efd697" />
          <stop offset="1" stopColor="#bf9753" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="#799589" strokeWidth="1">
        <path d="M56 59H80M63 53v12M280 59h24m-6-6v12M69 163h19m-12-5v12M272 163h19m-7-5v12" />
      </g>
      <path d="M141 183h78v42h-78z" fill="#435b59" />
      <path d="M147 184h5v40h-5z" fill="#81958c" />
      <path
        d="M96 45h168v73l-9 12v39l-25 16v14H130v-14l-25-16v-39l-9-12Z"
        fill="url(#plastico)"
        stroke="#4b6860"
        strokeWidth="2.5"
      />
      <path
        d="M105 53h150v60H105zM119 134h122v26l-15 9h-93l-14-9z"
        fill="#eff5ed"
        stroke="#91a69b"
      />
      {hilos.map((h, i) => {
        const x = 116 + i * 18,
          route =
            "M" +
            x +
            " 86 V126 Q" +
            x +
            " 143 " +
            (150 + i * 8) +
            " 167 L" +
            (156 + i * 6) +
            " 190";
        return (
          <g key={i}>
            <text x={x} y="33" textAnchor="middle" fill="#415e54" fontSize="12">
              {i + 1}
            </text>
            <path
              d={route}
              fill="none"
              stroke={h ? color(h) : "#acbcb1"}
              strokeWidth={h ? 7 : 2}
              strokeDasharray={h ? undefined : "3 4"}
            />
            {h?.startsWith("blanco") && (
              <path
                d={route}
                fill="none"
                stroke="#fff9e9"
                strokeWidth="5"
                strokeDasharray="5 6"
              />
            )}
            <rect
              x={x - 5}
              y="55"
              width="10"
              height="32"
              rx="1"
              fill="url(#oro)"
              stroke="#9c7e42"
            />
          </g>
        );
      })}
      <rect
        x="126"
        y="169"
        width="108"
        height="10"
        rx="2"
        fill="#9eafa3"
        fillOpacity=".85"
        stroke="#647f73"
      />
      <path d="M101 51v62l9 13v37" fill="none" stroke="white" strokeWidth="3" />
    </svg>
  );
}
