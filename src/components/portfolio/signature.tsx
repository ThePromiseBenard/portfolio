// Hand-lettered ThePromisebenard, shared by the site header and social cards.
export function Signature({
  width = 156,
  color = "currentColor",
}: {
  width?: number;
  color?: string;
}) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 311 56"
      width={width}
      height={(width * 56) / 311}
      fill="none"
      stroke={color}
      strokeWidth="2.35"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g transform="rotate(-2 155 25) translate(10 0) skewX(-13)">
        <path d="M1 17C-4 3 25 9 50 5 M18 8Q13 27 14 43C14 51 19 43 23 34 M22 39C23 33 36 17 32 13C28 9 24 23 24 41C30 23 38 21 36 32S39 42 44 35 M44 35C61 30 52 20 46 30C38 45 53 44 61 34" />
        <path d="M61 22C57 13 73 5 83 8C99 12 86 33 65 31 M74 15C70 28 68 39 69 48 M74 41Q82 36 87 28Q90 23 88 40C91 30 94 25 96 28Q97 31 100 30 M106 27C97 25 94 43 102 41C110 40 113 23 107 28C103 32 112 36 118 29 M118 28L117 41C125 20 129 24 127 40C136 20 140 23 138 34S143 42 147 34 M148 27Q144 49 156 36 M150 20L151 18 M156 36L163 25C160 32 172 42 161 42Q154 41 161 38L173 34 M173 34C186 30 181 22 175 29C166 42 181 45 188 33" />
        <path d="M188 33C206 6 192 1 189 25C185 51 202 41 202 30C202 21 189 35 207 32 M207 33C219 29 215 22 209 29C200 43 216 45 222 30 M222 28L221 41C231 17 236 27 234 35Q232 46 242 35 M254 30C249 19 235 39 244 41C248 42 252 33 254 27Q251 48 262 34 M263 28L261 41C267 24 270 26 273 29Q275 31 278 29 M287 30C277 19 269 43 279 40C285 38 300 5 295 8C291 11 286 29 287 37C288 49 299 34 307 32" />
        <path d="M18 9Q16 27 14 43M74 16Q72 31 69 47M163 27Q167 33 166 39" />
      </g>
    </svg>
  );
}
