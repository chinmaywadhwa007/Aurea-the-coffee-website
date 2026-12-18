import type { CupLayer, GarnishType } from '../types/coffee';

export type TonicFamily =
  | 'Citrus & Bright'
  | 'Botanical & Herbal'
  | 'Berry & Fruit'
  | 'Floral & Tea'
  | 'Spiced & Bitter'
  | 'Zero-Proof Aperitivo';

export interface EspressoTonicCombo {
  id: string;
  name: string;
  family: TonicFamily;
  styleTag: string;
  bean: string;
  roast: string;
  volume: number;
  formula: string;
  recipe: Array<[string, string]>;
  garnishLabel: string;
  notes: string[];
  bestTime: string;
  description: string;
  layers: CupLayer[];
  cupGarnish: GarnishType;
}

export const TONIC_FAMILIES: readonly TonicFamily[] = [
  'Citrus & Bright',
  'Botanical & Herbal',
  'Berry & Fruit',
  'Floral & Tea',
  'Spiced & Bitter',
  'Zero-Proof Aperitivo',
];

export const ESPRESSO_TONICS: EspressoTonicCombo[] = [
  // ---- CITRUS & BRIGHT (4) ----
  {
    id: 'nordic-blood-orange',
    name: 'Classic Nordic Blood-Orange',
    family: 'Citrus & Bright',
    styleTag: 'Sweden · Original',
    bean: 'Ethiopia Yirgacheffe (Washed)',
    roast: 'Light',
    volume: 225,
    formula: '150 ml Indian Tonic · 45 ml Espresso · Blood-Orange Wheel',
    recipe: [
      ['Chilled Indian Tonic', '150 ml'],
      ['Double Espresso (Light)', '45 ml'],
      ['Blood-Orange Syrup', '10 ml'],
      ['Clear Cube Ice', '120 g'],
    ],
    garnishLabel: 'Dried blood-orange wheel',
    notes: ['Citrus', 'Quinine', 'Bergamot'],
    bestTime: 'Golden hour aperitif',
    description:
      'The blueprint that popularized espresso tonic worldwide—crisp bittersweet quinine floating cleanly under bright floral espresso.',
    layers: [
      { color: '#F0DEC8', ratio: 0.56 },
      { color: '#6E3619', ratio: 0.28 },
      { color: '#C99652', ratio: 0.16 },
    ],
    cupGarnish: 'citrus',
  },
  {
    id: 'yuzu-sea-salt',
    name: 'Yuzu & Sea-Salt Fizz',
    family: 'Citrus & Bright',
    styleTag: 'Tokyo Café Style',
    bean: 'Kenya AA (Washed)',
    roast: 'Light',
    volume: 220,
    formula: '140 ml Dry Tonic · 15 ml Yuzu · 45 ml Espresso · Pinch Salt',
    recipe: [
      ['Dry Crisp Tonic', '140 ml'],
      ['Japanese Yuzu Juice/Syrup', '15 ml'],
      ['Bright Double Espresso', '45 ml'],
      ['Flaky Sea Salt', 'tiny pinch'],
    ],
    garnishLabel: 'Yuzu peel ribbon',
    notes: ['Tart Yuzu', 'Mineral', 'Sparkling'],
    bestTime: 'Warm afternoon lift',
    description:
      'Electrifying aromatic yuzu sharpens blackcurrant acidity while a microscopic pinch of salt rounds off tonic bitterness.',
    layers: [
      { color: '#F2ECD2', ratio: 0.58 },
      { color: '#78401C', ratio: 0.26 },
      { color: '#D6AE66', ratio: 0.16 },
    ],
    cupGarnish: 'citrus',
  },
  {
    id: 'meyer-lemon-bergamot',
    name: 'Meyer Lemon & Bergamot',
    family: 'Citrus & Bright',
    styleTag: 'Calabrian Twist',
    bean: 'Ethiopia Sidamo (Washed)',
    roast: 'Light',
    volume: 230,
    formula: '150 ml Mediterranean Tonic · 10 ml Bergamot · 45 ml Espresso',
    recipe: [
      ['Mediterranean Tonic', '150 ml'],
      ['Meyer Lemon Juice', '10 ml'],
      ['Bergamot Tea Reduction', '10 ml'],
      ['Double Espresso', '45 ml'],
    ],
    garnishLabel: 'Expressed lemon twist',
    notes: ['Earl Grey', 'Lemon Oil', 'Crisp'],
    bestTime: 'Midday reset',
    description:
      'Mediterranean tonic echoes natural bergamot perfume in Ethiopian Arabica, producing a sun-drenched, tea-like spritz.',
    layers: [
      { color: '#EDE9DA', ratio: 0.58 },
      { color: '#6A3818', ratio: 0.26 },
      { color: '#CCA15D', ratio: 0.16 },
    ],
    cupGarnish: 'citrus',
  },
  {
    id: 'ruby-grapefruit-paloma',
    name: 'Ruby Grapefruit Paloma Tonic',
    family: 'Citrus & Bright',
    styleTag: 'Citrus Highball',
    bean: 'Colombia Pink Bourbon',
    roast: 'Light-Medium',
    volume: 245,
    formula: '120 ml Grapefruit Tonic · 30 ml Pink Grapefruit · 45 ml Espresso',
    recipe: [
      ['Grapefruit Tonic', '120 ml'],
      ['Fresh Ruby Grapefruit Juice', '30 ml'],
      ['Lime Juice', '5 ml'],
      ['Double Espresso', '45 ml'],
    ],
    garnishLabel: 'Half grapefruit slice',
    notes: ['Pink Citrus', 'Bittersweet', 'Zesty'],
    bestTime: 'Weekend brunch',
    description:
      'Layered blush grapefruit beneath dark amber espresso creates a jewel-toned Paloma riff with crisp bitter depth.',
    layers: [
      { color: '#F0C7BE', ratio: 0.56 },
      { color: '#693218', ratio: 0.28 },
      { color: '#CFA05C', ratio: 0.16 },
    ],
    cupGarnish: 'citrus',
  },

  // ---- BOTANICAL & HERBAL (3) ----
  {
    id: 'rosemary-juniper',
    name: 'Rosemary & Juniper',
    family: 'Botanical & Herbal',
    styleTag: 'Nordic Apothecary',
    bean: 'Washed Kenya AA',
    roast: 'Light',
    volume: 230,
    formula: '150 ml Botanical Tonic · 45 ml Espresso · Rosemary & Juniper',
    recipe: [
      ['Botanical Tonic Water', '150 ml'],
      ['Double Espresso', '45 ml'],
      ['Crushed Juniper Syrup', '8 ml'],
      ['Rosemary Sprig', '1 lightly slapped'],
    ],
    garnishLabel: 'Charred rosemary sprig',
    notes: ['Pine Herb', 'Juniper', 'Crisp Berry'],
    bestTime: 'Evening garden hour',
    description:
      'Bracing gin-inspired botanicals without alcohol—piney rosemary aroma opens every berry note right over the crema rim.',
    layers: [
      { color: '#E3EAE0', ratio: 0.58 },
      { color: '#5E3016', ratio: 0.26 },
      { color: '#C49354', ratio: 0.16 },
    ],
    cupGarnish: 'ice',
  },
  {
    id: 'basil-cucumber-garden',
    name: 'Basil & Cucumber Garden',
    family: 'Botanical & Herbal',
    styleTag: 'Green Conservatory',
    bean: 'Excelsa / Light Arabica',
    roast: 'Light',
    volume: 235,
    formula: '140 ml Elderflower Tonic · 20 ml Cucumber Water · Basil · Espresso',
    recipe: [
      ['Elderflower Tonic', '140 ml'],
      ['Cold-Pressed Cucumber', '20 ml'],
      ['Sweet Basil Leaves', '2 slapped'],
      ['Double Espresso', '45 ml'],
    ],
    garnishLabel: 'Long cucumber ribbon',
    notes: ['Fresh Basil', 'Cucumber', 'Airy'],
    bestTime: 'Hot summer patio',
    description:
      'Shockingly refreshing—cooling cucumber and fragrant sweet basil turn bright coffee into a spa-like afternoon highball.',
    layers: [
      { color: '#DAE8D6', ratio: 0.58 },
      { color: '#6E3C1E', ratio: 0.26 },
      { color: '#C99C5D', ratio: 0.16 },
    ],
    cupGarnish: 'ice',
  },
  {
    id: 'thyme-honey',
    name: 'Lemon Thyme & Wild Honey',
    family: 'Botanical & Herbal',
    styleTag: 'Mediterranean',
    bean: 'Colombia Huila',
    roast: 'Medium',
    volume: 225,
    formula: '145 ml Dry Tonic · 12 ml Honey Syrup · Lemon Thyme · Espresso',
    recipe: [
      ['Dry Indian Tonic', '145 ml'],
      ['Wildflower Honey Syrup (1:1)', '12 ml'],
      ['Lemon Thyme Sprig', '1 fresh'],
      ['Double Espresso', '45 ml'],
    ],
    garnishLabel: 'Thyme sprig & lemon peel',
    notes: ['Herbal Honey', 'Toasted Almond', 'Floral'],
    bestTime: 'Late afternoon pause',
    description:
      'A whisper of golden wildflower honey bridges herbal lemon thyme and caramel-toned Colombian espresso gracefully.',
    layers: [
      { color: '#EDE1C2', ratio: 0.56 },
      { color: '#613117', ratio: 0.28 },
      { color: '#D3A658', ratio: 0.16 },
    ],
    cupGarnish: 'goldLeaf',
  },

  // ---- BERRY & FRUIT (3) ----
  {
    id: 'blackberry-mint-smash',
    name: 'Blackberry & Mint Smash',
    family: 'Berry & Fruit',
    styleTag: 'Berry Highball',
    bean: 'Kenya AA (Natural/Washed)',
    roast: 'Light',
    volume: 240,
    formula: '140 ml Dry Tonic · 20 ml Blackberry Purée · Mint · Espresso',
    recipe: [
      ['Dry Tonic Water', '140 ml'],
      ['Muddled Blackberries / Purée', '20 ml'],
      ['Fresh Mint Leaves', '4 lightly slapped'],
      ['Double Espresso', '45 ml'],
    ],
    garnishLabel: 'Blackberry & mint sprig',
    notes: ['Dark Berry', 'Cool Mint', 'Winey'],
    bestTime: 'Sunny weekend gathering',
    description:
      'Jammy blackberry base echoes the juicy blackcurrant sparkle of Kenyan coffee beneath a cool mint canopy.',
    layers: [
      { color: '#9D677B', ratio: 0.34 },
      { color: '#E8DCE2', ratio: 0.28 },
      { color: '#5D2C15', ratio: 0.24 },
      { color: '#C69553', ratio: 0.14 },
    ],
    cupGarnish: 'ice',
  },
  {
    id: 'white-peach-ginger',
    name: 'White Peach & Ginger',
    family: 'Berry & Fruit',
    styleTag: 'Stone-Fruit Fizz',
    bean: 'Ethiopia Natural',
    roast: 'Light',
    volume: 245,
    formula: '120 ml Ginger-Botanical Tonic · 25 ml Peach Nectar · Espresso',
    recipe: [
      ['Ginger-Botanical Tonic', '120 ml'],
      ['Chilled White Peach Nectar', '25 ml'],
      ['Double Espresso (Natural)', '45 ml'],
      ['Lime Zest', '1 gentle twist'],
    ],
    garnishLabel: 'Fresh white peach fan',
    notes: ['Juicy Peach', 'Warm Ginger', 'Velvet'],
    bestTime: 'Late summer afternoon',
    description:
      'Lush stone-fruit nectar melts into natural berry-forward espresso, finished with a dry tickle of spiced ginger.',
    layers: [
      { color: '#F3D2B6', ratio: 0.56 },
      { color: '#6E3517', ratio: 0.28 },
      { color: '#CFA059', ratio: 0.16 },
    ],
    cupGarnish: 'citrus',
  },
  {
    id: 'pomegranate-lime',
    name: 'Pomegranate & Lime',
    family: 'Berry & Fruit',
    styleTag: 'Ruby Tart',
    bean: 'Excelsa Single Origin',
    roast: 'Light-Medium',
    volume: 235,
    formula: '130 ml Crisp Tonic · 25 ml Pomegranate Juice · Lime · Espresso',
    recipe: [
      ['Crisp Tonic Water', '130 ml'],
      ['Unsweetened Pomegranate Juice', '25 ml'],
      ['Fresh Lime Juice', '5 ml'],
      ['Double Espresso', '45 ml'],
    ],
    garnishLabel: 'Thin lime wheel',
    notes: ['Tart Cherry', 'Pomegranate', 'Dry'],
    bestTime: 'Afternoon palate cleanser',
    description:
      'Jewel-crimson pomegranate brings tannic crispness that pairs astonishingly well with Excelsa’s signature tart cherry profile.',
    layers: [
      { color: '#BC5A5E', ratio: 0.36 },
      { color: '#EBD9DA', ratio: 0.24 },
      { color: '#632F16', ratio: 0.26 },
      { color: '#C69656', ratio: 0.14 },
    ],
    cupGarnish: 'citrus',
  },

  // ---- FLORAL & TEA (3) ----
  {
    id: 'elderflower-orange-blossom',
    name: 'Elderflower & Orange Blossom',
    family: 'Floral & Tea',
    styleTag: 'Perfumed Spritz',
    bean: 'Ethiopia Yirgacheffe',
    roast: 'Light',
    volume: 230,
    formula: '150 ml Elderflower Tonic · 2 drops Orange Blossom · Espresso',
    recipe: [
      ['Elderflower Tonic Water', '150 ml'],
      ['Orange Blossom Water', '2 – 3 drops'],
      ['Double Espresso (Floral)', '45 ml'],
      ['Clear Spear Ice', '1 large spear'],
    ],
    garnishLabel: 'Edible white blossom',
    notes: ['Jasmine', 'Elderflower', 'Honey'],
    bestTime: 'Spring morning terrace',
    description:
      'Ethereal, white-floral perfection—two tiny drops of orange blossom turn Yirgacheffe espresso tonic into pure perfume.',
    layers: [
      { color: '#F3EFE2', ratio: 0.6 },
      { color: '#7B421E', ratio: 0.24 },
      { color: '#D7B067', ratio: 0.16 },
    ],
    cupGarnish: 'goldLeaf',
  },
  {
    id: 'hibiscus-pink-pepper',
    name: 'Hibiscus & Pink Peppercorn',
    family: 'Floral & Tea',
    styleTag: 'Botanical Ruby',
    bean: 'Excelsa / Costa Rica Honey',
    roast: 'Light',
    volume: 240,
    formula: '125 ml Dry Tonic · 30 ml Chilled Hibiscus Tea · Pink Pepper',
    recipe: [
      ['Dry Tonic Water', '125 ml'],
      ['Chilled Hibiscus Infusion', '30 ml'],
      ['Double Espresso', '45 ml'],
      ['Cracked Pink Peppercorn', 'light pinch'],
    ],
    garnishLabel: 'Dried hibiscus petal',
    notes: ['Cranberry Tea', 'Floral', 'Warm Spice'],
    bestTime: 'Sunset aperitivo',
    description:
      'Vibrant ruby hibiscus lends tart cranberry elegance while pink peppercorns whisper gentle rose-toned warmth.',
    layers: [
      { color: '#C66775', ratio: 0.44 },
      { color: '#EDDADF', ratio: 0.18 },
      { color: '#612D15', ratio: 0.24 },
      { color: '#C99856', ratio: 0.14 },
    ],
    cupGarnish: 'ice',
  },
  {
    id: 'lavender-lemon-peel',
    name: 'Lavender & Lemon Peel',
    family: 'Floral & Tea',
    styleTag: 'Provençal Calm',
    bean: 'Guatemala Huehuetenango',
    roast: 'Light-Medium',
    volume: 230,
    formula: '145 ml Crisp Tonic · 8 ml Culinary Lavender Syrup · Espresso',
    recipe: [
      ['Crisp Tonic Water', '145 ml'],
      ['Culinary Lavender Syrup', '8 ml'],
      ['Double Espresso', '45 ml'],
      ['Lemon Peel Oil', 'expressed over glass'],
    ],
    garnishLabel: 'Lemon curl & lavender stem',
    notes: ['Soft Lavender', 'Lemon Zest', 'Sweet'],
    bestTime: 'Quiet weekend reading',
    description:
      'Kept whisper-light so it never tastes soapy—soft lavender honey cushions lemon oils and clean cocoa sweetness.',
    layers: [
      { color: '#DDD3E8', ratio: 0.56 },
      { color: '#683619', ratio: 0.28 },
      { color: '#CCA05C', ratio: 0.16 },
    ],
    cupGarnish: 'ice',
  },

  // ---- SPICED & BITTER (2) ----
  {
    id: 'cardamom-tonic-spritz',
    name: 'Cardamom & Tonic Spritz',
    family: 'Spiced & Bitter',
    styleTag: 'Levantine Modern',
    bean: 'Yemen Mocha Matari',
    roast: 'Medium',
    volume: 225,
    formula: '145 ml Dry Tonic · 12 ml Green Cardamom Syrup · Espresso',
    recipe: [
      ['Dry Tonic Water', '145 ml'],
      ['Green Cardamom Simple Syrup', '12 ml'],
      ['Double Espresso', '45 ml'],
      ['Crushed Cardamom Pod', '1 aromatic garnish'],
    ],
    garnishLabel: 'Green cardamom pod',
    notes: ['Cardamom', 'Eucalyptus', 'Cocoa'],
    bestTime: 'Post-dinner refresher',
    description:
      'Classic Middle Eastern cardamom hospitality reimagined cold and sparkling—lifted cleanly by botanical tonic fizz.',
    layers: [
      { color: '#EAE5D2', ratio: 0.56 },
      { color: '#562A14', ratio: 0.28 },
      { color: '#C99654', ratio: 0.16 },
    ],
    cupGarnish: 'cardamom',
  },
  {
    id: 'smoked-cinnamon-orange',
    name: 'Smoked Cinnamon & Orange',
    family: 'Spiced & Bitter',
    styleTag: 'Autumn Fizz',
    bean: 'Brazil Santos / Medium Blend',
    roast: 'Medium',
    volume: 230,
    formula: '145 ml Tonic · 10 ml Ceylon Cinnamon Syrup · Charred Orange',
    recipe: [
      ['Indian Tonic Water', '145 ml'],
      ['Ceylon Cinnamon Syrup', '10 ml'],
      ['Double Espresso', '45 ml'],
      ['Charred Orange Slice', '1 warm wheel'],
    ],
    garnishLabel: 'Cinnamon stick & orange',
    notes: ['Warm Spice', 'Caramel', 'Citrus Smoke'],
    bestTime: 'Cool autumn afternoon',
    description:
      'Proof that espresso tonic belongs past summer—toasted Ceylon cinnamon wraps nutty chocolate espresso in golden warmth.',
    layers: [
      { color: '#E8D4B7', ratio: 0.56 },
      { color: '#532712', ratio: 0.28 },
      { color: '#C9914A', ratio: 0.16 },
    ],
    cupGarnish: 'citrus',
  },

  // ---- ZERO-PROOF APERITIVO (3) ----
  {
    id: 'bitter-rosso-spritz',
    name: 'Bitter Rosso Espresso Spritz',
    family: 'Zero-Proof Aperitivo',
    styleTag: 'Milanese NA',
    bean: 'Colombia Huila',
    roast: 'Medium',
    volume: 245,
    formula: '110 ml Tonic · 35 ml NA Bitter Aperitivo · 45 ml Espresso',
    recipe: [
      ['Mediterranean Tonic', '110 ml'],
      ['Zero-Proof Italian Bitter', '35 ml'],
      ['Double Espresso', '45 ml'],
      ['Castelvetrano Olive', 'optional garnish'],
    ],
    garnishLabel: 'Green olive or orange peel',
    notes: ['Bitter Orange', 'Gentian', 'Dry'],
    bestTime: '6 PM aperitivo hour',
    description:
      'Inspired by the Italian Negroni—complex gentian root and bittersweet blood orange meet velvety chilled espresso.',
    layers: [
      { color: '#C65344', ratio: 0.34 },
      { color: '#EED6CE', ratio: 0.22 },
      { color: '#5A2713', ratio: 0.28 },
      { color: '#C69656', ratio: 0.16 },
    ],
    cupGarnish: 'citrus',
  },
  {
    id: 'amaro-espresso-tonic',
    name: 'Herbal Amaro Tonic (NA)',
    family: 'Zero-Proof Aperitivo',
    styleTag: 'Digestivo Twist',
    bean: 'Sumatra / Medium-Dark',
    roast: 'Medium-Dark',
    volume: 220,
    formula: '125 ml Dry Tonic · 30 ml NA Amaro · 40 ml Double Ristretto',
    recipe: [
      ['Dry Quinine Tonic', '125 ml'],
      ['Non-Alcoholic Herbal Amaro', '30 ml'],
      ['Double Ristretto', '40 ml'],
      ['Orange Zest', 'expressed on rim'],
    ],
    garnishLabel: 'Expressed orange coin',
    notes: ['Root Spice', 'Dark Caramel', 'Herb'],
    bestTime: 'After dinner',
    description:
      'Deep, contemplative, and layered with bitter roots and roasted figs—an unforgettable zero-proof dinner finale.',
    layers: [
      { color: '#8C4B2C', ratio: 0.36 },
      { color: '#E3D5C5', ratio: 0.22 },
      { color: '#3F1D0E', ratio: 0.28 },
      { color: '#C08A47', ratio: 0.14 },
    ],
    cupGarnish: 'goldLeaf',
  },
  {
    id: 'pineapple-pink-tonic',
    name: 'Pineapple & Pink Tonic',
    family: 'Zero-Proof Aperitivo',
    styleTag: 'Tropical Modern',
    bean: 'Liberica or Anaerobic Arabica',
    roast: 'Light-Medium',
    volume: 245,
    formula: '115 ml Dry Tonic · 35 ml Fresh Pineapple · 45 ml Espresso',
    recipe: [
      ['Dry Tonic Water', '115 ml'],
      ['Fresh Pressed Pineapple Juice', '35 ml'],
      ['Double Espresso (Funky/Fruit)', '45 ml'],
      ['Pinch of Sea Salt & Lime', 'to finish'],
    ],
    garnishLabel: 'Dehydrated pineapple crisp',
    notes: ['Tropical', 'Bright Acid', 'Silky'],
    bestTime: 'Evening terrace',
    description:
      'Surprisingly iconic in specialty bars: pineapple bromelain foams softly with espresso crema for a silky golden crown.',
    layers: [
      { color: '#F3DF9E', ratio: 0.54 },
      { color: '#6E3617', ratio: 0.3 },
      { color: '#DFB664', ratio: 0.16 },
    ],
    cupGarnish: 'citrus',
  },
];
