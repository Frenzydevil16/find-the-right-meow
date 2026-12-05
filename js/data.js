/* ==========================================================================
   FIND THE RIGHT MEOW — Core Game Data
   Meowdoku Regions Palette, 5 Switchable Environments, 3 Difficulties,
   12 Collectible Cats, Food, Wearable Accessories & Room Decor
   ========================================================================== */

window.GAME_DATA = {
  // 16 harmonious Kawaii pastel region colors with crisp contrast borders
  regionColors: [
    { id: 0,  name: 'Rosa',        bg: '#FFC2D9', border: '#D96B96', text: '#5A1F38' },
    { id: 1,  name: 'Himmelblau',  bg: '#B3E0FF', border: '#4E9CD8', text: '#163D5C' },
    { id: 2,  name: 'Sonnengelb',  bg: '#FFEE9E', border: '#D4A72C', text: '#5A4108' },
    { id: 3,  name: 'Minzgrün',    bg: '#BDF2C8', border: '#54B36A', text: '#1A4D27' },
    { id: 4,  name: 'Lavendel',    bg: '#DAC4FF', border: '#8B67D9', text: '#351D66' },
    { id: 5,  name: 'Pfirsich',    bg: '#FFD0A6', border: '#DE8340', text: '#5E2D0B' },
    { id: 6,  name: 'Türkis',      bg: '#AEF2EE', border: '#3EA9A4', text: '#134A47' },
    { id: 7,  name: 'Koralle',     bg: '#FFB8B8', border: '#D96260', text: '#5E1C1B' },
    { id: 8,  name: 'Zitrone',     bg: '#EBF7A8', border: '#9EB538', text: '#3E4A0B' },
    { id: 9,  name: 'Flieder',     bg: '#F4C6FF', border: '#B568CC', text: '#4B1D5C' },
    { id: 10, name: 'Wiesengrün',  bg: '#CBEBA8', border: '#6FA344', text: '#264711' },
    { id: 11, name: 'Karamell',    bg: '#F8DCAD', border: '#C78E45', text: '#57360D' },
    { id: 12, name: 'Eisblau',     bg: '#C8D8FF', border: '#6882D9', text: '#1E2E66' },
    { id: 13, name: 'Zuckerwatte', bg: '#FFD9EC', border: '#CF7BA6', text: '#5C2240' },
    { id: 14, name: 'Salbei',      bg: '#C0EBD9', border: '#4F9E80', text: '#164A37' },
    { id: 15, name: 'Aprikose',    bg: '#FFE2C7', border: '#CC8A52', text: '#5C3311' }
  ],

  // 5 illustrated switchable game environments
  environments: [
    { id: 'spring',  name: 'Frühlingsgarten',    icon: '🌸', desc: 'Blumen, Bäume & Schmetterlinge' },
    { id: 'night',   name: 'Nachtgarten',        icon: '🌙', desc: 'Sterne, Mond & Laternen' },
    { id: 'japan',   name: 'Japanischer Garten', icon: '⛩️', desc: 'Kirschblüten & Koiteich' },
    { id: 'catpark', name: 'Süßer Katzenpark',   icon: '🏡', desc: 'Katzenhäuser & Spielzeug' },
    { id: 'winter',  name: 'Winterlandschaft',   icon: '❄️', desc: 'Schnee & gemütliche Häuser' }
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
      starterRevealed: 1, // 1 starter cat helps beginners understand the 3 rules instantly!
      badgeColor: '#7FD677',
      pillGrad: 'linear-gradient(180deg, #B5F0A8 0%, #7FD677 100%)',
      defaultEnv: 'spring',
      iconCat: 'mochi'
    },
    medium: {
      id: 'medium',
      name: 'MITTEL',
      shortName: 'Mittel',
      subtitle: '11 × 11 · 121 Felder',
      gridSize: 11,
      totalTiles: 121,
      baseReward: 25,
      perfectBonus: 12,
      speedBonus: 8,
      speedLimitSec: 150,
      maxLives: 4,
      starterRevealed: 1,
      badgeColor: '#FBC25A',
      pillGrad: 'linear-gradient(180deg, #FFE48A 0%, #FBC25A 100%)',
      defaultEnv: 'night',
      iconCat: 'jeeves'
    },
    hard: {
      id: 'hard',
      name: 'SCHWER',
      shortName: 'Schwer',
      subtitle: '16 × 16 · 256 Felder',
      gridSize: 16,
      totalTiles: 256,
      baseReward: 50,
      perfectBonus: 25,
      speedBonus: 15,
      speedLimitSec: 280,
      maxLives: 3,
      starterRevealed: 2,
      badgeColor: '#C49BFF',
      pillGrad: 'linear-gradient(180deg, #E3CEFF 0%, #C49BFF 100%)',
      defaultEnv: 'japan',
      iconCat: 'snowball'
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
      name: 'Shadow',
      breed: 'Black Cat',
      rarity: 'Common',
      price: 30,
      quote: 'Geheimnisvoll, blitzschnell und unglaublich verschmust.',
      animStyle: 'wiggle',
      palette: {
        body: '#3C3644', secondary: '#524B5C', stripe: '#292430',
        earInner: '#E89AB0', eye: '#FFD24C', nose: '#FF98AD', blush: '#F48FB1'
      },
      pattern: 'solid'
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
  ]
};
