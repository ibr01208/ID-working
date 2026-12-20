import type { IDDocumentType } from '@/types';

/**
 * Generates a clearly fictional sample identity document image (inline SVG)
 * for demonstrations. Contains no real person's data — every value is invented.
 */
export function sampleDocumentDataUrl(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="400" viewBox="0 0 640 400">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#1e5fbf"/>
      <stop offset="1" stop-color="#0f3a7d"/>
    </linearGradient>
  </defs>
  <rect width="640" height="400" rx="20" fill="url(#bg)"/>
  <text x="36" y="52" font-family="Arial, sans-serif" font-size="22" font-weight="bold" fill="#ffffff">REPUBLIC OF ZANAIA</text>
  <text x="36" y="76" font-family="Arial, sans-serif" font-size="13" fill="#bcd3f5">FICTITIOUS NATIONAL IDENTITY CARD — SAMPLE</text>
  <rect x="36" y="100" width="150" height="180" rx="12" fill="#dbe7fa"/>
  <circle cx="111" cy="160" r="38" fill="#9dbbe8"/>
  <path d="M 63 252 Q 111 196 159 252 L 159 280 L 63 280 Z" fill="#9dbbe8"/>
  <text x="210" y="130" font-family="Arial, sans-serif" font-size="12" fill="#bcd3f5">SURNAME</text>
  <text x="210" y="152" font-family="Arial, sans-serif" font-size="19" font-weight="bold" fill="#ffffff">DEMOGROVE</text>
  <text x="210" y="184" font-family="Arial, sans-serif" font-size="12" fill="#bcd3f5">GIVEN NAMES</text>
  <text x="210" y="206" font-family="Arial, sans-serif" font-size="19" font-weight="bold" fill="#ffffff">SANDY TESTLY</text>
  <text x="210" y="238" font-family="Arial, sans-serif" font-size="12" fill="#bcd3f5">DEMO NIN (FAKE)</text>
  <text x="210" y="260" font-family="Arial, sans-serif" font-size="18" font-weight="bold" letter-spacing="3" fill="#ffffff">00000000000</text>
  <text x="36" y="322" font-family="Arial, sans-serif" font-size="12" fill="#bcd3f5">DATE OF BIRTH</text>
  <text x="36" y="342" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#ffffff">01 JAN 1990</text>
  <text x="180" y="322" font-family="Arial, sans-serif" font-size="12" fill="#bcd3f5">EXPIRES</text>
  <text x="180" y="342" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#ffffff">01 JAN 2030</text>
  <text x="330" y="322" font-family="Arial, sans-serif" font-size="12" fill="#bcd3f5">SEX</text>
  <text x="330" y="342" font-family="Arial, sans-serif" font-size="15" font-weight="bold" fill="#ffffff">X</text>
  <g transform="rotate(-18 320 210)">
    <text x="320" y="210" text-anchor="middle" font-family="Arial, sans-serif" font-size="58" font-weight="bold" fill="#ffffff" opacity="0.16">SAMPLE</text>
  </g>
  <text x="36" y="378" font-family="Arial, sans-serif" font-size="11" fill="#8fb4e8">Not a real document. Issued by nobody. For demo use only.</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** Maps a demo record's document type to its sample image, if one exists. */
export function sampleImageForType(_type: IDDocumentType): string | null {
  return sampleDocumentDataUrl();
}
