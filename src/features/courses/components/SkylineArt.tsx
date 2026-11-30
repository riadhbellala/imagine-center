import type { SkylineKey } from '@/lib/types';

/**
 * Minimal one-stroke skylines (hand-drawn for this project), 400×140 viewBox, drawn in
 * currentColor. Each city shows icons other than the card's landmark so they never double up.
 */
const PATHS: Record<SkylineKey, string> = {
  // London: rooftops · St Paul's dome · the Shard · the London Eye · the Gherkin
  london:
    'M0 128 H30 V112 H44 V120 H58 V100 H64 V92 C64 74 92 74 92 92 V100 H98 V120 H112 V128 H128 L150 36 L172 128 H190 V116 H204 V128 H222 M300 128 V118 C300 92 316 74 330 74 C344 74 360 92 360 118 V128 H400 M236 128 L246 128 M330 128 L330 92 M226 128 C226 120 228 104 238 104 C248 104 250 120 250 128',
  // Paris: Haussmann roofs · Sacré-Cœur domes · Arc de Triomphe · Tour Montparnasse
  paris:
    'M0 128 H20 V110 L28 104 H52 L60 110 V128 H76 V104 C76 92 82 86 88 84 C94 86 100 92 100 104 V96 C100 84 108 78 114 76 C120 78 128 84 128 96 V104 C128 92 134 86 140 84 C146 86 152 92 152 104 V128 H176 V98 H232 V128 H212 V114 C212 106 196 106 196 114 V128 H250 V60 H282 V128 H304 V112 L312 106 H340 L348 112 V128 H400',
  // Berlin: Fernsehturm · Reichstag dome · rooftops · Oberbaum towers
  berlin:
    'M0 128 H24 V112 H48 V120 H70 V128 H92 L96 70 H100 V52 C88 52 88 30 104 30 C120 30 120 52 108 52 V70 H112 L116 128 M104 30 V6 M116 128 H140 V104 H226 V128 M160 104 C160 80 206 80 206 104 M246 128 V114 H262 V128 H280 V96 L286 88 L292 96 V128 H316 V96 L322 88 L328 96 V128 H400',
  // Barcelona: Torre Glòries · Montjuïc hill · Casa Batlló roofline · rooftops
  barcelona:
    'M0 128 C40 128 60 96 100 96 C140 96 156 128 180 128 H196 V64 C196 32 236 32 236 64 V128 H256 V110 C262 100 270 112 276 104 C282 96 290 108 296 100 V128 H318 V114 H342 V122 H362 V108 H380 V128 H400',
  // Istanbul: Blue Mosque domes and minarets · Bosphorus bridge
  istanbul:
    'M0 128 H18 V60 L21 50 L24 60 V128 H40 V110 C40 96 54 88 70 88 C86 88 100 96 100 110 V100 C100 76 120 64 140 64 C160 64 180 76 180 100 V110 C180 96 194 88 210 88 C226 88 240 96 240 110 V128 H256 V60 L259 50 L262 60 V128 H284 V84 M284 128 L284 84 C320 112 356 112 392 84 M392 128 V84 M284 104 H392',
};

interface SkylineArtProps {
  city: SkylineKey;
  className?: string;
}

export function SkylineArt({ city, className }: SkylineArtProps) {
  return (
    <svg
      viewBox="0 0 400 140"
      fill="none"
      aria-hidden="true"
      className={className}
      preserveAspectRatio="xMidYMax meet"
    >
      <path
        d={PATHS[city]}
        stroke="currentColor"
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
