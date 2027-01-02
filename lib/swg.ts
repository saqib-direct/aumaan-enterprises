// Standard Wire Gauge (SWG) reference table: [Gauge, Thickness in MM]
export const SWG_TABLE: { gauge: number; mm: number }[] = [
  { gauge: 2, mm: 7.01 },
  { gauge: 3, mm: 6.401 },
  { gauge: 4, mm: 5.893 },
  { gauge: 5, mm: 5.385 },
  { gauge: 6, mm: 4.877 },
  { gauge: 7, mm: 4.47 },
  { gauge: 8, mm: 4.064 },
  { gauge: 9, mm: 3.658 },
  { gauge: 10, mm: 3.251 },
  { gauge: 11, mm: 2.946 },
  { gauge: 12, mm: 2.642 },
  { gauge: 13, mm: 2.337 },
  { gauge: 14, mm: 2.032 },
  { gauge: 15, mm: 1.829 },
  { gauge: 16, mm: 1.626 },
  { gauge: 17, mm: 1.422 },
  { gauge: 18, mm: 1.219 },
  { gauge: 19, mm: 1.016 },
  { gauge: 20, mm: 0.914 },
  { gauge: 21, mm: 0.813 },
  { gauge: 22, mm: 0.711 },
  { gauge: 23, mm: 0.61 },
  { gauge: 24, mm: 0.559 },
  { gauge: 25, mm: 0.508 },
  { gauge: 26, mm: 0.457 },
  { gauge: 27, mm: 0.417 },
  { gauge: 28, mm: 0.376 },
  { gauge: 29, mm: 0.345 },
  { gauge: 30, mm: 0.315 },
  { gauge: 31, mm: 0.295 },
  { gauge: 32, mm: 0.274 },
  { gauge: 33, mm: 0.254 },
  { gauge: 34, mm: 0.234 },
  { gauge: 35, mm: 0.213 },
  { gauge: 36, mm: 0.193 },
];

export function mmToSwgGauge(thicknessMm: number): { gauge: number | null; matchedMm: number | null } {
  const mm = Number(thicknessMm);
  if (!mm || mm <= 0) return { gauge: null, matchedMm: null };

  let best = SWG_TABLE[0];
  let minDiff = Math.abs(best.mm - mm);

  for (const row of SWG_TABLE) {
    const diff = Math.abs(row.mm - mm);
    if (diff < minDiff) {
      minDiff = diff;
      best = row;
    }
  }

  return { gauge: best.gauge, matchedMm: best.mm };
}