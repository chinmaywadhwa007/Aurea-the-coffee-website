export interface MilkProfile {
  id: string;
  name: string;
  type: 'Dairy' | 'Plant-Based';
  swatch: string;
  steamTemp: string;
  tasteNote: string;
  summary: string;
  metrics: Record<'Frothability' | 'Sweetness' | 'Creaminess' | 'Bean Clarity', number>;
  elevates: string[];
  mutes: string[];
  baristaTip: string;
}

export const MILK_PROFILES: MilkProfile[] = [
  {
    id: 'whole',
    name: 'Whole Milk',
    type: 'Dairy',
    swatch: '#F8F4EC',
    steamTemp: '60 – 65°C',
    tasteNote: 'Natural lactose sweetness & silk',
    summary:
      'The timeless benchmark for microfoam: balanced milkfat and protein create glossy, paint-like texture that amplifies caramel and chocolate roasts effortlessly.',
    metrics: { Frothability: 96, Sweetness: 84, Creaminess: 95, 'Bean Clarity': 72 },
    elevates: ['Flat White', 'Cortado', 'Cappuccino', 'Macchiato'],
    mutes: ['Ultra-delicate washed jasmine pour-overs'],
    baristaTip: 'Never exceed 65°C — lactose breaks down and sweetness flattens above 68°C.',
  },
  {
    id: 'oat',
    name: 'Barista Oat',
    type: 'Plant-Based',
    swatch: '#EDE4D3',
    steamTemp: '58 – 62°C',
    tasteNote: 'Toasted biscuit & cereal warmth',
    summary:
      'The crown jewel of plant milks. Natural oat starches steam into velvety microfoam that echoes honey, cinnamon, and medium-roast hazelnut notes.',
    metrics: { Frothability: 90, Sweetness: 88, Creaminess: 88, 'Bean Clarity': 70 },
    elevates: ['Iced Shaken Espresso', 'Honey Cinnamon Cortado', 'Caffè Latte', 'Matcha / Chai'],
    mutes: ['Crisp berry or citrus acidity in light Kenya AA'],
    baristaTip: 'Choose a "Barista Edition" blend — standard oat milk lacks buffering oils and separates in acidic espresso.',
  },
  {
    id: 'almond',
    name: 'Roasted Almond',
    type: 'Plant-Based',
    swatch: '#F2ECE2',
    steamTemp: '52 – 57°C',
    tasteNote: 'Light marzipan & toasted nut',
    summary:
      'Airy, delicate, and gently nutty. Pairs wonderfully with dark cacao and orange zest, though thinner foam demands cooler steaming and softer acidity.',
    metrics: { Frothability: 60, Sweetness: 52, Creaminess: 54, 'Bean Clarity': 68 },
    elevates: ['Orange Cacao Mocha', 'Iced Latte', 'Medium-Dark Brazil Santos'],
    mutes: ['Rich velvety density expected in a classic Flat White'],
    baristaTip: 'Steam slightly cooler and let the shot rest 5 seconds before pouring to prevent curdling.',
  },
  {
    id: 'soy',
    name: 'Silky Soy',
    type: 'Plant-Based',
    swatch: '#F0E9DA',
    steamTemp: '55 – 60°C',
    tasteNote: 'Creamy, mellow & lightly sweet',
    summary:
      'High protein lets soy rival dairy for thick, durable cappuccino foam. Great with dark chocolatey blends and spiced warming drinks.',
    metrics: { Frothability: 84, Sweetness: 66, Creaminess: 78, 'Bean Clarity': 58 },
    elevates: ['Cappuccino', 'Caffè Mocha', 'Spiced Cardamom Latte'],
    mutes: ['Floral Ethiopian Yirgacheffe aromatics (adds faint beany finish)'],
    baristaTip: 'Always warm the espresso cup first and pour soy steadily — thermal shock causes splitting in bright light roasts.',
  },
  {
    id: 'coconut',
    name: 'Coconut Milk',
    type: 'Plant-Based',
    swatch: '#FAF7F1',
    steamTemp: '52 – 56°C',
    tasteNote: 'Tropical cream & soft vanilla',
    summary:
      'Silky and aromatic with unmistakable tropical sweetness. Best used in chilled iced drinks, Vietnamese twists, and bold Robusta-based desserts.',
    metrics: { Frothability: 52, Sweetness: 78, Creaminess: 82, 'Bean Clarity': 42 },
    elevates: ['Iced Cold Brew Latte', 'Vietnamese Coconut Coffee', 'Caffè Mocha'],
    mutes: ['Subtle origin terroir in single-origin Arabica & Excelsa'],
    baristaTip: 'Blend chilled coconut milk with a splash of condensed milk or oat for silky iced stability.',
  },
  {
    id: 'macadamia',
    name: 'Macadamia Milk',
    type: 'Plant-Based',
    swatch: '#F6F1E6',
    steamTemp: '56 – 60°C',
    tasteNote: 'Buttery silk & clean neutral finish',
    summary:
      'Specialty baristas’ quiet secret: subtle buttery body with almost zero overpowering aftertaste, letting bright single-origin coffees shine through cream.',
    metrics: { Frothability: 76, Sweetness: 64, Creaminess: 84, 'Bean Clarity': 88 },
    elevates: ['Single-Origin Flat White', 'Cortado', 'Iced Vanilla Latte'],
    mutes: ['Thick, ultra-sweet dessert syrups (stays delicately refined)'],
    baristaTip: 'Give macadamia a gentle micro-aeration only — minimal air keeps its luxurious buttery sheen.',
  },
];
