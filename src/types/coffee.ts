export type BeanId = 'arabica' | 'robusta' | 'liberica' | 'excelsa';

export type DrinkCategory =
  | 'Espresso'
  | 'Milk & Espresso'
  | 'Filter & Slow'
  | 'Cold & Iced';

export type FilterCategory = 'All' | DrinkCategory;

export type CupShape = 'demitasse' | 'porcelain' | 'gibraltar' | 'tallGlass' | 'carafe';

export type GarnishType = 'cocoa' | 'cardamom' | 'ice' | 'citrus' | 'goldLeaf' | null;

export interface CupLayer {
  label?: string;
  amount?: string;
  color: string;
  ratio: number;
}

export interface BeanSpecies {
  id: BeanId;
  name: string;
  latin: string;
  share: string;
  swatch: string;
  caffeineLabel: string;
  altitude: string;
  region: string;
  description: string;
  metrics: Record<'Sweetness' | 'Acidity' | 'Body' | 'Caffeine', number>;
  notes: string[];
  bestFor: string;
}

export interface OriginProfile {
  region: string;
  name: string;
  bean: string;
  notes: string;
  altitude: string;
  process: string;
}

export interface CoffeeDrink {
  id: string;
  name: string;
  origin: string;
  category: DrinkCategory;
  volume: number;
  cupShape: CupShape;
  bean: Capitalize<BeanId>;
  compatibleBeans: BeanId[];
  roast: string;
  intensity: 1 | 2 | 3 | 4 | 5;
  temp: string;
  grind: string;
  time: string;
  summary: string;
  tasting: Record<'Strength' | 'Sweetness' | 'Acidity' | 'Creaminess', number>;
  layers: CupLayer[];
  garnish: GarnishType;
  originPick: string;
  combinations: string[];
  bestTime: string;
}

export type LabBaseId = 'espresso' | 'ristretto' | 'coldbrew' | 'pourover' | 'turkish';
export type LabLiquidId =
  | 'none'
  | 'whole-milk'
  | 'oat-milk'
  | 'almond-milk'
  | 'soy-milk'
  | 'coconut-milk'
  | 'macadamia-milk'
  | 'condensed'
  | 'tonic'
  | 'hot-water'
  | 'gelato';
export type LabInfusionId =
  | 'pure'
  | 'vanilla'
  | 'cardamom'
  | 'cacao'
  | 'honey-cinnamon'
  | 'salted-caramel'
  | 'orange-zest'
  | 'sea-salt-cream';
export type LabServeId = 'hot' | 'iced' | 'whipped';

export interface LabState {
  base: LabBaseId;
  bean: BeanId;
  liquid: LabLiquidId;
  infusion: LabInfusionId;
  serve: LabServeId;
}

export interface LabBaseOption {
  id: LabBaseId;
  label: string;
  ml: number;
  strength: number;
  acidity: number;
  color: string;
  type: 'hot' | 'cold';
  caffeine: number;
}

export interface LabBeanOption {
  id: BeanId;
  label: string;
  mult: number;
  notes: string;
  acidityDelta: number;
  sweetnessDelta: number;
}

export interface LabLiquidOption {
  id: LabLiquidId;
  label: string;
  ml: number;
  color: string | null;
  sweetness: number;
  cream: number;
  tempPref: 'any' | 'hot' | 'cold';
}

export interface LabInfusionOption {
  id: LabInfusionId;
  label: string;
  sweetness: number;
  note: string;
  garnish: GarnishType;
}

export interface LabServeOption {
  id: LabServeId;
  label: string;
}

export interface SignatureCombo {
  id: string;
  region: string;
  name: string;
  formula: string;
  desc: string;
  labPreset: LabState;
}

export type MatrixTab = 'pastries' | 'desserts' | 'savory' | 'spices';

export interface PairingMatrixItem {
  food: string;
  coffee: string;
  why: string;
  tip: string;
}

export type RoastId = 'light' | 'medium' | 'medium-dark' | 'dark';

export interface RoastLevel {
  id: RoastId;
  name: string;
  swatch: string;
  temp: string;
  desc: string;
  acidity: string;
  body: string;
  bestFor: string;
}

export interface GrindSize {
  name: string;
  feel: string;
  methods: string;
  dotRadius: number;
  count: number;
}

export interface EvaluatedCombo {
  base: LabBaseOption;
  bean: LabBeanOption;
  liquid: LabLiquidOption;
  infusion: LabInfusionOption;
  serve: LabServeOption;
  score: number;
  warn: boolean;
  verdict: string;
  name: string;
  totalMl: number;
  caffeine: number;
  sweetness: number;
  strength: number;
  layers: CupLayer[];
  garnish: GarnishType;
  cupShape: CupShape;
}
