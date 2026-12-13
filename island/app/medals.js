import { leagues, leagueFor } from './nursery.js';
// Forged rims, new silhouettes, and an emblem for each lifetime division.
export function crest(i, size = 48) {
  const [name, shine, base, dark] = leagues[i],
    metal = i >= 4 ? '#ffe790' : shine;
  const badge = 'M50 12L81 24L77 60Q74 76 50 89Q26 76 23 60L19 24Z';
  const symbols = [
    'M44 66L28 46Q25 39 34 37Q35 26 44 30Q50 22 56 30Q65 26 66 37Q75 39 72 46L56 66Z M44 58L36 40M50 56V34M56 58L64 40',
    'M45 66V52Q29 52 30 35H36Q36 45 45 44V29H54V37Q62 37 63 30H69Q69 44 54 45V51Q62 53 63 46H69Q69 59 54 59V66Z',
    'M50 66Q19 44 50 25Q81 44 50 66ZM50 66V39L43 46M50 54L60 47',
    'M49 68L29 41L39 29H61L71 41Z M30 41H70M50 66L42 41L50 29L58 41L50 66',
    'M63 59A20 20 0 1 1 44 27Q35 53 63 59Z M60 25L63 35L72 39L63 42L60 51L57 42L47 39L57 35Z',
    'M50 69C24 64 33 45 38 39L41 49Q52 42 47 24Q62 28 60 49L66 42Q76 64 50 69Z M50 65L45 57L51 48L56 58Z',
    'M50 20L57 36L74 39L61 50L64 68L50 59L36 68L39 50L26 39L43 36Z M50 32L54 44L64 45L54 48L50 57L46 48L36 45L46 43Z',
  ];
  const wing =
    i < 2
      ? 'M32 48L8 42L12 55L19 56L19 64L36 68Z'
      : i < 4
        ? 'M32 41L5 24Q5 40 14 45H8Q12 57 20 58L16 64L35 72Z'
        : 'M34 35L3 15Q4 34 15 42L4 39Q8 54 20 57L11 58Q17 71 37 72Z';
  const plume = `<path d="${wing}" fill="${metal}"/><path d="M15 46L31 55L32 67L20 59L22 55Z" fill="${base}" stroke="none"/>`;
  return `<svg width="${size}" height="${size}" viewBox="0 0 100 95" aria-hidden="true" class="leagueIcon" stroke="#392645" stroke-width="3.4" stroke-linejoin="round" stroke-linecap="round"><title>${name} League</title>${plume}<g transform="translate(100 0) scale(-1 1)">${plume}</g>
 <path d="${badge}" fill="${metal}"/><path d="M50 20L74 29L70 59Q68 70 50 80Q31 69 30 59L26 29Z" fill="${base}" stroke="${dark}"/>
 <path d="M50 21L72 29L69 58Q66 70 50 78Z" fill="${dark}" opacity=".65" stroke="none"/>
 <path d="M24 28L50 17L71 25" stroke="#fff9d0" fill="none" stroke-width="3"/>
 <path d="${symbols[i]}" fill="#fffbed" stroke-width="2.8" stroke="${dark}"/>
 ${i >= 4 ? `<path d="M35 18L29 2L43 10L50 2L57 10L71 2L65 18Z" fill="${metal}"/>` : ''}
 ${i >= 2 ? `<path d="M50 69L58 78L50 89L42 78Z" fill="${shine}" stroke-width="2.7"/>` : ''}</svg>`;
}
export const badgeOf = (n, size) => crest(leagueFor(n), size);
