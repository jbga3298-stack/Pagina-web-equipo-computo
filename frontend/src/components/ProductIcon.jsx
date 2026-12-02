const S = { fill: "none", stroke: "#38bdf8", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" };
const V = { fill: "none", stroke: "#818cf8", strokeWidth: 3, strokeLinecap: "round", strokeLinejoin: "round" };

const ICONS = {
  laptop: (<svg viewBox="0 0 100 70"><rect x="16" y="6" width="68" height="44" rx="4" {...S} /><path d="M4 58h92l-8 6H12z" {...V} /></svg>),
  tower: (<svg viewBox="0 0 100 100"><rect x="28" y="6" width="44" height="88" rx="6" {...S} /><circle cx="50" cy="36" r="12" {...V} /><path d="M38 72h24" {...V} /></svg>),
  chip: (<svg viewBox="0 0 100 100"><rect x="26" y="26" width="48" height="48" rx="5" {...S} /><rect x="40" y="40" width="20" height="20" {...V} /><path d="M38 12v14M50 12v14M62 12v14M38 74v14M50 74v14M62 74v14M12 38h14M12 50h14M12 62h14M74 38h14M74 50h14M74 62h14" {...S} /></svg>),
  keyboard: (<svg viewBox="0 0 100 70"><rect x="4" y="14" width="92" height="42" rx="6" {...S} /><path d="M16 28h4M28 28h4M40 28h4M52 28h4M64 28h4M76 28h4M24 42h52" {...V} /></svg>),
  mouse: (<svg viewBox="0 0 70 100"><rect x="14" y="8" width="42" height="84" rx="21" {...S} /><path d="M35 8v30M14 38h42" {...V} /></svg>),
  headset: (<svg viewBox="0 0 100 100"><path d="M16 60V50a34 34 0 0 1 68 0v10" {...V} /><rect x="10" y="56" width="20" height="32" rx="8" {...S} /><rect x="70" y="56" width="20" height="32" rx="8" {...S} /></svg>),
  monitor: (<svg viewBox="0 0 100 80"><rect x="6" y="6" width="88" height="50" rx="5" {...S} /><path d="M50 56v14M32 72h36" {...V} /></svg>),
  bag: (<svg viewBox="0 0 100 100"><rect x="20" y="26" width="60" height="66" rx="14" {...S} /><path d="M36 26v-8a14 14 0 0 1 28 0v8M30 56h40" {...V} /></svg>),
  router: (<svg viewBox="0 0 100 80"><rect x="8" y="38" width="84" height="26" rx="6" {...S} /><path d="M24 38 14 14M76 38l10-24M50 38V10" {...V} /></svg>),
  printer: (<svg viewBox="0 0 100 90"><rect x="8" y="30" width="84" height="38" rx="6" {...S} /><path d="M26 30V10h48v20M26 54h48v26H26z" {...V} /></svg>),
  disk: (<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="40" {...S} /><circle cx="50" cy="50" r="12" {...V} /></svg>),
  cam: (<svg viewBox="0 0 100 80"><rect x="8" y="14" width="64" height="38" rx="6" {...S} /><circle cx="40" cy="33" r="10" {...V} /><path d="M72 28l20-8v28l-20-8" {...S} /></svg>),
  usb: (<svg viewBox="0 0 100 100"><rect x="34" y="8" width="32" height="26" rx="3" {...V} /><rect x="26" y="34" width="48" height="58" rx="8" {...S} /></svg>),
  chair: (<svg viewBox="0 0 100 100"><rect x="28" y="6" width="44" height="46" rx="12" {...S} /><path d="M50 52v26M24 90h52M30 64h40" {...V} /></svg>),
};

export default function ProductIcon({ name }) {
  return ICONS[name] || ICONS.chip;
}
