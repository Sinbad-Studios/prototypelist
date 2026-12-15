const symbols = {
  play: 'M6 3L21 12 6 21Z', pause: 'M8 5V19M16 5V19',
  gear: 'M9 5L10 2H14L15 5 18 6 21 6 22 10 20 12 21 16 18 20 15 19 12 22 9 19 6 20 3 16 4 12 2 10 3 6 6 6Z M16 12a4 4 0 1 1-8 0 4 4 0 1 1 8 0',
  sound: 'M3 9h4l5-5v16l-5-5H3zM16 9q3 3 0 6M19 6q6 6 0 12',
  mute: 'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m-6 0l6-6',
  toolkit: 'M3 8h18v12H3zM8 8V4h8v4M3 13h7m4 0h7M10 12h4v4h-4z',
  levels: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  bolt: 'M13 2L3 14h8l-1 8L21 9h-8z',
  daily: 'M12 7a7.5 7.5 0 1 0 .1 0M12 7V3M9 3h6M18 8l2-2M12 14l3-3',
  close: 'M6 6l12 12M18 6L6 18', check: 'M4 13l5 5L20 6',
  cut: 'M9 17a3 3 0 1 0-6 0 3 3 0 1 0 6 0M21 17a3 3 0 1 0-6 0 3 3 0 1 0 6 0M8 15L19 3M16 15L5 3',
  pin: 'M5 15V9a7 7 0 0 1 14 0v6M2 15h6v4H2zM16 15h6v4h-6zM5 19v3M19 19v3',
  snow: 'M12 2v20M4 7l16 10M20 7L4 17M9 4l3 3 3-3M9 20l3-3 3 3M4 10l4-1-1-4M20 14l-4 1 1 4M4 14l4 1-1 4M20 10l-4-1 1-4',
  retry: 'M3 5v6h6M4 11a8 8 0 1 1 2 7', eye: 'M2 12Q12-2 22 12 12 26 2 12M15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
  lock: 'M5 10h14v11H5z M8 10V7a4 4 0 1 1 8 0v3M12 14v3', back: 'M16 5l-7 7 7 7', next: 'M8 5l7 7-7 7',
  trophy: 'M6 3h12v5c0 11-12 11-12 0zM6 5H2q0 7 6 7M18 5h4q0 7-6 7M12 16v5M7 21h10',
  home: 'M2 11L12 2 22 11M5 10v11h5v-7h4v7h5V10', info: 'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 7v1m0 4v5',
};
export function icon(id, size = 22) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="${id === 'play' || id === 'bolt' ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="2.15" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[id]}"/></svg>`;
}
export const token = `<span class="token">${icon('bolt', 14)}</span>`;

// Hand-lettered face, with a common extrusion behind both halves.
export const wordmark = `<svg viewBox="0 0 374 92" aria-label="FuseBox" role="img" class="wordmark">
  <defs>
    <linearGradient id="white" x2="0" y2="1"><stop stop-color="#fff"/><stop offset=".53" stop-color="#f1ffff"/><stop offset=".54" stop-color="#b2e6fa"/><stop offset="1" stop-color="#83caeb"/></linearGradient>
    <linearGradient id="yellow" x2="0" y2="1"><stop stop-color="#ffed87"/><stop offset=".53" stop-color="#ffca30"/><stop offset=".54" stop-color="#ffac19"/><stop offset="1" stop-color="#ff762c"/></linearGradient>
    <path id="fuse" d="M0 0H43V14H16V24H38V38H16V59H0Z M47 0H63V43L65 45H77L79 43V0H95V50L86 59H56L47 50Z M109 0H148V14H119L117 16V21L120 23H140L148 31V50L139 59H100V45H130L132 43V38L129 36H108L100 28V9Z M153 0H196V14H169V23H192V36H169V45H196V59H153Z"/>
    <path id="box" fill-rule="evenodd" d="M201 0H240L249 9V24L244 29L250 35V50L241 59H201ZM217 13V23H230L233 21V15L231 13ZM217 36V46H231L234 44V38L231 36Z M264 0H294L303 9V50L294 59H264L255 50V9ZM273 14L271 16V43L273 45H285L287 43V16L285 14Z M305 0H324L332 17L341 0H360L343 29L360 59H341L332 41L324 59H305L322 29Z"/>
    <g id="logo"><use href="#fuse"/><use href="#box"/></g>
  </defs>
  <g transform="translate(14 9) skewX(-9)" stroke-linejoin="round">
    <use href="#logo" y="9" stroke="#061327" stroke-width="9"/>
    <use href="#logo" y="5" fill="#235478" stroke="#071b33" stroke-width="6"/>
    <use href="#box" y="5" fill="#b24a22"/>
    <use href="#fuse" fill="url(#white)" stroke="#ebffff" stroke-width="1.6"/>
    <use href="#box" fill="url(#yellow)" stroke="#fff09d" stroke-width="1.6"/>
  </g>
</svg>`;

function skyline() {
  let city = '';
  for (let i = 0; i < 17; i++) {
    const x = i * 27 - 10, top = 196 + (i * 73 % 127);
    city += `<path d="M${x} 490V${top}h7v-9h17v9h7v${490 - top}Z" fill="#1b2755"/><path d="M${x + 3} ${top}h3v132h-3Z" fill="#353777"/>`;
    for (let j = 0; j < 10; j++) if ((i * 5 + j * 11) % 4) {
      city += `<path d="M${x + 9} ${top + 6 + j * 11}h5v4h-5zm9 0h5v4h-5z" fill="${j % 3 ? '#f99a6d' : '#8ee8ff'}" opacity=".68"/>`;
    }
  }
  return city;
}

// Night-shift mascot and district silhouette. Inline paths keep the art
// sharp on high-DPI screens, with no image or font requests during play.
export const illustration = `<svg class="skyline" aria-hidden="true" viewBox="0 0 432 520" preserveAspectRatio="xMidYMid slice">
  <defs>
    <linearGradient id="twilight" x2="0" y2="1"><stop stop-color="#08142c"/><stop offset=".29" stop-color="#17386c"/><stop offset=".54" stop-color="#8c5288"/><stop offset=".7" stop-color="#ff9563"/><stop offset="1" stop-color="#382057"/></linearGradient>
    <linearGradient id="visor" x2=".12" y2="1"><stop stop-color="#184569"/><stop offset=".5" stop-color="#0a203c"/><stop offset="1" stop-color="#0a1128"/></linearGradient>
    <linearGradient id="shell" x2=".27" y2="1"><stop stop-color="#fffba8"/><stop offset=".32" stop-color="#ffda49"/><stop offset=".74" stop-color="#ffac18"/><stop offset="1" stop-color="#e66a20"/></linearGradient>
    <linearGradient id="teal" x2=".2" y2="1"><stop stop-color="#81fff3"/><stop offset=".45" stop-color="#25b9c3"/><stop offset="1" stop-color="#196490"/></linearGradient>
    <radialGradient id="shine"><stop stop-color="#74ffff" stop-opacity=".72"/><stop offset="1" stop-color="#38f8ff" stop-opacity="0"/></radialGradient>
    <linearGradient id="night" x2="0" y2="1"><stop stop-color="#09182b" stop-opacity="0"/><stop offset=".85" stop-color="#09182b"/></linearGradient>
    <path id="flash" d="M0 -9L2 -2 9 0 2 2 0 9 -2 2 -9 0 -2 -2Z" fill="#fff2a0"/>
    <g id="pole" fill="#101d3e"><path d="M20 320L31 0H41L52 320ZM0 18H79V26H0ZM-13 50H53V56H-13Z"/><path d="M0 9H6V23H0ZM68 9H74V23H68ZM43 39H50V51H43Z"/></g>
    <g id="arm"><path d="M0 0Q24 71 70 6" stroke="#081631" stroke-width="30" fill="none"/><path d="M0 0Q24 71 70 6" stroke="#42688d" stroke-width="21" fill="none" stroke-dasharray="6 4"/></g>
  </defs>
  <rect width="432" height="520" fill="url(#twilight)"/>
  <g opacity=".8" fill="#75c5ff">${Array.from({ length: 63 }, (_, i) => `<circle cx="${(i * 139 + 7) % 431}" cy="${(i * 73 + 17) % 290}" r="${i % 4 ? .9 : 1.7}"/>`).join('')}</g>
  <path fill="#f9a5ac" opacity=".36" d="M0 193L93 215 42 212 111 231 0 209ZM432 156L313 196 398 180 355 198 432 181Z"/>
  <circle cx="210" cy="308" r="138" fill="#ffcb76"/>
  <path d="M39 318H366M54 345H371M53 372H375" stroke="#ff8471" stroke-width="8"/>
  ${skyline()}
  <use href="#pole" transform="translate(3 199) rotate(-7)"/><use href="#pole" transform="translate(436 208) scale(-1 1) rotate(-8)"/>
  <path stroke="#101d3e" stroke-width="3" fill="none" d="M-8 175Q42 230 104 216T263 223Q374 271 441 180M-6 232Q45 208 86 275T255 287Q397 301 440 202M-5 201Q44 268 120 247T295 223Q394 262 450 139"/>
  <path fill="#101c3a" d="M0 303H36V367H55V338H81V391H150V441H275V380H332V349H381V322H413V286H432V520H0Z"/>
  <g transform="translate(32 76) scale(.85)"><g class="bot" stroke="#07182e" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">
    <ellipse cx="218" cy="283" rx="207" ry="157" fill="url(#shine)" stroke="none"/>
    <use href="#arm" transform="translate(284 349) rotate(-8)"/>
    <use href="#arm" transform="translate(152 350) scale(-1 1)"/>
    <path d="M177 330L151 356 161 417 191 438 257 431 283 386 273 344Z" fill="url(#teal)"/>
    <path d="M163 367L196 387 276 365 272 406 207 436 169 417Z" fill="#176497"/>
    <path d="M189 376L240 372 242 409 191 414Z" fill="#112e4a"/>
    <path d="M199 389L227 386M200 399L215 397" stroke="#6cfde4" stroke-width="4"/>
    <g transform="rotate(-7 212 265)">
      <rect x="91" y="250" width="248" height="68" rx="18" fill="#15405e"/>
      <path d="M96 267V293M326 265V291" stroke="#42dcd6"/>
      <rect x="108" y="200" width="212" height="154" rx="53" fill="url(#teal)"/>
      <path d="M116 245Q120 217 159 216H278Q307 216 309 245L305 300Q299 334 265 336H159Q121 330 120 305Z" fill="url(#visor)"/>
      <path d="M128 296L127 263Q126 239 150 236L258 237Z" fill="#326187" stroke="none" opacity=".38"/>
      <g stroke="none" fill="#81fff5">
        <rect x="156" y="264" width="21" height="38" rx="10"/><rect x="243" y="264" width="21" height="38" rx="10"/>
        <rect x="167" y="266" width="6" height="12" rx="3" fill="#fff"/><rect x="253" y="266" width="6" height="12" rx="3" fill="#fff"/>
        <path d="M193 298Q208 316 225 298" fill="none" stroke="#77fff1" stroke-width="6"/>
        <path d="M145 310h15m99 0h15" stroke="#ff8598" stroke-width="6"/>
      </g>
      <path d="M110 211Q110 143 190 141H239Q308 148 318 219L301 226 124 224Z" fill="url(#shell)"/>
      <path d="M191 142L194 132H233L241 145 236 208H190Z" fill="#ffcb33"/>
      <path d="M127 195Q138 160 178 156M203 142H223" stroke="#fff4a2" fill="none" stroke-width="8"/>
      <path d="M287 173L298 209H277Z" stroke="none" fill="#d6751d"/>
      <path d="M98 223Q114 196 216 198T329 219Q333 241 311 241Q201 229 106 242Q89 238 98 223Z" fill="url(#shell)"/>
      <path d="M110 219Q180 197 298 214" fill="none" stroke="#fff07a" stroke-width="5"/>
      <path d="M211 155L238 174 230 204 195 204 187 174Z" fill="#172947" stroke-width="4"/>
      <path d="M218 164L196 185H209L204 200 229 178H214Z" fill="#ffcc32" stroke="none"/>
    </g>
    <g transform="translate(75 353) rotate(-28)">
      <path d="M8 6C4 78 79 94 69 145" fill="none" stroke-width="21"/><path d="M8 6C4 78 79 94 69 145" fill="none" stroke="#32d6d0" stroke-width="11"/>
      <path d="M-3 -66V-93H8V-64M19-65V-92H30V-64" fill="#e7f3ff" stroke-width="5"/>
      <path d="M-12 -70H39V-41L29 -30V15H-5V-29L-12 -40Z" fill="url(#shell)"/>
      <path d="M-10 -43H36M-11 -55H38" stroke-width="4"/>
      <rect x="-15" y="-29" width="58" height="51" rx="15" fill="#2d527e"/>
      <path d="M-14 -15H13M-14 1H13M30 -17L14 -4" stroke-width="4"/>
    </g>
    <g transform="translate(340 321) rotate(18)"><path d="M-16 31Q-36 16-23 0L-9 -6V-24Q-6 -42 6 -34L14 -10H26Q42 -6 33 11L31 28Q28 38 13 40Z" fill="url(#shell)"/><path d="M13 5H32M15 20H31" stroke-width="4"/></g>
    <path d="M39 249L26 230 50 239 37 205M340 259L360 236 366 253 403 222" fill="none" stroke="#77fffc" stroke-width="5"/>
  </g></g>
  <use href="#flash" x="83" y="201"/><use href="#flash" x="342" y="172"/><use href="#flash" x="377" y="302"/>
  <rect y="409" width="432" height="111" fill="url(#night)"/>
</svg>`;
