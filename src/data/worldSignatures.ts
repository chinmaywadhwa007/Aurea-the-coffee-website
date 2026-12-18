import type { CupLayer, CupShape, GarnishType } from '../types/coffee';

export interface WorldSignature {
  id: string;
  region: 'Asia' | 'Europe';
  country: string;
  name: string;
  localName: string;
  serve: 'Hot' | 'Iced';
  volume: number;
  cupShape: CupShape;
  bean: string;
  roast: string;
  summary: string;
  formula: string;
  recipe: Array<[string, string]>;
  steps: string[];
  tasting: Record<'Richness' | 'Sweetness' | 'Intensity' | 'Smoothness', number>;
  garnishLabel: string;
  foodPairings: string[];
  proTip: string;
  layers: CupLayer[];
  cupGarnish: GarnishType;
}

export const WORLD_SIGNATURES: WorldSignature[] = [
  {
    id: 'ca-phe-trung',
    region: 'Asia',
    country: 'Hanoi, Vietnam',
    name: 'Vietnamese Egg Coffee',
    localName: 'Cà Phê Trứng',
    serve: 'Hot',
    volume: 150,
    cupShape: 'gibraltar',
    bean: 'Vietnam Da Lat Robusta',
    roast: 'Dark',
    summary:
      'Born in 1946 when milk was scarce: a cloud-thick golden custard of whipped egg yolk and condensed milk floating over intense dark phin coffee.',
    formula: '60 ml Strong Robusta · Whipped Yolk + Condensed Milk Custard',
    recipe: [
      ['Strong Phin / Espresso', '60 ml'],
      ['Pasteurized Egg Yolk', '1 large'],
      ['Sweetened Condensed Milk', '25 ml'],
      ['Vanilla Extract', '2 drops'],
    ],
    steps: [
      'Whip the egg yolk, condensed milk, and vanilla together for 3–4 minutes until pale ivory, airy, and ribbon-thick.',
      'Brew strong Robusta coffee directly into a small pre-warmed glass seated in a shallow bowl of hot water.',
      'Spoon the glossy egg custard gently atop the dark coffee so two dramatic layers remain distinct.',
      'Dust lightly with cocoa if desired and scoop the custard alongside sips of intense coffee below.',
    ],
    tasting: { Richness: 98, Sweetness: 92, Intensity: 78, Smoothness: 96 },
    garnishLabel: 'Whisper of dark cocoa',
    foodPairings: ['Crisp sesame cracker', 'Dark chocolate biscuit', 'Plain toasted brioche'],
    proTip: 'Always whip until ribbons hold their shape for 3 seconds — under-whipped yolk sinks into the coffee.',
    layers: [
      { color: '#26140B', ratio: 0.44 },
      { color: '#F3DF9E', ratio: 0.46 },
      { color: '#FAF0CA', ratio: 0.1 },
    ],
    cupGarnish: 'cocoa',
  },
  {
    id: 'ca-phe-muoi',
    region: 'Asia',
    country: 'Huế, Vietnam',
    name: 'Salted Cream Coffee',
    localName: 'Cà Phê Muối',
    serve: 'Iced',
    volume: 210,
    cupShape: 'tallGlass',
    bean: 'Vietnam Robusta',
    roast: 'Medium-Dark',
    summary:
      'Bold dark iced coffee cushioned with sweet condensed milk and crowned by velvety lightly salted whipped cream that erases harsh bitterness.',
    formula: '60 ml Robusta · 25 ml Condensed Milk · Salted Cream Foam',
    recipe: [
      ['Strong Robusta Coffee', '60 ml'],
      ['Sweetened Condensed Milk', '25 ml'],
      ['Cold Heavy Cream', '45 ml'],
      ['Fine Sea Salt', '1/8 tsp'],
    ],
    steps: [
      'Whip chilled heavy cream with a pinch of sea salt until softly thickened and pourable (like melted gelato).',
      'Pour sweetened condensed milk into a tall glass and pack tightly with clear ice.',
      'Add chilled Robusta coffee steadily so dark ribbons swirl against the ivory base.',
      'Float the salted velvet cream cap generously across the rim and serve unstirred.',
    ],
    tasting: { Richness: 90, Sweetness: 80, Intensity: 82, Smoothness: 94 },
    garnishLabel: 'Flaky salt crystal finish',
    foodPairings: ['Flaky butter croissant', 'Caramelized banana bread', 'Toasted baguette'],
    proTip: 'Stop whipping right before stiff peaks — salted cream should glide softly into every sip.',
    layers: [
      { color: '#EBD9B2', ratio: 0.2 },
      { color: '#3B1F11', ratio: 0.46 },
      { color: '#FBF8F1', ratio: 0.34 },
    ],
    cupGarnish: 'ice',
  },
  {
    id: 'freddo-espresso',
    region: 'Europe',
    country: 'Athens, Greece',
    name: 'Greek Freddo Espresso',
    localName: 'Φρέντο Εσπρέσο',
    serve: 'Iced',
    volume: 190,
    cupShape: 'tallGlass',
    bean: 'Arabica × 15% Robusta',
    roast: 'Medium-Dark',
    summary:
      'Greece’s iconic sunlit afternoon cup: double espresso spun fast over ice cubes until a gleaming, velvet cold crema crowns deep dark liquid.',
    formula: '60 ml Double Espresso · Raw Sugar · Hard-Spun Over Ice',
    recipe: [
      ['Double Espresso (Hot)', '60 ml'],
      ['Demerara Sugar (Optional)', '1 tsp'],
      ['Blending Ice Cubes', '2 small'],
      ['Serving Clear Ice', '100 g'],
    ],
    steps: [
      'Pull a crisp double espresso and dissolve sugar while piping hot if taking it lightly sweet (metrio).',
      'Add two ice cubes to a drink mixer or shaker and spin for 12–15 seconds until thick glossy foam forms.',
      'Fill a tall fluted glass to the brim with fresh large ice cubes.',
      'Strain the chilled espresso slowly over the ice so a thick 2 cm golden crema crown seals the top.',
    ],
    tasting: { Richness: 74, Sweetness: 36, Intensity: 88, Smoothness: 84 },
    garnishLabel: 'Chilled golden micro-crema',
    foodPairings: ['Spanakopita spinach pie', 'Honey walnut baklava', 'Sesame koulouri ring'],
    proTip: 'Serve immediately with a thin straw — authentic freddo crema stays velvety for 15+ minutes.',
    layers: [
      { color: '#2B170D', ratio: 0.66 },
      { color: '#B78447', ratio: 0.2 },
      { color: '#DFBC82', ratio: 0.14 },
    ],
    cupGarnish: 'ice',
  },
  {
    id: 'mazagran',
    region: 'Europe',
    country: 'Lisbon, Portugal',
    name: 'Portuguese Mazagran',
    localName: 'Café Mazagran',
    serve: 'Iced',
    volume: 210,
    cupShape: 'tallGlass',
    bean: 'Washed Arabica',
    roast: 'Light-Medium',
    summary:
      'Arguably the world’s original iced coffee: bright chilled espresso shaken with fresh lemon juice, raw cane sugar, and crisp ice.',
    formula: '60 ml Espresso · 25 ml Fresh Lemon · Cane Syrup · Ice',
    recipe: [
      ['Double Espresso (Chilled)', '60 ml'],
      ['Fresh Lemon Juice', '25 ml'],
      ['Raw Cane Syrup', '15 ml'],
      ['Mint Sprig', '1 fresh'],
    ],
    steps: [
      'Squeeze fresh lemon juice directly into a tall glass filled with ice and stir in cane syrup.',
      'Top with crisp chilled water (optional 40 ml for lighter spritz) and stir softly.',
      'Pour cooled bright espresso slowly over the ice to create a luminous amber-lemon gradient.',
      'Express a lemon coin over the rim and tuck a fresh sprig of mint beside the glass.',
    ],
    tasting: { Richness: 52, Sweetness: 58, Intensity: 72, Smoothness: 80 },
    garnishLabel: 'Fresh lemon wheel & mint',
    foodPairings: ['Pastel de nata custard tart', 'Salted almond crisps', 'Olive oil cake'],
    proTip: 'Choose a washed citrusy coffee rather than dark oily roasts — lemon turns bitter beans harsh.',
    layers: [
      { color: '#EDE1A6', ratio: 0.5 },
      { color: '#6E391B', ratio: 0.36 },
      { color: '#CFA25A', ratio: 0.14 },
    ],
    cupGarnish: 'citrus',
  },
  {
    id: 'einspanner',
    region: 'Europe',
    country: 'Vienna, Austria',
    name: 'Viennese Einspänner',
    localName: 'Einspänner',
    serve: 'Hot',
    volume: 180,
    cupShape: 'tallGlass',
    bean: 'Colombia or Guatemala',
    roast: 'Medium-Dark',
    summary:
      'Named for Vienna’s one-horse carriages: hot double espresso tucked beneath a lofty blanket of unsweetened cold whipped cream so you sip hot *through* cold.',
    formula: '60 ml Strong Espresso · Thick Cold Whipped Cream Crown',
    recipe: [
      ['Double Espresso / Strong Brew', '60 ml'],
      ['Hot Spring Water (Top-Up)', '40 ml'],
      ['Cold Heavy Whipped Cream', '65 ml'],
      ['Powdered Sugar', 'light dusting'],
    ],
    steps: [
      'Whip cold heavy cream softly with zero sugar until pillowy yet smooth enough to hold peaks.',
      'Pull a bold double espresso into a pre-warmed handled glass and extend briefly with hot water.',
      'Pile the chilled whipped cream high above the glass rim — acting as a natural thermal lid.',
      'Never stir! Sip the piping-hot bittersweet coffee directly through the cool velvet cream.',
    ],
    tasting: { Richness: 92, Sweetness: 52, Intensity: 78, Smoothness: 95 },
    garnishLabel: 'Optional whisper of cacao',
    foodPairings: ['Sachertorte', 'Warm apple strudel', 'Vanilla kipferl cookies'],
    proTip: 'Keep the cream completely unsweetened — contrast with a bite of pastry is the Viennese secret.',
    layers: [
      { color: '#331B0E', ratio: 0.54 },
      { color: '#FAF6EE', ratio: 0.46 },
    ],
    cupGarnish: 'cocoa',
  },
  {
    id: 'japanese-flash',
    region: 'Asia',
    country: 'Tokyo, Japan',
    name: 'Japanese Flash Iced Brew',
    localName: '急冷アイスコーヒー',
    serve: 'Iced',
    volume: 250,
    cupShape: 'carafe',
    bean: 'Ethiopia Yirgacheffe',
    roast: 'Light',
    summary:
      'Hot V60 brewed directly onto crystal ice locks in bright floral, peach, and bergamot volatiles that slow cold brew completely misses.',
    formula: '15 g Light Roast · 140 ml Hot Water over 100 g Clear Ice',
    recipe: [
      ['Fresh Fine-Medium Grounds', '15 g'],
      ['94°C Hot Filtered Water', '140 ml'],
      ['Crystal Ice in Carafe', '100 g'],
      ['Total Brew Ratio', '1 : 16'],
    ],
    steps: [
      'Place 100 g of clear ice directly inside your chilled glass carafe beneath a rinsed V60 paper filter.',
      'Bloom 15 g coffee with 40 ml hot water for 40 seconds so sweet aromatics open cleanly.',
      'Pour the remaining 100 ml in slow gentle circles, letting coffee drip and flash-chill onto ice.',
      'Swirl the carafe gently until just melted to crystal clarity and pour into chilled glass.',
    ],
    tasting: { Richness: 44, Sweetness: 84, Intensity: 62, Smoothness: 92 },
    garnishLabel: 'Pure crystal ice cube',
    foodPairings: ['Yuzu cheesecake', 'Matcha roll cake', 'Fresh white peach'],
    proTip: 'Use slightly finer grind than hot V60 so extraction stays sweet even with less hot water.',
    layers: [
      { color: '#8A481E', ratio: 0.72 },
      { color: '#E6EFF2', ratio: 0.28 },
    ],
    cupGarnish: 'ice',
  },
  {
    id: 'shakerato',
    region: 'Europe',
    country: 'Milan, Italy',
    name: 'Caffè Shakerato',
    localName: 'Shakerato',
    serve: 'Iced',
    volume: 130,
    cupShape: 'gibraltar',
    bean: 'Italian Espresso Blend',
    roast: 'Medium-Dark',
    summary:
      'Summer Milan in a chilled coupe or glass: steaming espresso, silky simple syrup, and plenty of ice shaken furiously until frothy gold velvet.',
    formula: '60 ml Espresso · 12 ml Vanilla Simple Syrup · Hard Shake',
    recipe: [
      ['Double Espresso (Hot)', '60 ml'],
      ['Vanilla Simple Syrup', '12 ml'],
      ['Cocktail Shaker Ice', '160 g'],
      ['Lemon Peel (Optional)', '1 strip'],
    ],
    steps: [
      'Add generous large ice cubes, syrup, and freshly pulled hot double espresso into a chilled cocktail shaker.',
      'Shake hard for 12–15 seconds until the tin frosts over and the liquid aerates into dense silky foam.',
      'Double-strain cleanly (without ice!) into a chilled glass so the shimmering foam head settles evenly.',
      'Garnish with a single roasted coffee bean or whisper of orange peel oil.',
    ],
    tasting: { Richness: 78, Sweetness: 66, Intensity: 84, Smoothness: 96 },
    garnishLabel: 'Single floating bean / zest',
    foodPairings: ['Crisp almond amaretti', 'Dark chocolate cantucci', 'Lemon granita'],
    proTip: 'Never leave crushed ice in the final glass — double-straining keeps the velvety martini-like texture.',
    layers: [
      { color: '#3B2012', ratio: 0.56 },
      { color: '#C69656', ratio: 0.24 },
      { color: '#EAD3A8', ratio: 0.2 },
    ],
    cupGarnish: 'goldLeaf',
  },
  {
    id: 'kaisermelange',
    region: 'Europe',
    country: 'Vienna, Austria',
    name: 'Imperial Kaisermelange',
    localName: 'Kaisermelange',
    serve: 'Hot',
    volume: 165,
    cupShape: 'porcelain',
    bean: 'Brazil Santos or Yemen',
    roast: 'Medium',
    summary:
      'Emperor Franz Joseph’s historic coffeehouse ritual: rich black coffee gently tempered with raw wildflower honey and velvety egg-yolk cream.',
    formula: '110 ml Hot Coffee · Honey · Whipped Yolk · Dash Spice',
    recipe: [
      ['Rich Hot Coffee / Lungo', '110 ml'],
      ['Wildflower Honey', '15 ml'],
      ['Fresh Egg Yolk (Tempered)', '1 yolk'],
      ['Ceylon Cinnamon / Nutmeg', 'tiny pinch'],
    ],
    steps: [
      'Whisk egg yolk and honey together gently until pale gold and creamy.',
      'Temper slowly by drizzling 2 teaspoons of warm (not boiling) coffee while whisking continuously.',
      'Pour the remaining hot coffee into a warmed porcelain cup and fold the honey-silk cream over top.',
      'Finish with the lightest breath of freshly grated nutmeg or cinnamon.',
    ],
    tasting: { Richness: 90, Sweetness: 76, Intensity: 68, Smoothness: 98 },
    garnishLabel: 'Dust of nutmeg & honey sheen',
    foodPairings: ['Warm butter brioche', 'Almond poppy cake', 'Linzer cookie'],
    proTip: 'Temper slowly with 75–80°C coffee so the yolk turns silky custard rather than scrambling.',
    layers: [
      { color: '#422312', ratio: 0.62 },
      { color: '#DFC07C', ratio: 0.24 },
      { color: '#F6E8C4', ratio: 0.14 },
    ],
    cupGarnish: 'cardamom',
  },
];
