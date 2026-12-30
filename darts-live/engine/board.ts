// Géométrie de la cible tactile, centrée en (0, 0), rayon 100.
// Les anneaux sont volontairement disproportionnés pour être faciles à toucher.
import type { Dart } from './x01';

export const SECTORS = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

export const RADIUS = { doubleBull: 15, bull: 30, triple: 55, single: 77, double: 100 };

const STEP = 360 / SECTORS.length;

export function hitTest(x: number, y: number): Dart | null {
  const r = Math.hypot(x, y);
  if (r > RADIUS.double) return null;
  if (r <= RADIUS.doubleBull) return { sector: 25, mult: 2 };
  if (r <= RADIUS.bull) return { sector: 25, mult: 1 };

  const angle = (Math.atan2(x, -y) * 180) / Math.PI; // 0° en haut, sens horaire
  const sector = SECTORS[Math.floor((angle + 360 + STEP / 2) / STEP) % SECTORS.length];
  return { sector, mult: r <= RADIUS.triple ? 3 : r <= RADIUS.single ? 1 : 2 };
}

export function polar(r: number, degrees: number): [number, number] {
  const a = (degrees * Math.PI) / 180;
  return [r * Math.sin(a), -r * Math.cos(a)];
}

// Les 60 zones, prêtes à dessiner en SVG (web ou react-native-svg).
export function zones() {
  const rings: { mult: 1 | 2 | 3; inner: number; outer: number }[] = [
    { mult: 3, inner: RADIUS.bull, outer: RADIUS.triple },
    { mult: 1, inner: RADIUS.triple, outer: RADIUS.single },
    { mult: 2, inner: RADIUS.single, outer: RADIUS.double },
  ];
  return SECTORS.flatMap((sector, i) =>
    rings.map(({ mult, inner, outer }) => {
      const from = i * STEP - STEP / 2;
      const to = from + STEP;
      const path =
        `M${polar(inner, from)} L${polar(outer, from)} A${outer} ${outer} 0 0 1 ${polar(outer, to)} ` +
        `L${polar(inner, to)} A${inner} ${inner} 0 0 0 ${polar(inner, from)}Z`;
      return { sector, mult, path, center: polar((inner + outer) / 2, i * STEP), dark: i % 2 === 0 };
    }),
  );
}
