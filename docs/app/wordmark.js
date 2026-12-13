export function logo() {
  const path = 'M80 147 Q370 91 660 147';
  return `<svg class="title" viewBox="0 0 740 192" aria-label="Hatchvale" role="img">
 <defs><linearGradient id="sun" x1="0" y1=".16" x2=".03" y2=".9"><stop stop-color="#fff9a3"/><stop offset=".4" stop-color="#ffe768"/><stop offset="1" stop-color="#ffab28"/></linearGradient>
 <path id="arch" d="${path}"/>
 <g id="word"><text text-anchor="middle" style="font:136px Lilita;letter-spacing:-3px"><textPath href="#arch" startOffset="50%">Hatchvale</textPath></text></g>
 <g id="feather" stroke-linejoin="round"><path d="M121 118C71 115 48 64 8 69Q22 83 20 103L31 103L25 126Q53 121 60 149Q84 126 102 145Z" fill="#56d6be" stroke="#33304a" stroke-width="10"/><path d="M105 126Q63 91 22 78Q43 86 37 114Q64 111 65 137Q76 120 105 132" fill="#b2f8cd" stroke="#258388" stroke-width="5"/><path d="M34 82Q80 99 85 131" fill="none" stroke="#258388" stroke-width="4"/></g></defs>
 <use href="#feather"/><use href="#feather" transform="translate(740 0) scale(-1 1)"/>
 <g stroke-linejoin="round" stroke-linecap="round"><use href="#word" stroke="#31233d" stroke-width="23" y="10"/><use href="#word" stroke="#392944" stroke-width="22"/><use href="#word" y="6" stroke="#d86924" stroke-width="8"/><use href="#word" stroke="#fff6a5" stroke-width="6"/><use href="#word" y="4" fill="url(#sun)" stroke="#ffc242" stroke-width="2"/></g>
 <path d="M88 28Q89 49 109 50Q89 51 88 72Q85 53 67 50Q86 47 88 28M650 9Q655 37 678 39Q653 41 650 68Q648 42 624 39Q648 36 650 9" fill="#fff6ac" stroke="#593141" stroke-width="5" stroke-linejoin="round"/></svg>`;
}
