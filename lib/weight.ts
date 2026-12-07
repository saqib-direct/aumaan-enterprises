const K = 0.0023928;

export function feetToKg(feet: number, w: number, t: number) {
  return +(feet * w * t * K).toFixed(2);
}

export function kgToFeet(kg: number, w: number, t: number) {
  return +(kg / (w * t * K)).toFixed(0);
}

export function remainingKg(total: number, sold: number) {
  return Math.max(0, +(total - sold).toFixed(2));
}
