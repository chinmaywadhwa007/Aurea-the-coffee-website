import {
  LAB_BASES,
  LAB_BEANS,
  LAB_INFUSIONS,
  LAB_LIQUIDS,
  LAB_SERVES,
  LAYER_COLORS,
} from '../data/coffeeData';
import type {
  CoffeeDrink,
  CupLayer,
  CupShape,
  EvaluatedCombo,
  LabBaseId,
  LabInfusionId,
  LabLiquidId,
  LabState,
} from '../types/coffee';

export function evaluateLabCombo(lab: LabState): EvaluatedCombo {
  const base = LAB_BASES.find((b) => b.id === lab.base) ?? LAB_BASES[0];
  const bean = LAB_BEANS.find((b) => b.id === lab.bean) ?? LAB_BEANS[0];
  const liquid = LAB_LIQUIDS.find((l) => l.id === lab.liquid) ?? LAB_LIQUIDS[0];
  const infusion = LAB_INFUSIONS.find((f) => f.id === lab.infusion) ?? LAB_INFUSIONS[0];
  const serve = LAB_SERVES.find((s) => s.id === lab.serve) ?? LAB_SERVES[0];

  let score = 92;
  let warn = false;
  let verdict = `Balanced ${bean.notes} layered with ${infusion.note}.`;

  if (liquid.id === 'tonic' && serve.id === 'hot') {
    score = 54;
    warn = true;
    verdict = 'Tip: Hot tonic turns flat and bitter. Switch Serve Style to "Over Clear Ice" for sparkle.';
  } else if (liquid.id === 'gelato' && serve.id === 'whipped') {
    score = 68;
    warn = true;
    verdict = 'Two heavy creamy textures compete. Try "Over Clear Ice" or "Steaming Hot" espresso over gelato.';
  } else if (base.id === 'turkish' && liquid.id === 'tonic') {
    score = 58;
    warn = true;
    verdict = 'Unfiltered fine grounds foam violently with carbonation. Pair Turkish brew with cardamom or pure black.';
  } else if (liquid.id === 'hot-water' && serve.id === 'iced') {
    score = 66;
    warn = true;
    verdict = 'Use chilled spring water or switch to "Steaming Hot" for a balanced Long Black or Americano.';
  } else if (base.id === 'coldbrew' && serve.id === 'hot') {
    score = 81;
    verdict = 'Warming cold brew creates an ultra-smooth, low-acid mug—lovely with cinnamon or honey.';
  } else if (
    (liquid.id === 'condensed' && bean.id === 'robusta') ||
    (liquid.id === 'tonic' && bean.id === 'arabica' && serve.id === 'iced') ||
    (base.id === 'turkish' && infusion.id === 'cardamom') ||
    (liquid.id === 'gelato' && base.id === 'espresso')
  ) {
    score = 98;
    verdict = `Barista gold standard: ${bean.notes} sings in effortless harmony with ${liquid.label.toLowerCase()}.`;
  } else if (
    liquid.id === 'oat-milk' &&
    ['honey-cinnamon', 'cardamom', 'salted-caramel', 'vanilla'].includes(infusion.id)
  ) {
    score = 96;
    verdict = `Toasted oat sweetness amplifies ${infusion.note} for a velvety modern café pour.`;
  } else if (liquid.id === 'none' && infusion.id === 'pure') {
    score = 95;
    verdict = `Pure tasting ritual: celebrates ${bean.label} origin character—${bean.notes} with zero distraction.`;
  }

  const totalMl =
    base.ml + liquid.ml + (serve.id === 'iced' ? 40 : 0) + (serve.id === 'whipped' ? 35 : 0);
  const caffeine = Math.round(base.caffeine * bean.mult);
  const sweetness = Math.min(
    99,
    Math.max(8, Math.round(12 + bean.sweetnessDelta + liquid.sweetness + infusion.sweetness))
  );
  const strength = Math.min(
    99,
    Math.max(24, Math.round(base.strength + (bean.id === 'robusta' ? 10 : 0) - liquid.ml * 0.22))
  );

  let prefix = serve.id === 'iced' ? 'Iced ' : serve.id === 'whipped' ? 'Whipped ' : '';
  if (infusion.id === 'cardamom') prefix += 'Cardamom ';
  else if (infusion.id === 'vanilla') prefix += 'Vanilla ';
  else if (infusion.id === 'cacao') prefix += 'Cacao ';
  else if (infusion.id === 'honey-cinnamon') prefix += 'Honey Cinnamon ';
  else if (infusion.id === 'salted-caramel') prefix += 'Salted Caramel ';
  else if (infusion.id === 'orange-zest') prefix += 'Citrus ';
  else if (infusion.id === 'sea-salt-cream') prefix += 'Sea-Salt ';

  let core = `${bean.label} ${base.label.replace(' Concentrate', '').replace(' Pull', '')}`;
  if (liquid.id === 'gelato') core = `${bean.label} Affogato`;
  else if (liquid.id === 'tonic') core = `${bean.label} Espresso Tonic`;
  else if (liquid.id === 'condensed') core = `${bean.label} Bombón`;
  else if (liquid.id === 'oat-milk') core = `${bean.label} Oat Latte`;
  else if (liquid.id === 'whole-milk') core = `${bean.label} Velvet Cortado`;
  else if (liquid.id === 'almond-milk') core = `${bean.label} Almond Silk`;
  else if (liquid.id === 'hot-water') core = `${bean.label} Long Black`;

  const layers: CupLayer[] = [];
  if (liquid.color && (liquid.id === 'tonic' || liquid.id === 'condensed' || liquid.id === 'hot-water')) {
    layers.push({ color: liquid.color, ratio: 0.56 });
    layers.push({ color: base.color, ratio: 0.32 });
  } else {
    layers.push({ color: base.color, ratio: liquid.id === 'none' ? 0.84 : 0.38 });
    if (liquid.color) layers.push({ color: liquid.color, ratio: 0.46 });
  }
  layers.push({
    color: serve.id === 'whipped' ? LAYER_COLORS.foam : LAYER_COLORS.crema,
    ratio: serve.id === 'whipped' ? 0.2 : 0.14,
  });

  const garnish = serve.id === 'iced' ? 'ice' : infusion.garnish;
  const cupShape: CupShape = serve.id === 'iced' || liquid.ml >= 120 ? 'tallGlass' : 'gibraltar';

  return {
    base,
    bean,
    liquid,
    infusion,
    serve,
    score,
    warn,
    verdict,
    name: `${prefix}${core}`,
    totalMl,
    caffeine,
    sweetness,
    strength,
    layers,
    garnish,
    cupShape,
  };
}

export function mapDrinkToLabState(drink: CoffeeDrink): LabState {
  const baseMap: Record<string, LabBaseId> = {
    ristretto: 'ristretto',
    espresso: 'espresso',
    doppio: 'espresso',
    v60: 'pourover',
    chemex: 'pourover',
    turkish: 'turkish',
    'cold-brew': 'coldbrew',
    'espresso-tonic': 'espresso',
    affogato: 'espresso',
  };
  const liquidMap: Record<string, LabLiquidId> = {
    americano: 'hot-water',
    'long-black': 'hot-water',
    cortado: 'whole-milk',
    'flat-white': 'whole-milk',
    cappuccino: 'whole-milk',
    latte: 'whole-milk',
    macchiato: 'whole-milk',
    mocha: 'whole-milk',
    'shaken-espresso': 'oat-milk',
    'espresso-tonic': 'tonic',
    affogato: 'gelato',
  };
  const infusionMap: Record<string, LabInfusionId> = {
    mocha: 'cacao',
    turkish: 'cardamom',
    'espresso-tonic': 'orange-zest',
    affogato: 'salted-caramel',
  };

  return {
    base: baseMap[drink.id] ?? 'espresso',
    bean: drink.compatibleBeans[0] ?? 'arabica',
    liquid: liquidMap[drink.id] ?? 'none',
    infusion: infusionMap[drink.id] ?? 'pure',
    serve: drink.category === 'Cold & Iced' ? 'iced' : 'hot',
  };
}
