// Gezeichnete Plattencover, je 400 × 400. cover(id) liefert ein fertiges <svg>.
// Licht kommt immer von links oben, Schatten fallen nach rechts unten.
let coverNo = 0;
const COVERS = {
  'orbital-atlas': (u) => {
    const wedge = (r, f) => `<path d="M200 205V${205 - r}A${r} ${r} 0 0 1 ${200 + r} 205Z" fill="${f}"/>`;
    return `<rect width="400" height="400" fill="#f7e2bd"/>
    <g fill="none" stroke="#123c78" stroke-width="3"><ellipse cx="200" cy="205" rx="186" ry="62" transform="rotate(-24 200 205)"/><ellipse cx="200" cy="205" rx="250" ry="98" transform="rotate(-24 200 205)"/></g>
    <clipPath id="${u}"><circle cx="200" cy="205" r="128"/></clipPath>
    <circle cx="200" cy="205" r="128" fill="#2f78c4"/>
    <g clip-path="url(#${u})"><path d="M60 150c40-34 84-26 92 4s-34 34-28 62-30 40-64 26ZM150 262c34-14 70 2 84 24s-6 58-44 60-66-66-40-84Z" fill="#8fc7a0"/>
    <path d="M330 120C340 260 250 330 120 318L200 360 360 330Z" fill="#0d2f63" opacity=".45"/></g>
    ${wedge(128, '#8c2f2a')}${wedge(112, '#d9502f')}${wedge(84, '#f28a3c')}${wedge(52, '#ffc84f')}${wedge(26, '#fff0b8')}
    <path d="M200 77V205H328" fill="none" stroke="#f7e2bd" stroke-width="5"/>
    <circle cx="52" cy="292" r="17" fill="#d9502f"/><path d="M52 275a17 17 0 0 1 0 34a24 24 0 0 0 0-34Z" fill="#8c2f2a"/>
    <circle cx="352" cy="84" r="10" fill="#123c78"/>`;
  },
  relais: () => {
    const b = (x, y, f, flip) => `<g transform="translate(${x} ${y})"><path d="M34 0h112a34 34 0 0 1 34 34v22a34 34 0 0 1-34 34H${flip ? '146l22 30-58-30H34' : '70l-58 30 22-30'}A34 34 0 0 1 0 56V34A34 34 0 0 1 34 0Z" fill="${f}"/></g>`;
    return `<rect width="400" height="400" fill="#ffb1c9"/>
    <path d="M-20 96H238a62 62 0 0 1 0 124H156a56 56 0 0 0 0 112H420" fill="none" stroke="#4a2a92" stroke-width="40"/>
    <path d="M-20 96H238a62 62 0 0 1 0 124H156a56 56 0 0 0 0 112H420" fill="none" stroke="#7f5bdb" stroke-width="10"/>
    ${b(38, 44, '#2c1563')}${b(30, 36, '#fff4ea')}${b(198, 170, '#2c1563', 1)}${b(190, 162, '#ff5a3d', 1)}${b(84, 292, '#2c1563')}${b(76, 284, '#ffd25e')}
    <g fill="#2c1563"><circle cx="84" cy="81" r="9"/><circle cx="118" cy="81" r="9"/><circle cx="152" cy="81" r="9"/></g>
    <path d="M232 192h96M232 218h62" stroke="#fff4ea" stroke-width="12" stroke-linecap="round"/><path d="m140 330 20 20 40-42" fill="none" stroke="#2c1563" stroke-width="14" stroke-linecap="round" stroke-linejoin="round"/>`;
  },
  vault: () => {
    const ring = (n, r, s, f) => Array.from({ length: n }, (_, i) => `<circle cx="200" cy="${200 - r}" r="${s}" fill="${f}" transform="rotate(${(360 / n) * i} 200 200)"/>`).join('');
    const spoke = [0, 60, 120].map((a) => `<rect x="190" y="84" width="20" height="232" rx="10" fill="#7a4a10" transform="translate(5 6) rotate(${a} 200 200)"/>`).join('') + [0, 60, 120].map((a) => `<g transform="rotate(${a} 200 200)"><rect x="190" y="84" width="20" height="232" rx="10" fill="#ffe7a6"/><circle cx="200" cy="90" r="17" fill="#a02216"/><circle cx="200" cy="310" r="17" fill="#a02216"/></g>`).join('');
    return `<rect width="400" height="400" fill="#23180a"/><path d="M0 400 400 0V400Z" fill="#160e04"/>
    <circle cx="210" cy="212" r="168" fill="#0b0702"/><circle cx="200" cy="200" r="168" fill="#c98f1d"/><path d="M81 319A168 168 0 0 1 319 81Z" fill="#efbf4b"/>
    ${ring(16, 150, 8, '#5b3809')}<circle cx="200" cy="200" r="130" fill="#5b3809"/><circle cx="200" cy="200" r="122" fill="#dba52f"/>
    ${Array.from({ length: 40 }, (_, i) => `<path d="M200 84v${i % 5 ? 10 : 20}" stroke="#5b3809" stroke-width="4" transform="rotate(${i * 9} 200 200)"/>`).join('')}
    ${spoke}<circle cx="204" cy="206" r="42" fill="#7a4a10"/><circle cx="200" cy="200" r="42" fill="#ffe7a6"/><circle cx="200" cy="200" r="18" fill="#23180a"/>`;
  },
  nexus: () => {
    const on = ['1...1', '11..1', '1.1.1', '1..11', '1...1'], c = ['#ff6b4a', '#ffffff', '#3a4bd0'];
    let s = '<rect width="400" height="400" fill="#ffd640"/>', k = 0;
    for (let y = 0; y < 5; y++) for (let x = 0; x < 5; x++) {
      const px = 34 + x * 68, py = 34 + y * 68, hit = on[y][x] === '1';
      s += hit ? `<rect x="${px + 7}" y="${py + 7}" width="60" height="60" rx="14" fill="#1a2374"/><rect x="${px}" y="${py}" width="60" height="60" rx="14" fill="${c[(x + y) % 3 === 2 ? 0 : 2]}"/>` : `<rect x="${px + 4}" y="${py + 4}" width="52" height="52" rx="12" fill="${(x + y) % 2 ? '#f3c21f' : '#ffe58a'}"/>`;
      if (hit) s += k++ % 2 ? `<circle cx="${px + 30}" cy="${py + 30}" r="11" fill="#fff"/>` : `<path d="M${px + 16} ${py + 24}h28M${px + 16} ${py + 37}h17" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`;
    }
    return s;
  },
  mundo: (u) => {
    const ball = (x, y, r, f, d, m, i) => `<clipPath id="${u}${i}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><ellipse cx="${x + 8}" cy="352" rx="${r * 0.9}" ry="12" fill="#7a63c9"/><circle cx="${x}" cy="${y}" r="${r}" fill="${d}"/><circle cx="${x - r * 0.14}" cy="${y - r * 0.14}" r="${r * 0.98}" fill="${f}" clip-path="url(#${u}${i})"/><ellipse cx="${x - r * 0.45}" cy="${y - r * 0.55}" rx="${r * 0.2}" ry="${r * 0.12}" fill="#fff" opacity=".7" transform="rotate(-38 ${x - r * 0.45} ${y - r * 0.55})"/>
      <g fill="#1c1636"><ellipse cx="${x - r * 0.3}" cy="${y - r * 0.08}" rx="${r * 0.09}" ry="${r * 0.14}"/><ellipse cx="${x + r * 0.3}" cy="${y - r * 0.08}" rx="${r * 0.09}" ry="${r * 0.14}"/><ellipse cx="${x}" cy="${y + r * 0.32}" rx="${r * m}" ry="${r * m * 1.1}"/></g>`;
    return `<rect width="400" height="400" fill="#b7a4f7"/><path d="M0 300Q200 262 400 300V400H0Z" fill="#9a84ea"/>
    ${ball(92, 196, 56, '#ff9d7a', '#db6a4c', 0.14, 1)}${ball(312, 190, 62, '#7fd6e8', '#3f9fbe', 0.2, 2)}${ball(66, 298, 52, '#ffd95e', '#dba527', 0.1, 3)}${ball(340, 304, 46, '#ff9cc7', '#d9659b', 0.17, 4)}${ball(200, 252, 98, '#cdf25a', '#94bd24', 0.24, 5)}`;
  },
  'totes-signal': (u) => {
    const skull = '<path d="M200 62c78 0 124 52 124 122 0 42-18 66-40 80v38H116v-38c-22-14-40-38-40-80C76 114 122 62 200 62Z" fill="#fff1e6"/><path d="M324 184c0 42-18 66-40 80v38h-46c44-60 60-150 10-232 48 16 76 58 76 114Z" fill="#e2b9a6"/><path d="M104 190a42 42 0 1 1 84 0c0 26-20 40-42 40s-42-14-42-40ZM212 190a42 42 0 1 1 84 0c0 26-20 40-42 40s-42-14-42-40Z" fill="#160506"/><circle cx="150" cy="188" r="13" fill="#e8232a"/><circle cx="250" cy="188" r="13" fill="#e8232a"/><path d="m200 222 18 34h-36Z" fill="#160506"/><path d="M136 312h28v30h-28zM172 312h26v34h-26zM206 312h26v34h-26zM240 312h28v26h-28z" fill="#fff1e6"/>';
    const cut = [[0, 104, 0], [104, 34, -30], [138, 70, 8], [208, 26, 38], [234, 70, 0], [304, 22, -22], [326, 74, 0]];
    return `<rect width="400" height="400" fill="#160506"/>${Array.from({ length: 20 }, (_, i) => `<rect y="${i * 20}" width="400" height="${i % 3 ? 3 : 8}" fill="#3a0b0d"/>`).join('')}
    ${cut.map(([y, h, dx], i) => `<clipPath id="${u}${i}"><rect y="${y}" width="400" height="${h}"/></clipPath><g clip-path="url(#${u}${i})">${dx ? `<rect x="${dx > 0 ? 250 : 0}" y="${y}" width="150" height="${h}" fill="#bd1419"/>` : ''}<g transform="translate(${dx})">${skull}</g></g>`).join('')}
    <g fill="#e8232a"><rect x="330" y="366" width="10" height="12"/><rect x="346" y="356" width="10" height="22"/><rect x="362" y="346" width="10" height="32" fill="#3a0b0d"/></g>`;
  },
  stiloase: () => `<rect width="400" height="400" fill="#f6ebd3"/>${Array.from({ length: 9 }, (_, i) => `<rect x="${i * 50 - 6}" width="12" height="400" fill="#ecd9b2"/>`).join('')}
    <path d="M0 70H400" stroke="#17635f" stroke-width="14"/><path d="M0 79H400" stroke="#0d423f" stroke-width="5"/>
    <path d="M200 124V104c0-10 18-14 18-30a18 18 0 0 0-36 0" fill="none" stroke="#2b2320" stroke-width="8" stroke-linecap="round"/><path d="M96 168 200 120l104 48" fill="none" stroke="#2b2320" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="m156 146-62 24-52 128 48 22 26-52v112h184V268l26 52 48-22-52-128-62-24-44 34Z" fill="#7d2415" transform="translate(9 9)"/>
    <path d="m156 146-62 24-52 128 48 22 26-52v112h168V268l26 52 48-22-52-128-62-24-44 34Z" fill="#cf4a2c"/>
    <path d="M200 180V380h84V268l26 52 48-22-52-128-62-24Z" fill="#b23a20"/><path d="m156 146 44 34 44-34 22 20-48 62-18-26-18 26-48-62Z" fill="#f4bf4a"/><path d="m200 202 18 26 48-62-22-20-44 34Z" fill="#d99b24"/>
    <path d="M200 206V380" stroke="#7d2415" stroke-width="5"/><g fill="#f6ebd3"><circle cx="188" cy="250" r="6"/><circle cx="188" cy="292" r="6"/><circle cx="188" cy="334" r="6"/></g>
    <path d="M136 300h34v40h-34z" fill="#b23a20"/><g transform="rotate(14 282 214)"><path d="M262 206h56v34h-56l-12-17Z" fill="#fffaf0"/><circle cx="263" cy="223" r="4" fill="#2b2320"/><path d="M276 217h32M276 228h20" stroke="#2b2320" stroke-width="4"/></g>`,
  'fruit-slash': () => {
    const half = (seeds) => `<path d="M-150 0A150 150 0 0 0 150 0Z" fill="#2f8f48"/><path d="M0 150A150 150 0 0 0 150 0H96C96 80 60 130 0 150Z" fill="#1d6a33"/><path d="M-132 0A132 132 0 0 0 132 0Z" fill="#e8f7c4"/><path d="M-118 0A118 118 0 0 0 118 0Z" fill="#ff4a60"/><path d="M0 118A118 118 0 0 0 118 0H70C70 62 44 102 0 118Z" fill="#e02f4b"/><g fill="#2a0c12">${seeds.map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="10" transform="rotate(${a} ${x} ${y})"/>`).join('')}</g>`;
    return `<rect width="400" height="400" fill="#15301d"/><circle cx="296" cy="104" r="78" fill="#fbe7a3"/><g fill="#eed27c"><circle cx="270" cy="82" r="14"/><circle cx="322" cy="126" r="20"/><circle cx="316" cy="66" r="8"/></g>
    <g transform="translate(176 236) rotate(-34)">${half([[-70, 26, 20], [-34, 58, 12], [6, 30, 0], [44, 62, -14], [78, 24, -22], [4, 88, 0]])}</g>
    <g transform="translate(150 190) rotate(146)">${half([[-74, 24, 20], [-30, 48, 10], [14, 28, 0], [52, 56, -14], [0, 88, 0]])}</g>
    <path d="M-10 352 412 50 404 68Z" fill="#fff"/><g fill="#ff4a60"><circle cx="330" cy="222" r="12"/><circle cx="362" cy="258" r="7"/><circle cx="304" cy="262" r="6"/><circle cx="60" cy="86" r="10"/><circle cx="96" cy="50" r="6"/></g>`;
  },
  skirmio: () => `<rect width="400" height="400" fill="#35e0a4"/><g fill="#5bf0ba"><path d="M0 0h200v200H0zM200 200h200v200H200z"/></g>
    <path d="M-30 330C70 420 130 330 120 250S170 110 240 170s-30 170 70 170 90-150 20-220" fill="none" stroke="#052c40" stroke-width="66" stroke-linecap="round" transform="translate(9 10)" opacity=".5"/>
    <path d="M-30 330C70 420 130 330 120 250S170 110 240 170s-30 170 70 170 90-150 20-220" fill="none" stroke="#07405c" stroke-width="66" stroke-linecap="round"/>
    <path d="M-30 330C70 420 130 330 120 250S170 110 240 170s-30 170 70 170 90-150 20-220" fill="none" stroke="#ffd34d" stroke-width="66" stroke-dasharray="16 42"/>
    <path d="M-30 330C70 420 130 330 120 250S170 110 240 170s-30 170 70 170 90-150 20-220" fill="none" stroke="#07405c" stroke-width="22"/>
    <circle cx="322" cy="106" r="48" fill="#07405c"/><circle cx="300" cy="90" r="16" fill="#fff"/><circle cx="342" cy="84" r="16" fill="#fff"/><circle cx="298" cy="84" r="8" fill="#07405c"/><circle cx="340" cy="78" r="8" fill="#07405c"/><path d="M306 60 296 34M306 60l14-24" stroke="#ff5a4d" stroke-width="7" stroke-linecap="round"/>
    <g fill="#ff5a4d"><circle cx="64" cy="70" r="22"/><circle cx="142" cy="46" r="12"/><circle cx="212" cy="66" r="16"/><circle cx="40" cy="194" r="12"/></g><g fill="#fff" opacity=".75"><circle cx="57" cy="62" r="6"/><circle cx="207" cy="60" r="4"/></g>`,
  maptoweb: () => `<rect width="400" height="400" fill="#fff0de"/><path d="M0 250 400 170V400H0Z" fill="#ffd3a8"/><path d="M0 330 400 236M120 400 70 236M280 400l-24-202" stroke="#fff0de" stroke-width="16"/>
    <ellipse cx="226" cy="352" rx="70" ry="15" fill="#c9713a"/><path d="M200 354C120 254 78 212 78 150a122 122 0 0 1 244 0c0 62-42 104-122 204Z" fill="#e4512a"/><path d="M200 354c80-100 122-142 122-204A122 122 0 0 0 232 32c62 90 36 220-32 322Z" fill="#b93717"/>
    <rect x="124" y="92" width="164" height="124" rx="12" fill="#7a200b"/><rect x="116" y="84" width="164" height="124" rx="12" fill="#fffaf3"/><path d="M116 96a12 12 0 0 1 12-12h140a12 12 0 0 1 12 12v14H116Z" fill="#260c02"/><g fill="#ffc08f"><circle cx="130" cy="97" r="4.5"/><circle cx="144" cy="97" r="4.5"/><circle cx="158" cy="97" r="4.5"/></g>
    <rect x="128" y="122" width="82" height="34" rx="5" fill="#f58238"/><path d="M222 126h46M222 140h34" stroke="#260c02" stroke-width="7" stroke-linecap="round"/><rect x="222" y="149" width="32" height="12" rx="6" fill="#e4512a"/><g fill="#ffd3a8"><rect x="128" y="168" width="42" height="28" rx="5"/><rect x="177" y="168" width="42" height="28" rx="5"/><rect x="226" y="168" width="42" height="28" rx="5"/></g>`,
  rufo: () => `<rect width="400" height="400" fill="#0c4a3c"/><g fill="none" stroke="#1c7a62" stroke-width="16" stroke-linecap="round"><path d="M92 176a118 118 0 0 1 216 0"/><path d="M52 150a164 164 0 0 1 296 0"/><path d="M12 124a210 210 0 0 1 376 0"/></g>
    <path d="M0 316H400V400H0Z" fill="#f4baa4"/><path d="M0 316H400v14H0Z" fill="#fce1d5"/><path d="M104 322H330l44 78H150Z" fill="#cf8a72"/>
    <rect x="186" y="150" width="28" height="42" fill="#9a5b16"/><rect x="172" y="132" width="56" height="26" rx="13" fill="#ffd36b"/><path d="M200 132h15a13 13 0 0 1 0 26h-15Z" fill="#dc9a2c"/>
    <path d="M82 292a118 118 0 0 1 236 0Z" fill="#f0b03e"/><path d="M200 174a118 118 0 0 1 118 118h-62c0-52-18-96-56-118Z" fill="#c98322"/><path d="M112 262c8-30 30-52 58-60" fill="none" stroke="#fff2c9" stroke-width="13" stroke-linecap="round"/><rect x="66" y="290" width="268" height="32" rx="10" fill="#24160a"/><rect x="66" y="290" width="268" height="11" rx="5.5" fill="#5a3a1a"/>`,
};
const cover = (id) => `<svg viewBox="0 0 400 400" aria-hidden="true" focusable="false">${COVERS[id]('c' + ++coverNo + '-')}</svg>`;
