import { dict, type Lang } from "@/lib/i18n";

export const mapLabels = (lang: Lang) => {
  const t = dict[lang];
  return {
    map: t.map, satellite: t.satellite, details: t.details, location: t.location, fuel: t.fuel, production_rate: t.production_rate,
    eq_operating: t.eq_operating, eq_maintenance: t.eq_maintenance, eq_unavailable: t.eq_unavailable, eq_available: t.eq_available,
  };
};

// Ícones grandes dos indicadores, no estilo dos layouts de referência
export const KpiIcons = {
  cart: (
    <svg width="52" height="46" viewBox="0 0 52 46" fill="none">
      <path d="M9 12c3-6 10-8 17-6s11 1 15 4l2 3H7z" fill="#a1a1aa" />
      <path d="M4 13h44l-5 18H9z" fill="#e4e4e7" />
      <path d="M8 17h36M10 22h32M11 27h30" stroke="#71717a" strokeWidth="1.6" />
      <circle cx="15" cy="37" r="5" stroke="#e4e4e7" strokeWidth="3" />
      <circle cx="37" cy="37" r="5" stroke="#e4e4e7" strokeWidth="3" />
      <path d="M20 37h12" stroke="#e4e4e7" strokeWidth="3" />
    </svg>
  ),
  gear: (
    <svg width="46" height="46" viewBox="0 0 24 24" fill="#d4d4d8"><path d="M19.4 13a7.6 7.6 0 000-2l2.1-1.6-2-3.5-2.5 1a7.4 7.4 0 00-1.7-1L14.9 3h-4l-.4 2.7a7.4 7.4 0 00-1.7 1l-2.5-1-2 3.5L6.5 11a7.6 7.6 0 000 2l-2.1 1.6 2 3.5 2.5-1c.5.4 1.1.7 1.7 1l.4 2.7h4l.4-2.7c.6-.3 1.2-.6 1.7-1l2.5 1 2-3.5zM12.9 15.5a3.5 3.5 0 110-7 3.5 3.5 0 010 7z" /></svg>
  ),
  workers: (
    <svg width="50" height="46" viewBox="0 0 50 46" fill="#d4d4d8">
      <path d="M15 4a9 9 0 019 9H6a9 9 0 019-9z" /><rect x="4" y="12" width="22" height="3" rx="1.5" />
      <circle cx="15" cy="20" r="6" /><path d="M2 42c0-8 6-13 13-13s13 5 13 13z" />
      <path d="M35 8a8 8 0 018 8H27a8 8 0 018-8z" opacity=".75" /><rect x="26" y="15" width="18" height="2.6" rx="1.3" opacity=".75" />
      <circle cx="35" cy="22" r="5" opacity=".75" /><path d="M29 42c1-7 3-12 6-12 6 0 12 4 12 12z" opacity=".75" />
    </svg>
  ),
  coins: (
    <svg width="64" height="54" viewBox="0 0 64 54">
      {[0, 1, 2, 3].map((i) => <g key={i}><ellipse cx="22" cy={44 - i * 8} rx="18" ry="6" fill="#a1680a" /><ellipse cx="22" cy={41 - i * 8} rx="18" ry="6" fill="#f2b632" /></g>)}
      {[0, 1, 2].map((i) => <g key={i}><ellipse cx="44" cy={46 - i * 8} rx="16" ry="5.5" fill="#a1680a" /><ellipse cx="44" cy={43 - i * 8} rx="16" ry="5.5" fill="#f7c64b" /></g>)}
    </svg>
  ),
};
