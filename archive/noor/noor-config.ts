export const finishes = {
  brass: { en: 'Brushed brass', ar: 'نحاس مصقول', color: '#b67d3e', metalness: 0.92, roughness: 0.31, price: 360 },
  black: { en: 'Matte black', ar: 'أسود مطفأ', color: '#22201d', metalness: 0.25, roughness: 0.68, price: 320 },
  silver: { en: 'Satin silver', ar: 'فضي ساتاني', color: '#bfc3c5', metalness: 0.94, roughness: 0.28, price: 385 },
} as const;

export type Finish = keyof typeof finishes;
export type Configuration = {
  finish: Finish;
  power: boolean;
  brightness: number;
  temperature: number;
};

export const defaultConfiguration: Configuration = {
  finish: 'brass',
  power: true,
  brightness: 70,
  temperature: 2700,
};

export const views = {
  studio: { azimuth: 0.52, elevation: 0.16, distance: 5.85 },
  detail: { azimuth: 0.83, elevation: 0.26, distance: 4.15 },
} as const;

export type View = { azimuth: number; elevation: number; distance: number };
export type ViewControl = { target: View; dragging: boolean };

export function isConfiguration(value: unknown): value is Configuration {
  if (!value || typeof value !== 'object') return false;
  const { finish, power, brightness, temperature } = value as Partial<Configuration>;
  return Boolean(
    finish && Object.hasOwn(finishes, finish) &&
    typeof power === 'boolean' &&
    typeof brightness === 'number' && brightness >= 10 && brightness <= 100 &&
    typeof temperature === 'number' && temperature >= 2200 && temperature <= 5000,
  );
}
