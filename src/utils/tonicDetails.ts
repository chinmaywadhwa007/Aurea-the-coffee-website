import type { EspressoTonicCombo, TonicFamily } from '../data/espressoTonics';

export interface TonicExtendedDetails {
  glassware: string;
  serveTemp: string;
  difficulty: 'Easy' | 'Barista Craft';
  steps: string[];
  tasting: Record<'Brightness' | 'Sweetness' | 'Bitterness' | 'Aroma', number>;
  foodPairings: string[];
  proTip: string;
  variation: string;
}

const FAMILY_TASTING: Record<TonicFamily, TonicExtendedDetails['tasting']> = {
  'Citrus & Bright': { Brightness: 92, Sweetness: 54, Bitterness: 56, Aroma: 88 },
  'Botanical & Herbal': { Brightness: 78, Sweetness: 40, Bitterness: 66, Aroma: 96 },
  'Berry & Fruit': { Brightness: 86, Sweetness: 74, Bitterness: 42, Aroma: 90 },
  'Floral & Tea': { Brightness: 82, Sweetness: 62, Bitterness: 46, Aroma: 98 },
  'Spiced & Bitter': { Brightness: 64, Sweetness: 52, Bitterness: 72, Aroma: 94 },
  'Zero-Proof Aperitivo': { Brightness: 70, Sweetness: 58, Bitterness: 84, Aroma: 92 },
};

const FAMILY_GLASSWARE: Record<TonicFamily, string> = {
  'Citrus & Bright': 'Tall fluted highball glass (300 ml)',
  'Botanical & Herbal': 'Chilled balloon or tall Collins glass (320 ml)',
  'Berry & Fruit': 'Crystal tumbler or stemmed highball (320 ml)',
  'Floral & Tea': 'Slim crystal flute or tall highball (280 ml)',
  'Spiced & Bitter': 'Heavy-base rocks or slender highball (280 ml)',
  'Zero-Proof Aperitivo': 'Chilled stemmed wine or aperitivo highball (320 ml)',
};

const CUSTOM_EXTRAS: Record<
  string,
  Partial<Pick<TonicExtendedDetails, 'foodPairings' | 'proTip' | 'variation' | 'tasting'>>
> = {
  'nordic-blood-orange': {
    foodPairings: ['Salted Marcona almonds', 'Lemon poppy-seed madeleine', 'Citrus olive-oil cake'],
    proTip: 'Pull the espresso straight into a cold metal pitcher to chill slightly before floating — it keeps the foam silky and layers razor sharp.',
    variation: 'Swap Indian tonic for crisp light tonic to lower sweetness and highlight Ethiopia’s bergamot aromatics.',
  },
  'yuzu-sea-salt': {
    foodPairings: ['Yuzu shortbread biscuits', 'Crispy tempura snacks', 'Fresh goat-cheese tartine'],
    proTip: 'Dust just 3–4 flakes of Maldon salt directly onto the ice edge so each sip tastes mineral and bright.',
    variation: 'Replace yuzu syrup with 10 ml fresh lime + 5 ml mandarin juice in a pinch.',
    tasting: { Brightness: 96, Sweetness: 44, Bitterness: 52, Aroma: 92 },
  },
  'meyer-lemon-bergamot': {
    foodPairings: ['Earl Grey scones', 'Pistachio financier', 'Feta & cucumber crostini'],
    proTip: 'Express the lemon peel oil about 5 cm above the surface so aromatic mist lands right on the crema.',
    variation: 'Steep one loose-leaf Earl Grey pinch in cold tonic for 20 minutes for deeper bergamot perfume.',
  },
  'ruby-grapefruit-paloma': {
    foodPairings: ['Salted dark-chocolate bark', 'Smoked ricotta toast', 'Candied grapefruit peel'],
    proTip: 'Strain fresh grapefruit juice finely to avoid pulp clouding the crisp translucent blush layer.',
    variation: 'Rim half the glass with flaky sea salt and fine grapefruit zest for an authentic Paloma edge.',
    tasting: { Brightness: 90, Sweetness: 58, Bitterness: 68, Aroma: 86 },
  },
  'rosemary-juniper': {
    foodPairings: ['Warm rosemary focaccia', 'Castelvetrano green olives', 'Aged Manchego cheese'],
    proTip: 'Briefly kiss the rosemary tips with a kitchen torch for 1 second to release warm pine aromatics.',
    variation: 'Add a dash of non-alcoholic London dry botanical spirit for a true espresso gin-and-tonic illusion.',
  },
  'basil-cucumber-garden': {
    foodPairings: ['Burrata & peach salad', 'Herbed cream-cheese tea sandwich', 'Light green olives'],
    proTip: 'Slap basil leaves gently between your palms rather than muddling — tearing turns the herbal aroma bitter.',
    variation: 'Freeze a paper-thin cucumber ribbon along the inside wall of the glass before adding ice.',
    tasting: { Brightness: 84, Sweetness: 46, Bitterness: 44, Aroma: 95 },
  },
  'thyme-honey': {
    foodPairings: ['Pear & gorgonzola tart', 'Honey almond biscotti', 'Toasted sourdough with whipped butter'],
    proTip: 'Warm honey with equal parts hot water first so it mixes smoothly into icy tonic without sinking into a lump.',
    variation: 'Try orange-blossom honey for a softer floral finish.',
  },
  'blackberry-mint-smash': {
    foodPairings: ['Dark berry galette', 'Vanilla bean panna cotta', 'Goat-cheese bruschetta'],
    proTip: 'Double-strain muddled blackberries through a fine sieve so seeds never dull the sparkling sip.',
    variation: 'Swap blackberries for blackcurrants or crushed fresh blueberries to echo Kenyan wine acidity.',
  },
  'white-peach-ginger': {
    foodPairings: ['Almond croissant', 'Roasted apricot tart', 'Soft brie with crackers'],
    proTip: 'Chill peach nectar near 2°C beforehand so its denser layer settles naturally at the base.',
    variation: 'Garnish with one wafer-thin sliver of candied ginger for lingering warmth.',
    tasting: { Brightness: 82, Sweetness: 78, Bitterness: 38, Aroma: 92 },
  },
  'pomegranate-lime': {
    foodPairings: ['Pistachio baklava', 'Dark chocolate truffles', 'Spiced roasted chickpeas'],
    proTip: 'Use 100% unsweetened tart pomegranate juice — commercial blends mask Excelsa’s vibrant fruit character.',
    variation: 'Drop 6–8 frozen pomegranate arils right into the glass as jewel-like ice accents.',
  },
  'elderflower-orange-blossom': {
    foodPairings: ['White-chocolate macaron', 'Lemon tartlet', 'Vanilla shortbread'],
    proTip: 'Measure orange blossom water strictly by drops — more than 4 drops can overwhelm delicate jasmine notes.',
    variation: 'Chill a long crystal ice spear for crystal-clear dilution over a slow terrace sip.',
  },
  'hibiscus-pink-pepper': {
    foodPairings: ['Raspberry chocolate tart', 'Rose-pistachio cookie', 'Whipped goat cheese & honey'],
    proTip: 'Brew hibiscus tea double-strength (4 min) and cool fully before pouring for that jewel-ruby bottom band.',
    variation: 'Add a splash of sparkling white grape juice for celebratory brunch effervescence.',
  },
  'lavender-lemon-peel': {
    foodPairings: ['Lemon drizzle cake', 'Butter sable cookies', 'Honey ricotta toast'],
    proTip: 'Keep culinary lavender syrup to 8 ml max so it floats subtly as floral perfume rather than soap.',
    variation: 'Use a honey-processed Central American coffee to double down on silky natural sweetness.',
  },
  'cardamom-tonic-spritz': {
    foodPairings: ['Date & walnut cake', 'Cardamom morning bun', 'Dark tahini halva'],
    proTip: 'Simmer lightly cracked green cardamom pods in 1:1 sugar water for 5 minutes and steep 20 minutes off heat.',
    variation: 'Drop 1 tiny crushed pod straight into the espresso portafilter basket before pulling for deeper oil aroma.',
    tasting: { Brightness: 66, Sweetness: 54, Bitterness: 68, Aroma: 98 },
  },
  'smoked-cinnamon-orange': {
    foodPairings: ['Spiced pecan tart', 'Pain au chocolat', 'Dark caramel biscuit'],
    proTip: 'Use true Ceylon cinnamon sticks — sweeter and softer than cassia — so spice never fights espresso crema.',
    variation: 'Lightly caramelize the orange slice face-down in a dry pan for 20 seconds before garnishing.',
  },
  'bitter-rosso-spritz': {
    foodPairings: ['Marinated olives & crisps', 'Prosciutto grissini', 'Orange dark chocolate'],
    proTip: 'Pour the zero-proof bitter aperitivo directly over ice before topping with tonic for an authentic crimson gradient.',
    variation: 'Float the espresso gently and leave unstirred so drinkers experience bright-to-bitter progression.',
    tasting: { Brightness: 72, Sweetness: 54, Bitterness: 88, Aroma: 92 },
  },
  'amaro-espresso-tonic': {
    foodPairings: ['85% single-origin dark chocolate', 'Toasted hazelnuts', 'Aged Parmigiano shards'],
    proTip: 'Pull a tighter double ristretto (40 ml) so thick dark caramel stands up to complex herbal roots.',
    variation: 'Express fresh rosemary alongside orange peel for a layered alpine digestivo nose.',
    tasting: { Brightness: 58, Sweetness: 48, Bitterness: 92, Aroma: 95 },
  },
  'pineapple-pink-tonic': {
    foodPairings: ['Toasted coconut macaroons', 'Passionfruit tart', 'Salted plantain chips'],
    proTip: 'Fresh pressed pineapple juice creates a luscious golden foam naturally when meeting hot espresso oils.',
    variation: 'Add a microscopic pinch of Aleppo chili or flaky salt for a bright tropical kick.',
    tasting: { Brightness: 86, Sweetness: 72, Bitterness: 46, Aroma: 94 },
  },
};

export function getTonicDetails(combo: EspressoTonicCombo): TonicExtendedDetails {
  const custom = CUSTOM_EXTRAS[combo.id] ?? {};
  const firstMixer = combo.recipe[1]?.[0] ?? 'syrup or botanical accent';

  return {
    glassware: FAMILY_GLASSWARE[combo.family],
    serveTemp: '4°C (ice cold)',
    difficulty: combo.recipe.length >= 4 ? 'Barista Craft' : 'Easy',
    steps: [
      `Pre-chill a ${FAMILY_GLASSWARE[combo.family].toLowerCase()} in the fridge or swirl with ice water for 30 seconds, then discard water.`,
      `Pack the glass completely to the brim with large, dense clear ice cubes so carbonation stays crisp and melting stays minimal.`,
      `Pour ${combo.recipe[0][1]} of ${combo.recipe[0][0].toLowerCase()} slowly down the inside wall, then fold in ${firstMixer.toLowerCase()} with one gentle lift of a bar spoon.`,
      `Rest a spoon bowl just above the ice and slowly pour the ${combo.roast.toLowerCase()}-roast double espresso (${combo.bean}) over the back of the spoon so golden layers float cleanly.`,
      `Finish with ${combo.garnishLabel.toLowerCase()}. Serve unstirred with a slender brass spoon so guests can admire the gradient before sipping.`,
    ],
    tasting: custom.tasting ?? FAMILY_TASTING[combo.family],
    foodPairings: custom.foodPairings ?? ['Salted almonds', 'Butter shortbread', 'Citrus loaf cake'],
    proTip:
      custom.proTip ??
      'Always pour espresso slowly onto the ice — dumping straight into warm tonic causes instant foaming.',
    variation:
      custom.variation ??
      'Try substituting a floral light-roast Ethiopian single origin to elevate bright sparkling notes.',
  };
}
