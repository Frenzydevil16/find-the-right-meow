/* ==========================================================================
   FIND THE RIGHT MEOW — Core Game Data
   Meowdoku Regions Palette, 5 Switchable Environments, 3 Difficulties,
   12 Collectible Cats, Food, Wearable Accessories & Room Decor
   ========================================================================== */

window.GAME_DATA = {
  // 16 curated Japanese Gouache / Watercolor pastel region colors (warm, harmonious, non-neon)
  regionColors: [
    { id: 0,  name: 'Sakura',      bg: '#F4C5CE', border: '#C27484', text: '#572230' },
    { id: 1,  name: 'Himmel',      bg: '#BDDDF2', border: '#6193B8', text: '#1C3F59' },
    { id: 2,  name: 'Honig',       bg: '#F6E1A4', border: '#C29A42', text: '#573F0E' },
    { id: 3,  name: 'Salbei',      bg: '#C2DFC2', border: '#639666', text: '#204524' },
    { id: 4,  name: 'Lavendel',    bg: '#D4C8EB', border: '#8271B0', text: '#352659' },
    { id: 5,  name: 'Aprikose',    bg: '#F5CEAE', border: '#C7814E', text: '#5C2F10' },
    { id: 6,  name: 'Lagune',      bg: '#B8E3DF', border: '#549E98', text: '#164744' },
    { id: 7,  name: 'Koralle',     bg: '#F2BEB6', border: '#BF6F63', text: '#59231C' },
    { id: 8,  name: 'Matcha',      bg: '#DCE8B0', border: '#8CA14B', text: '#384512' },
    { id: 9,  name: 'Malve',       bg: '#E8C5E2', border: '#A86C9E', text: '#4C2045' },
    { id: 10, name: 'Wiese',       bg: '#CBE2B4', border: '#759B50', text: '#294213' },
    { id: 11, name: 'Karamell',    bg: '#EDD5B2', border: '#B38950', text: '#523814' },
    { id: 12, name: 'Nebelblau',   bg: '#C7D3EE', border: '#6B7EB0', text: '#212E57' },
    { id: 13, name: 'Blüte',       bg: '#F7D4E2', border: '#BF7896', text: '#59243B' },
    { id: 14, name: 'Eukalyptus',  bg: '#C2E2D4', border: '#5A997E', text: '#194534' },
    { id: 15, name: 'Pfirsich',    bg: '#F5DAC4', border: '#BD8860', text: '#573318' }
  ],

  // 5 illustrated switchable game environments (powered by custom artwork!)
  environments: [
    { id: 'spring',  name: 'Frühlingsgarten',    shortName: 'Frühling', icon: '🌸', desc: 'Kirschblüten & Blumenwiese' },
    { id: 'night',   name: 'Nachtgarten',        shortName: 'Nacht',    icon: '🌙', desc: 'Mond, Sterne & Laternen' },
    { id: 'japan',   name: 'Japanischer Garten', shortName: 'Japan',    icon: '⛩️', desc: 'Torii, Kirschblüten & Koiteich' },
    { id: 'catpark', name: 'Katzendorf',         shortName: 'Dorf',     icon: '🏡', desc: 'Pastell-Häuschen & Blumenwege' },
    { id: 'winter',  name: 'Winterlandschaft',   shortName: 'Winter',   icon: '❄️', desc: 'Schnee, Tannen & Morgensonne' }
  ],

  difficulties: {
    easy: {
      id: 'easy',
      name: 'LEICHT',
      shortName: 'Leicht',
      subtitle: '6 × 6 · 36 Felder',
      gridSize: 6,
      totalTiles: 36,
      baseReward: 10,
      perfectBonus: 6,
      speedBonus: 4,
      speedLimitSec: 55,
      maxLives: 5,
      starterRevealed: 0,
      badgeColor: '#7FD677',
      pillGrad: 'linear-gradient(180deg, #B5F0A8 0%, #7FD677 100%)',
      defaultEnv: 'spring',
      iconCat: 'mochi'
    },
    medium: {
      id: 'medium',
      name: 'MITTEL',
      shortName: 'Mittel',
      subtitle: '10 × 10 · 100 Felder',
      gridSize: 10,
      totalTiles: 100,
      baseReward: 25,
      perfectBonus: 12,
      speedBonus: 8,
      speedLimitSec: 135,
      maxLives: 4,
      starterRevealed: 0,
      badgeColor: '#FBC25A',
      pillGrad: 'linear-gradient(180deg, #FFE48A 0%, #FBC25A 100%)',
      defaultEnv: 'night',
      iconCat: 'jeeves'
    },
    hard: {
      id: 'hard',
      name: 'SCHWER',
      shortName: 'Schwer',
      subtitle: '13 × 13 · 169 Felder',
      gridSize: 13,
      totalTiles: 169,
      baseReward: 50,
      perfectBonus: 25,
      speedBonus: 15,
      speedLimitSec: 210,
      maxLives: 3,
      starterRevealed: 0,
      badgeColor: '#C49BFF',
      pillGrad: 'linear-gradient(180deg, #E3CEFF 0%, #C49BFF 100%)',
      defaultEnv: 'japan',
      iconCat: 'snowball'
    },
    daily: {
      id: 'daily',
      name: 'DAILY',
      shortName: 'Daily',
      subtitle: '8 × 8 · Tages-Rätsel',
      gridSize: 8,
      totalTiles: 64,
      baseReward: 40,
      perfectBonus: 15,
      speedBonus: 10,
      speedLimitSec: 120,
      maxLives: 4,
      starterRevealed: 0,
      badgeColor: '#FF94B2',
      pillGrad: 'linear-gradient(180deg, #FFC0D3 0%, #FF8FB1 100%)',
      defaultEnv: 'catpark',
      iconCat: 'shadow'
    }
  },

  rarities: {
    Common:    { label: 'Common',    color: '#7BB661', bg: '#EAF8E3', border: '#A7D893' },
    Rare:      { label: 'Rare',      color: '#4E9AF1', bg: '#E3F2FF', border: '#93C6FA' },
    Epic:      { label: 'Epic',      color: '#9B5DE5', bg: '#F2E7FF', border: '#C79EF7' },
    Legendary: { label: 'Legendary', color: '#F59E0B', bg: '#FFF4DC', border: '#FCD074' },
    Mythic:    { label: 'Mythic',    color: '#EC4899', bg: '#FFE4F3', border: '#F993C7' }
  },

  cats: [
    {
      id: 'mochi',
      name: 'Mochi',
      breed: 'Orange Tabby',
      rarity: 'Common',
      price: 0,
      quote: 'Liebt Nickerchen in der Sonne und knusprige Kekse!',
      animStyle: 'bounce',
      palette: {
        body: '#F6A858', secondary: '#FFF5E8', stripe: '#D4762C',
        earInner: '#FFB6C1', eye: '#3B2314', nose: '#FF8A9B', blush: '#FF9EAA'
      },
      pattern: 'tabby'
    },
    {
      id: 'shadow',
      name: 'Puma',
      breed: 'Tiefschwarzer Hauskater',
      rarity: 'Common',
      price: 0,
      quote: 'Neugierig, verspielt, manchmal frech – und unglaublich verschmust!',
      personality: 'Neugierig & verspielt',
      animStyle: 'wiggle',
      palette: {
        body: '#1F1C26', secondary: '#343044', stripe: '#131018',
        earInner: '#C98598', eye: '#F8CB4A', nose: '#E88DA2', blush: '#D97B93'
      },
      pattern: 'puma'
    },
    {
      id: 'snowball',
      name: 'Snowball',
      breed: 'White Persian',
      rarity: 'Common',
      price: 45,
      quote: 'So flauschig wie eine frisch gefallene Wolke.',
      animStyle: 'float',
      palette: {
        body: '#FFFDF9', secondary: '#F6EFEA', stripe: '#EAE0D8',
        earInner: '#FFC0CB', eye: '#59B4F6', nose: '#FFA3B5', blush: '#FFB5C5'
      },
      pattern: 'persian'
    },
    {
      id: 'earl',
      name: 'Earl',
      breed: 'Gray British Shorthair',
      rarity: 'Common',
      price: 60,
      quote: 'Ein kleiner Gentleman mit samtweichem grauem Fell.',
      animStyle: 'nod',
      palette: {
        body: '#9AA3B2', secondary: '#D6DCE6', stripe: '#7A8496',
        earInner: '#F3B4C2', eye: '#F2A93B', nose: '#6E6370', blush: '#F5A3B5'
      },
      pattern: 'british'
    },
    {
      id: 'siam',
      name: 'Siam',
      breed: 'Siamese Cat',
      rarity: 'Rare',
      price: 90,
      quote: 'Klug, neugierig und immer auf der Suche nach Geheimnissen.',
      animStyle: 'sway',
      palette: {
        body: '#F5E8D5', secondary: '#6B4D3B', stripe: '#5A3E2E',
        earInner: '#C99B92', eye: '#4AC6FF', nose: '#4B3224', blush: '#F3A6B2'
      },
      pattern: 'siamese'
    },
    {
      id: 'patches',
      name: 'Patches',
      breed: 'Calico Cat',
      rarity: 'Rare',
      price: 110,
      quote: 'Bringt dreifaches Glück auf jedem Spielfeld!',
      animStyle: 'hop',
      palette: {
        body: '#FFF9F2', secondary: '#F29A4B', stripe: '#4A3B38',
        earInner: '#FFB6C1', eye: '#4B8E55', nose: '#FF92A5', blush: '#FF9EB0'
      },
      pattern: 'calico'
    },
    {
      id: 'jeeves',
      name: 'Jeeves',
      breed: 'Tuxedo Cat',
      rarity: 'Rare',
      price: 125,
      quote: 'Immer im feinen Smoking – bereit für jedes Rätsel.',
      animStyle: 'bounce',
      palette: {
        body: '#32323D', secondary: '#FFFFFF', stripe: '#22222B',
        earInner: '#F2A2B6', eye: '#6CD47A', nose: '#FF92A5', blush: '#FFA6B8'
      },
      pattern: 'tuxedo'
    },
    {
      id: 'cloud',
      name: 'Cloud',
      breed: 'Ragdoll',
      rarity: 'Epic',
      price: 170,
      quote: 'Schmilzt sofort dahin, sobald man sie streichelt.',
      animStyle: 'float',
      palette: {
        body: '#FAF5F0', secondary: '#9E8D86', stripe: '#7F6E68',
        earInner: '#F5B8C6', eye: '#4CA8FF', nose: '#F59BB0', blush: '#FFB3C6'
      },
      pattern: 'ragdoll'
    },
    {
      id: 'thor',
      name: 'Thor',
      breed: 'Maine Coon',
      rarity: 'Epic',
      price: 200,
      quote: 'Groß, majestätisch, mit flauschigen Luchspinsel-Ohren!',
      animStyle: 'nod',
      palette: {
        body: '#B7845A', secondary: '#F3E3CE', stripe: '#6F492C',
        earInner: '#F0AEAE', eye: '#EAB308', nose: '#A35852', blush: '#F29EA6'
      },
      pattern: 'mainecoon'
    },
    {
      id: 'biscuit',
      name: 'Biscuit',
      breed: 'Scottish Fold',
      rarity: 'Epic',
      price: 230,
      quote: 'Die niedlichsten Knicköhrchen der ganzen Katzenwelt.',
      animStyle: 'wiggle',
      palette: {
        body: '#E8C59B', secondary: '#FFF4E4', stripe: '#C69969',
        earInner: '#F7B4C0', eye: '#E88A32', nose: '#F793A5', blush: '#FFA2B4'
      },
      pattern: 'fold'
    },
    {
      id: 'sakura',
      name: 'Sakura',
      breed: 'Pink Fantasy Cat',
      rarity: 'Legendary',
      price: 340,
      quote: 'Verzaubert jede Wiese mit schwebenden Kirschblüten.',
      animStyle: 'sparkle',
      palette: {
        body: '#FFB7D5', secondary: '#FFF0F7', stripe: '#F47FB3',
        earInner: '#FFE082', eye: '#9333EA', nose: '#FF5C9E', blush: '#FF80B5'
      },
      pattern: 'sakura'
    },
    {
      id: 'nebula',
      name: 'Nebula',
      breed: 'Galaxy Cat',
      rarity: 'Mythic',
      price: 500,
      quote: 'Trägt ein ganzes Sternenmeer in ihrem funkelnden Fell.',
      animStyle: 'cosmic',
      palette: {
        body: '#483475', secondary: '#A78BFA', stripe: '#271B4B',
        earInner: '#F472B6', eye: '#67E8F9', nose: '#F9A8D4', blush: '#F472B6'
      },
      pattern: 'galaxy'
    }
  ],

  foods: [
    { id: 'fish',    name: 'Frischer Fisch',       desc: 'Knusprig & lecker – der Klassiker.',      price: 8,  effects: { hunger: 28, happiness: 10, energy: 5,  cleanliness: -2 } },
    { id: 'milk',    name: 'Warme Milch',          desc: 'Sanft und beruhigend für müde Pfötchen.', price: 6,  effects: { hunger: 16, happiness: 8,  energy: 18, cleanliness: 0 } },
    { id: 'cookies', name: 'Katzenkekse',          desc: 'Kleine Fisch-Kekse für gute Laune.',      price: 5,  effects: { hunger: 15, happiness: 20, energy: 6,  cleanliness: -1 } },
    { id: 'meat',    name: 'Saftiges Fleisch',     desc: 'Kraftfutter für Rätsel-Abenteurer!',      price: 14, effects: { hunger: 48, happiness: 14, energy: 14, cleanliness: -3 } },
    { id: 'premium', name: 'Premium-Katzenfutter', desc: 'Gourmet-Menü mit Lachs & Katzenminze!',   price: 22, effects: { hunger: 65, happiness: 30, energy: 22, cleanliness: 10 } }
  ],

  accessories: [
    { id: 'straw_hat',     name: 'Sonnenhut',        category: 'Hüte',       slot: 'head', price: 25, desc: 'Perfekt für sonnige Gartentage.' },
    { id: 'wizard_hat',    name: 'Zauberhut',        category: 'Hüte',       slot: 'head', price: 55, desc: 'Magische Katzen-Weisheit!' },
    { id: 'pink_bow',      name: 'Rosa Schleife',    category: 'Schleifen',  slot: 'head', price: 20, desc: 'Zuckersüße Pastell-Schleife.' },
    { id: 'star_bow',      name: 'Glitzer-Schleife', category: 'Schleifen',  slot: 'head', price: 45, desc: 'Funkelt bei jedem Miauen.' },
    { id: 'gold_crown',    name: 'Königskrone',      category: 'Kronen',     slot: 'head', price: 95, desc: 'Für echte Katzen-Majestäten!' },
    { id: 'flower_crown',  name: 'Blumenkrone',      category: 'Kronen',     slot: 'head', price: 65, desc: 'Frisch gepflückte Frühlingsblüten.' },
    { id: 'heart_glasses', name: 'Herzbrille',       category: 'Brillen',    slot: 'face', price: 35, desc: 'Sieht die Welt durch rosa Herzen.' },
    { id: 'cool_shades',   name: 'Sonnenbrille',     category: 'Brillen',    slot: 'face', price: 45, desc: 'Die coolste Mieze im Raum.' },
    { id: 'round_glasses', name: 'Schlaue Brille',   category: 'Brillen',    slot: 'face', price: 30, desc: 'Für kleine Rätsel-Genies.' },
    { id: 'bell_collar',   name: 'Glöckchen-Band',   category: 'Halsbänder', slot: 'neck', price: 20, desc: 'Klingelt sanft beim Spielen.' },
    { id: 'pearl_collar',  name: 'Perlen-Halsband',  category: 'Halsbänder', slot: 'neck', price: 50, desc: 'Schimmernde Eleganz.' },
    { id: 'cozy_scarf',    name: 'Kuschelschal',     category: 'Schals',     slot: 'neck', price: 35, desc: 'Weich gestrickt in Pastellrosa.' },
    { id: 'rainbow_scarf', name: 'Regenbogen-Schal', category: 'Schals',     slot: 'neck', price: 60, desc: 'Farbenfroh und kuschelig!' },
    { id: 'angel_wings',   name: 'Engelsflügel',     category: 'Flügel',     slot: 'back', price: 85, desc: 'Himmlisch süße Federflügel.' },
    { id: 'fairy_wings',   name: 'Feenflügel',       category: 'Flügel',     slot: 'back', price: 90, desc: 'Schimmernde Pastell-Flügel.' },
    { id: 'hero_cape',     name: 'Helden-Cape',      category: 'Kostüme',    slot: 'back', price: 70, desc: 'Super-Mieze rettet den Tag!' },
    { id: 'bee_costume',   name: 'Bienchen-Mantel',  category: 'Kostüme',    slot: 'back', price: 75, desc: 'Summ-summ-miau Kostüm!' }
  ],

  roomDecor: [
    { id: 'wall_pastel',  name: 'Pastell-Creme',      slot: 'wallpaper', price: 0,  desc: 'Gemütliche creme-rosa Tapete.', previewColor: '#FFEAF2' },
    { id: 'wall_sakura',  name: 'Kirschblüten',       slot: 'wallpaper', price: 45, desc: 'Sanfte Sakura-Blüten an der Wand.', previewColor: '#FFD6E8' },
    { id: 'wall_starry',  name: 'Sternennacht',       slot: 'wallpaper', price: 65, desc: 'Traumhafter Lavendel-Sternenhimmel.', previewColor: '#D6CCF9' },
    { id: 'wall_mint',    name: 'Himmel & Minze',     slot: 'wallpaper', price: 50, desc: 'Frische hellblaue Wolken-Tapete.', previewColor: '#D5F0FF' },
    { id: 'rug_pink',     name: 'Rosa Pfoten-Teppich',slot: 'rug',       price: 0,  desc: 'Weicher rosa Teppich.', previewColor: '#FFB7D5' },
    { id: 'rug_lavender', name: 'Lavendel-Wolke',     slot: 'rug',       price: 35, desc: 'Flauschiger Wolkenteppich.', previewColor: '#C9B3FF' },
    { id: 'rug_rainbow',  name: 'Pastell-Regenbogen', slot: 'rug',       price: 60, desc: 'Farbenfroher Kuschelteppich.', previewColor: '#FFE08A' },
    { id: 'bed_classic',  name: 'Rosa Kissenbett',    slot: 'bed',       price: 0,  desc: 'Gemütliches Standard-Katzenbett.', previewColor: '#FFA8C8' },
    { id: 'bed_royal',    name: 'Samt-Thronbett',     slot: 'bed',       price: 75, desc: 'Goldverziertes Traumkissen.', previewColor: '#F7C96B' },
    { id: 'bed_cloud',    name: 'Wolken-Nest',        slot: 'bed',       price: 55, desc: 'Schlafen wie auf Wolke 7.', previewColor: '#BCE6FF' },
    { id: 'tree_wood',    name: 'Holz-Kratzbaum',     slot: 'cattree',   price: 0,  desc: 'Stabiler klassischer Kratzbaum.', previewColor: '#D4A373' },
    { id: 'tree_sakura',  name: 'Sakura-Kratzbaum',   slot: 'cattree',   price: 80, desc: 'Blühender Traum-Kratzbaum!', previewColor: '#FF9EC7' },
    { id: 'decor_basic',  name: 'Bilderrahmen',       slot: 'decor',     price: 0,  desc: 'Süßes Katzenbild an der Wand.', previewColor: '#F4D4A7' },
    { id: 'decor_lights', name: 'Lichterkette',       slot: 'decor',     price: 40, desc: 'Warm leuchtende Sternenlichter!', previewColor: '#FFE885' },
    { id: 'decor_garden', name: 'Blumen-Paradies',    slot: 'decor',     price: 70, desc: 'Lichterkette + hängende Pflanzen!', previewColor: '#9FE0A8' }
  ],

  // Interactive toys for MY CAT
  toys: [
    { id: 'ball',  name: 'Wollball',       price: 0,  happiness: 16, energyCost: 8,  desc: 'Tippe auf den Boden – deine Katze jagt dem Ball hinterher!' },
    { id: 'wand',  name: 'Feder-Spielangel', price: 25, happiness: 22, energyCost: 10, desc: 'Wedelt hoch durch die Luft – unwiderstehlich für Puma!' },
    { id: 'mouse', name: 'Spielzeugmaus',  price: 40, happiness: 26, energyCost: 11, desc: 'Flitzt quer durch den Raum zum Fangen!' }
  ],

  // Cat Café Drinks (7) & Foods (7)
  cafeDrinks: [
    { id: 'coffee',     name: 'Kaffee',           price: 8,  brewMs: 1200, unlockedDefault: true,  color: '#6E452B' },
    { id: 'cappuccino', name: 'Cappuccino',       price: 11, brewMs: 1400, unlockedDefault: true,  color: '#A97855' },
    { id: 'tea',        name: 'Kräutertee',       price: 9,  brewMs: 1100, unlockedDefault: true,  color: '#8CB87A' },
    { id: 'latte',      name: 'Latte Macchiato',  price: 14, brewMs: 1500, unlockedDefault: false, color: '#D6B28E' },
    { id: 'hotchoco',   name: 'Heiße Schokolade', price: 13, brewMs: 1400, unlockedDefault: false, color: '#5A3422' },
    { id: 'icedcoffee', name: 'Eiskaffee',        price: 15, brewMs: 1300, unlockedDefault: false, color: '#8F6242' },
    { id: 'strawberry', name: 'Erdbeermilch',     price: 16, brewMs: 1200, unlockedDefault: false, color: '#F2A3B8' }
  ],

  cafeFoods: [
    { id: 'muffin',     name: 'Muffin',          price: 9,  unlockedDefault: true,  color: '#D89E68' },
    { id: 'cookie',     name: 'Kekse',           price: 7,  unlockedDefault: true,  color: '#E0AE72' },
    { id: 'donut',      name: 'Donut',           price: 11, unlockedDefault: true,  color: '#F2A5BD' },
    { id: 'croissant',  name: 'Croissant',       price: 12, unlockedDefault: false, color: '#E8B86A' },
    { id: 'cheesecake', name: 'Cheesecake',      price: 15, unlockedDefault: false, color: '#F6E09E' },
    { id: 'strawberrycake', name: 'Erdbeerkuchen', price: 17, unlockedDefault: false, color: '#ED8EA8' },
    { id: 'waffle',     name: 'Waffeln',         price: 16, unlockedDefault: false, color: '#E2A65C' }
  ],

  cafeGuestTypes: [
    { id: 'student',  label: 'Student',        patienceSec: 34, tipMult: 1.0, shirt: '#8EBCE0', hair: '#543828' },
    { id: 'catlover', label: 'Katzenliebhaber', patienceSec: 42, tipMult: 1.35, shirt: '#EC9FB4', hair: '#7D4E32' },
    { id: 'child',    label: 'Kind',           patienceSec: 30, tipMult: 1.15, shirt: '#F4CE72', hair: '#B87B44' },
    { id: 'family',   label: 'Familie',        patienceSec: 38, tipMult: 1.25, shirt: '#99CA96', hair: '#4B3224' },
    { id: 'regular',  label: 'Stammkunde',     patienceSec: 44, tipMult: 1.5,  shirt: '#C4B3E2', hair: '#3B2820' },
    { id: 'vip',      label: 'VIP-Gast',       patienceSec: 32, tipMult: 2.1,  shirt: '#E8B454', hair: '#2B2230' }
  ],

  cafeUpgrades: [
    { id: 'tables_4',    name: '4 gemütliche Tische',   cost: 45,  desc: 'Erweitert dein Café von 2 auf 4 Gästetische!',       type: 'tables', value: 4 },
    { id: 'tables_6',    name: '6 Tische + VIP-Ecke',   cost: 110, desc: 'Großer Gastraum mit 6 Tischen & VIP-Gästen!',       type: 'tables', value: 6, req: 'tables_4' },
    { id: 'kitchen_2',   name: 'Barista-Kaffeemaschine',cost: 55,  desc: 'Doppelt so schnelles Brühen + Latte & Schokolade!', type: 'kitchen', value: 2 },
    { id: 'kitchen_3',   name: 'Meister-Konditorei',    cost: 125, desc: 'Schaltet alle Getränke & Kuchenrezepte frei!',      type: 'kitchen', value: 3, req: 'kitchen_2' },
    { id: 'catslots_4',  name: '4 Katzenplätze',        cost: 50,  desc: 'Bis zu 4 Katzen aus deiner Sammlung im Café!',      type: 'catSlots', value: 4 },
    { id: 'catslots_6',  name: '6 Katzenplätze',        cost: 115, desc: 'Bis zu 6 Katzen dürfen im Café toben!',             type: 'catSlots', value: 6, req: 'catslots_4' },
    { id: 'play_area',   name: 'Katzen-Spielbereich',   cost: 70,  desc: 'Großer Kletterpark im Café (+25 % Trinkgeld)!',     type: 'playArea', value: true },
    { id: 'vip_decor',   name: 'Blumen- & Lichterdeko', cost: 85,  desc: 'Pflanzen, Lichterketten & +30 % Café-Beliebtheit!', type: 'decor', value: true }
  ],

  // Water Sort Minigame Colors & Difficulty Tiers
  waterSortColors: [
    { id: 'red',    name: 'Rot',    hex: '#EA5B6A', top: '#F6838F' },
    { id: 'blue',   name: 'Blau',   hex: '#4A9BE8', top: '#78BAFA' },
    { id: 'green',  name: 'Grün',   hex: '#57BC73', top: '#82D69A' },
    { id: 'yellow', name: 'Gelb',   hex: '#F2C94C', top: '#FBE07D' },
    { id: 'orange', name: 'Orange', hex: '#F08C42', top: '#F8AE72' },
    { id: 'purple', name: 'Lila',   hex: '#9B6EE8', top: '#BB98F7' },
    { id: 'pink',   name: 'Rosa',   hex: '#F075B8', top: '#F8A0D0' },
    { id: 'cyan',   name: 'Türkis', hex: '#3EC4C9', top: '#72DFE3' }
  ],

  waterSortDifficulties: {
    easy:   { id: 'easy',   name: 'LEICHT',  minColors: 3, maxColors: 4, emptyTubes: 2, reward: 10, desc: '3–4 Farben · 2 leere Gläser' },
    medium: { id: 'medium', name: 'MITTEL',  minColors: 5, maxColors: 6, emptyTubes: 2, reward: 20, desc: '5–6 Farben · 2 leere Gläser' },
    hard:   { id: 'hard',   name: 'SCHWER',  minColors: 7, maxColors: 8, emptyTubes: 2, reward: 35, desc: '7–8 Farben · 2 leere Gläser' }
  }
};
