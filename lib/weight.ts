// Carbon Steel Density factor:
// Weight (kg) per foot = Width(mm) * Thickness(mm) * 0.0023928
const K = 0.0023928;

export function feetToKg(feet: number, widthMm: number, thicknessMm: number) {
  if (!feet || !widthMm || !thicknessMm) return 0;
  return +(feet * widthMm * thicknessMm * K).toFixed(2);
}

export function kgToFeet(kg: number, widthMm: number, thicknessMm: number) {
  if (!kg || !widthMm || !thicknessMm) return 0;
  return +(kg / (widthMm * thicknessMm * K)).toFixed(2);
}

export function remainingKg(totalKg: number, soldKg: number) {
  return Math.max(0, +(totalKg - soldKg).toFixed(2));
}

// Width MM -> Width Inch (1 inch = 25.4 mm)
// Excel Formula: =IF(A2="","",A2/25.4)
export function mmToInch(mm: number): number {
  if (!mm || mm <= 0) return 0;
  return +(mm / 25.4).toFixed(3);
}