// Ilustrações dos produtos do catálogo (SVG 120×120)
export const ART: Record<string, string> = {
diesel:`<rect x="30" y="18" width="60" height="84" rx="6" fill="#2F6B3B"/><rect x="30" y="38" width="60" height="5" fill="#245530"/><rect x="30" y="78" width="60" height="5" fill="#245530"/><rect x="40" y="52" width="40" height="18" rx="2" fill="#F4D35E"/><text x="60" y="65" font-size="10" font-weight="800" text-anchor="middle" fill="#2F2F2F">DIESEL</text><ellipse cx="60" cy="18" rx="30" ry="6" fill="#3B8049"/>`,
oil:`<path d="M42 30h36l6 10v60H36V40z" fill="#E2B93B"/><rect x="50" y="20" width="20" height="12" rx="2" fill="#1F2937"/><rect x="42" y="56" width="36" height="26" rx="3" fill="#fff"/><text x="60" y="68" font-size="8" font-weight="800" text-anchor="middle" fill="#1F2937">15W-40</text><text x="60" y="78" font-size="7" text-anchor="middle" fill="#6B7280">20 L</text>`,
hose:`<circle cx="60" cy="60" r="38" fill="none" stroke="#1F2937" stroke-width="10"/><circle cx="60" cy="60" r="24" fill="none" stroke="#374151" stroke-width="10"/><circle cx="60" cy="60" r="10" fill="#E5E7EB"/><rect x="88" y="54" width="22" height="12" fill="#9CA3AF"/>`,
filter:`<rect x="38" y="26" width="44" height="72" rx="8" fill="#1D4ED8"/><rect x="38" y="26" width="44" height="12" rx="4" fill="#9CA3AF"/><rect x="44" y="50" width="32" height="24" rx="3" fill="#fff"/><text x="60" y="66" font-size="8" font-weight="800" text-anchor="middle" fill="#1D4ED8">FILTER</text>`,
grease:`<rect x="34" y="40" width="52" height="58" rx="6" fill="#B91C1C"/><ellipse cx="60" cy="40" rx="26" ry="8" fill="#DC2626"/><rect x="40" y="60" width="40" height="18" rx="2" fill="#fff"/><text x="60" y="72" font-size="8" font-weight="800" text-anchor="middle" fill="#B91C1C">GRAXA</text>`,
rice:`<path d="M34 34q26-14 52 0l6 64H28z" fill="#F3EBD9" stroke="#D6C7A1" stroke-width="2"/><rect x="40" y="56" width="40" height="22" rx="3" fill="#C2410C"/><text x="60" y="71" font-size="9" font-weight="800" text-anchor="middle" fill="#fff">5 kg</text>`,
beans:`<path d="M34 34q26-14 52 0l6 64H28z" fill="#7C2D12"/><rect x="40" y="56" width="40" height="22" rx="3" fill="#FDE68A"/><text x="60" y="71" font-size="9" font-weight="800" text-anchor="middle" fill="#7C2D12">1 kg</text>`,
gloves:`<path d="M44 98V52l-6-18q0-6 6-4l6 16V22q0-6 6-6t6 6v24V18q0-6 6-6t6 6v28l4-14q2-6 7-4t3 7l-7 33v30z" fill="#F59E0B" stroke="#B45309" stroke-width="2"/>`,
boots:`<path d="M40 20h26v50l26 10q8 4 8 12v8H40z" fill="#111827"/><rect x="40" y="94" width="60" height="8" fill="#F59E0B"/>`,
cable:`<circle cx="60" cy="60" r="36" fill="#9CA3AF"/><circle cx="60" cy="60" r="36" fill="none" stroke="#6B7280" stroke-width="3" stroke-dasharray="4 3"/><circle cx="60" cy="60" r="14" fill="#E5E7EB"/><circle cx="60" cy="60" r="26" fill="none" stroke="#6B7280" stroke-width="2" stroke-dasharray="3 3"/>`,
tarp:`<path d="M24 40l36-14 36 14v48l-36 14-36-14z" fill="#2563EB"/><path d="M24 40l36 14 36-14M60 54v48" stroke="#1E40AF" stroke-width="2" fill="none"/>`,
water:`<rect x="44" y="30" width="32" height="70" rx="10" fill="#93C5FD" opacity=".9"/><rect x="52" y="18" width="16" height="12" rx="2" fill="#1D4ED8"/><rect x="44" y="56" width="32" height="18" fill="#fff"/><text x="60" y="68" font-size="8" font-weight="800" text-anchor="middle" fill="#1D4ED8">5 L</text>`};

export function ProductArt({ art, size = 80 }: { art: string; size?: number }) {
  return <svg viewBox="0 0 120 120" width={size} height={size} dangerouslySetInnerHTML={{ __html: ART[art] ?? "" }} />;
}
