/* ==========================================================================
   FIND THE RIGHT MEOW — Storybook Hand-Inked SVG Illustration & Icon Library
   • 12 Truly Distinct Cat Characters (Unique Silhouettes, Eyes, Expressions!)
   • Full Bespoke Hand-Inked UI Icon Set (Zero Generic OS Emojis!)
   • Painterly Brush-Stroke X Marks, Food Sprites & 17 Wearable Accessories
   ========================================================================== */

window.GameSprites = (function () {
  const INK = '#3E271A';

  function getCatData(catId) {
    return window.GAME_DATA.cats.find(c => c.id === catId) || window.GAME_DATA.cats[0];
  }

  /* ========================================================================
     1. BESPOKE HAND-INKED GAME ICONS (Replaces raw OS emojis everywhere!)
     ======================================================================== */
  function icon(name, cls = 'ui-ico') {
    const map = {
      paw: `<path d="M12 19c3.4 0 5.6-1.9 5.6-4.3 0-2-1.8-3.6-3.4-4.7-.9-.6-3.5-.6-4.4 0-1.6 1.1-3.4 2.7-3.4 4.7C6.4 17.1 8.6 19 12 19Z" fill="currentColor"/><circle cx="6.2" cy="10.2" r="2.1" fill="currentColor"/><circle cx="9.8" cy="6.8" r="2.2" fill="currentColor"/><circle cx="14.2" cy="6.8" r="2.2" fill="currentColor"/><circle cx="17.8" cy="10.2" r="2.1" fill="currentColor"/>`,
      heart: `<path d="M12 20.2C7.4 16.8 3.5 13.7 3.5 9.3c0-2.6 2-4.6 4.5-4.6 1.6 0 3.1.9 4 2.2.9-1.3 2.4-2.2 4-2.2 2.5 0 4.5 2 4.5 4.6 0 4.4-3.9 7.5-8.5 10.9Z" fill="#E86B7D" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/><path d="M7.2 8.2c.6-.9 1.6-1.3 2.4-1" stroke="#FFF4F6" stroke-width="1.5" stroke-linecap="round" fill="none"/>`,
      heartEmpty: `<path d="M12 20.2C7.4 16.8 3.5 13.7 3.5 9.3c0-2.6 2-4.6 4.5-4.6 1.6 0 3.1.9 4 2.2.9-1.3 2.4-2.2 4-2.2 2.5 0 4.5 2 4.5 4.6 0 4.4-3.9 7.5-8.5 10.9Z" fill="#E9DFD3" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round" opacity="0.5"/>`,
      star: `<path d="M12 3.2l2.6 5.3 5.8.8-4.2 4.1 1 5.8L12 16.5l-5.2 2.7 1-5.8-4.2-4.1 5.8-.8L12 3.2Z" fill="#F4C150" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`,
      clock: `<circle cx="12" cy="13" r="7.5" fill="#FAF3E6" stroke="${INK}" stroke-width="1.9"/><path d="M12 9v4.2l2.8 1.6M9.5 3.5h5M12 3.5v2" stroke="${INK}" stroke-width="1.9" stroke-linecap="round" fill="none"/>`,
      trophy: `<path d="M7 4.5h10v5a5 5 0 0 1-10 0v-5Z" fill="#F4C150" stroke="${INK}" stroke-width="1.8"/><path d="M7 6.5H4.5a2 2 0 0 0 0 4H7M17 6.5h2.5a2 2 0 0 1 0 4H17M12 14.5v3.5M8.5 20h7" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" fill="none"/>`,
      home: `<path d="M4 11.2L12 4.5l8 6.7V19a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19v-7.8Z" fill="#F4B2BE" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/><path d="M9.5 20.5v-5.5a2.5 2.5 0 0 1 5 0v5.5" fill="#FAF3E6" stroke="${INK}" stroke-width="1.8"/><path d="M3 11.5L12 4l9 7.5" stroke="${INK}" stroke-width="2" stroke-linecap="round" fill="none"/>`,
      book: `<path d="M4.5 5.5A2.5 2.5 0 0 1 7 3h11.5v16H7a2.5 2.5 0 0 0-2.5 2V5.5Z" fill="#C9BCE8" stroke="${INK}" stroke-width="1.9" stroke-linejoin="round"/><path d="M7 19h11.5v2H7a2 2 0 0 1 0-4" fill="#FAF3E6" stroke="${INK}" stroke-width="1.7"/><circle cx="12" cy="10.5" r="2.2" fill="#FAF3E6" stroke="${INK}" stroke-width="1.5"/>`,
      shop: `<path d="M4 9.5l1.5-5h13l1.5 5H4Z" fill="#F29FA8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><rect x="5" y="9.5" width="14" height="10.5" rx="1.5" fill="#FAF3E6" stroke="${INK}" stroke-width="1.8"/><path d="M9.5 20v-5.5h5V20M9 9.5v-5M15 9.5v-5" stroke="${INK}" stroke-width="1.6" fill="none"/>`,
      gear: `<circle cx="12" cy="12" r="3.4" fill="#FAF3E6" stroke="${INK}" stroke-width="1.9"/><path d="M12 3.5v2.2M12 18.3v2.2M3.5 12h2.2M18.3 12h2.2M6 6l1.6 1.6M16.4 16.4L18 18M18 6l-1.6 1.6M7.6 16.4L6 18" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/><circle cx="12" cy="12" r="6.6" fill="none" stroke="${INK}" stroke-width="1.7" stroke-dasharray="3.2 2.4"/>`,
      fullscreen: `<path d="M4.5 9V5.5a1 1 0 0 1 1-1H9M15 4.5h3.5a1 1 0 0 1 1 1V9M19.5 15v3.5a1 1 0 0 1-1 1H15M9 19.5H5.5a1 1 0 0 1-1-1V15" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" fill="none"/>`,
      exitFullscreen: `<path d="M9 4.5V8a1 1 0 0 1-1 1H4.5M15 4.5V8a1 1 0 0 0 1 1h3.5M19.5 15H16a1 1 0 0 0-1 1v3.5M4.5 15H8a1 1 0 0 1 1 1v3.5" stroke="${INK}" stroke-width="2.2" stroke-linecap="round" fill="none"/>`,
      hint: `<path d="M12 3.2c-3.3 0-5.8 2.4-5.8 5.5 0 2.1 1.2 3.7 2.4 4.8.5.5.8 1.2.8 1.9v.6h5.2v-.6c0-.7.3-1.4.8-1.9 1.2-1.1 2.4-2.7 2.4-4.8 0-3.1-2.5-5.5-5.8-5.5Z" fill="#F8D568" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M9.6 19.2h4.8M10.4 21.2h3.2" stroke="${INK}" stroke-width="1.9" stroke-linecap="round"/>`,
      restart: `<path d="M18.5 11.5A6.5 6.5 0 1 1 16.4 6.7" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/><path d="M16.5 3.6v3.8h-3.8" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`,
      swipe: `<path d="M5 17L17 5M5 5l12 12" stroke="#D96272" stroke-width="2.6" stroke-linecap="round"/><circle cx="18.5" cy="18.5" r="2.2" fill="#F4C150" stroke="${INK}" stroke-width="1.4"/>`,
      pan: `<path d="M8.5 13V6.8a1.2 1.2 0 0 1 2.4 0V11m0-5.2a1.2 1.2 0 0 1 2.4 0V11m0-4.2a1.2 1.2 0 0 1 2.4 0V12m0-2.5a1.2 1.2 0 0 1 2.4 0v4.8c0 3.3-2.4 5.7-5.7 5.7h-1.2c-2.5 0-4.4-1.6-5.2-4l-1.3-3.6a1.2 1.2 0 0 1 2.1-1.1L8.5 13Z" fill="#F7DEC4" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>`,
      feed: `<path d="M4.5 12.5h15l-1.6 5.5a1.5 1.5 0 0 1-1.4 1H7.5a1.5 1.5 0 0 1-1.4-1l-1.6-5.5Z" fill="#F09AA8" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><ellipse cx="12" cy="12.2" rx="7.5" ry="2.6" fill="#E3AA71" stroke="${INK}" stroke-width="1.7"/><circle cx="10" cy="11.5" r="1.4" fill="#FAF3E6"/><circle cx="13.8" cy="11.8" r="1.4" fill="#FAF3E6"/>`,
      play: `<circle cx="11.5" cy="12" r="7" fill="#9BCBF0" stroke="${INK}" stroke-width="1.9"/><path d="M6.2 9.5c3.2-1.8 7.5-1.8 10.6 0M5.2 13.5c3.8-1.5 8.5-1.5 12.3 0M17.5 16.5c1.8 1.2 3.2.8 3.5-.6" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`,
      sleep: `<path d="M16.8 14.8A6.8 6.8 0 0 1 9.2 7.2a6.8 6.8 0 1 0 7.6 7.6Z" fill="#F6D77B" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M15.5 5.5h3l-3 3.2h3" fill="none" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>`,
      sun: `<circle cx="12" cy="12" r="4.5" fill="#F6D063" stroke="${INK}" stroke-width="1.8"/><path d="M12 3.5v2M12 18.5v2M3.5 12h2M18.5 12h2M6 6l1.5 1.5M16.5 16.5L18 18M18 6l-1.5 1.5M7.5 16.5L6 18" stroke="${INK}" stroke-width="1.8" stroke-linecap="round"/>`,
      groom: `<circle cx="9.5" cy="13.5" r="5" fill="#BCE6F5" stroke="${INK}" stroke-width="1.8"/><circle cx="16.5" cy="8.5" r="3" fill="#DCF4FC" stroke="${INK}" stroke-width="1.7"/><circle cx="16" cy="15.5" r="2" fill="#FFFFFF" stroke="${INK}" stroke-width="1.5"/><path d="M7.5 11.8c.6-.8 1.5-1.2 2.4-1" stroke="#FFFFFF" stroke-width="1.5" stroke-linecap="round" fill="none"/>`,
      hunger: `<path d="M4.5 12.5c2.2-3.5 7.4-3.5 10.4 0-3 3.5-8.2 3.5-10.4 0Z" fill="#E89A63" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/><polygon points="14.5,12.5 19.5,8.5 19,16.5" fill="#D97E45" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/><circle cx="8" cy="12" r="1.1" fill="${INK}"/>`,
      energy: `<polygon points="13.5,3 6.2,13 11.5,13 10.5,21 17.8,11 12.5,11" fill="#F6CF5E" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/>`,
      envSpring: `<circle cx="12" cy="12" r="2.6" fill="#F6D063"/><circle cx="12" cy="7.2" r="2.8" fill="#F4A8BD" stroke="${INK}" stroke-width="1.3"/><circle cx="16.4" cy="10.4" r="2.8" fill="#F4A8BD" stroke="${INK}" stroke-width="1.3"/><circle cx="14.7" cy="15.6" r="2.8" fill="#F4A8BD" stroke="${INK}" stroke-width="1.3"/><circle cx="9.3" cy="15.6" r="2.8" fill="#F4A8BD" stroke="${INK}" stroke-width="1.3"/><circle cx="7.6" cy="10.4" r="2.8" fill="#F4A8BD" stroke="${INK}" stroke-width="1.3"/><circle cx="12" cy="12" r="2.3" fill="#F6D063" stroke="${INK}" stroke-width="1.3"/>`,
      envNight: `<path d="M16.2 14.5A6.3 6.3 0 0 1 9.5 7.8a6.3 6.3 0 1 0 6.7 6.7Z" fill="#F6DC84" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/><circle cx="16.5" cy="7" r="1.3" fill="#F6DC84"/>`,
      envJapan: `<path d="M4 7.5q8 2 16 0M6 11h12M7.5 8.5V19M16.5 8.5V19" stroke="#D95B50" stroke-width="2.4" stroke-linecap="round" fill="none"/>`,
      envPark: `<path d="M5 12l7-5.5L19 12v7H5v-7Z" fill="#9FD49C" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/><path d="M10 19v-4.5h4V19" fill="#FAF3E6" stroke="${INK}" stroke-width="1.5"/>`,
      envWinter: `<path d="M12 4v16M4 12h16M6.5 6.5l11 11M17.5 6.5l-11 11" stroke="#6BA8D9" stroke-width="2" stroke-linecap="round"/><circle cx="12" cy="12" r="2.2" fill="#E3F4FF" stroke="#6BA8D9" stroke-width="1.5"/>`,
      lock: `<rect x="6" y="10.5" width="12" height="9" rx="2.5" fill="#F0CFA0" stroke="${INK}" stroke-width="1.8"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5" fill="none" stroke="${INK}" stroke-width="1.8"/><circle cx="12" cy="14.8" r="1.4" fill="${INK}"/>`,
      ribbon: `<path d="M12 12L5.5 8.5c-.8 2-.8 5 0 7L12 12Zm0 0l6.5-3.5c.8 2 .8 5 0 7L12 12Z" fill="#F294AC" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/><circle cx="12" cy="12" r="2.2" fill="#FFD1DC" stroke="${INK}" stroke-width="1.6"/>`,
      catFace: `<path d="M5.5 11.5L5 5.5l4.2 2.8a7.4 7.4 0 0 1 5.6 0L19 5.5l-.5 6a6.8 6.8 0 0 1-13 0Z" fill="#F6B574" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="9.2" cy="12.2" r="1.1" fill="${INK}"/><circle cx="14.8" cy="12.2" r="1.1" fill="${INK}"/><path d="M10.8 14.3q1.2 1 2.4 0" fill="none" stroke="${INK}" stroke-width="1.4" stroke-linecap="round"/>`,
      cafe: `<path d="M5 10h11v6a4.5 4.5 0 0 1-4.5 4.5h-2A4.5 4.5 0 0 1 5 16v-6Z" fill="#FAF3E6" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M16 11.5h2a2 2 0 0 1 0 4h-2" fill="none" stroke="${INK}" stroke-width="1.8"/><path d="M8.5 7c0-1.4 1.2-1.8 1.2-3M12 7c0-1.4 1.2-1.8 1.2-3" fill="none" stroke="#C8894E" stroke-width="1.7" stroke-linecap="round"/>`,
      coin: `<circle cx="12" cy="12" r="8.2" fill="#F4C752" stroke="${INK}" stroke-width="1.9"/><circle cx="12" cy="12" r="5.5" fill="none" stroke="#C98E26" stroke-width="1.3"/><path d="M9.5 12c1.2-2 3.8-2 5 0-1.2 2-3.8 2-5 0Z" fill="#FAF3E6" stroke="${INK}" stroke-width="1.2"/>`,
      camera: `<rect x="3.5" y="7" width="17" height="12.5" rx="3" fill="#B8D8EE" stroke="${INK}" stroke-width="1.8"/><path d="M8.2 7l1.3-2.5h5L15.8 7" fill="#FAF3E6" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="13.2" r="3.4" fill="#FAF3E6" stroke="${INK}" stroke-width="1.8"/><circle cx="12" cy="13.2" r="1.5" fill="#5D8EB5"/>`,
      treat: `<path d="M5 12c2.5-3.8 8-3.8 10.5 0-2.5 3.8-8 3.8-10.5 0Z" fill="#E8B06E" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><polygon points="15,12 20,8.5 19.5,15.5" fill="#D49552" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="8.5" cy="11.5" r="1.1" fill="${INK}"/>`,
      edit: `<path d="M4.5 19.5l3.6-.8L18.4 8.4a1.8 1.8 0 0 0-2.6-2.6L5.5 16.1l-1 3.4Z" fill="#F4C752" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><path d="M14.2 7.2l2.6 2.6" stroke="${INK}" stroke-width="1.7"/>`,
      cake: `<path d="M4.5 13h15v6.5a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5V13Z" fill="#F6DFA4" stroke="${INK}" stroke-width="1.8"/><path d="M4.5 13c0-2.5 3-4.5 7.5-4.5s7.5 2 7.5 4.5H4.5Z" fill="#F2A5BD" stroke="${INK}" stroke-width="1.8" stroke-linejoin="round"/><circle cx="12" cy="7.2" r="2.2" fill="#E35D74" stroke="${INK}" stroke-width="1.5"/>`,
      wand: `<path d="M4.5 19.5L15 9" stroke="#B87942" stroke-width="2.4" stroke-linecap="round"/><path d="M15 9c2.5-3.5 5.5-4.5 5.5-1.5S17.5 11.5 15 9Z" fill="#F29CB4" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`,
      mouseToy: `<ellipse cx="11.5" cy="13.5" rx="6.5" ry="4.5" fill="#C4C0CE" stroke="${INK}" stroke-width="1.8"/><circle cx="7.5" cy="9.5" r="2.3" fill="#F0B6C6" stroke="${INK}" stroke-width="1.6"/><path d="M18 13.5c2 0 3 1.5 2 3" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round"/>`,
      flask: `<path d="M9 3.5h6M9.5 3.5v6.5L5.5 17.2A2.5 2.5 0 0 0 7.7 20.5h8.6a2.5 2.5 0 0 0 2.2-3.3L14.5 10V3.5" fill="#E3F4FC" stroke="${INK}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/><path d="M7 15h10l1.2 2.4a1.4 1.4 0 0 1-1.3 2H7.1a1.4 1.4 0 0 1-1.3-2L7 15Z" fill="#70BBE8"/>`,
      undo: `<path d="M7.5 9.5H15a4.5 4.5 0 1 1 0 9H10" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/><path d="M10 6.5L6.5 9.5 10 12.5" fill="none" stroke="${INK}" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/>`
    };
    const inner = map[name] || map.paw;
    return `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${inner}</svg>`;
  }

  /* ========================================================================
     2. WEARABLE ACCESSORIES (17 Items across 4 Combinable Slots)
     ======================================================================== */
  function renderBackAccessory(accId) {
    if (!accId) return '';
    switch (accId) {
      case 'angel_wings':
        return `<g class="acc-layer acc-back acc-wings">
          <path d="M55 128 C22 108, 12 132, 26 146 C18 156, 34 166, 56 154 Z" fill="#FFFDF8" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
          <path d="M32 132 C40 135, 46 139, 52 142" stroke="#D5E4F0" stroke-width="2.8" fill="none" stroke-linecap="round"/>
          <path d="M145 128 C178 108, 188 132, 174 146 C182 156, 166 166, 144 154 Z" fill="#FFFDF8" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
          <path d="M168 132 C160 135, 154 139, 148 142" stroke="#D5E4F0" stroke-width="2.8" fill="none" stroke-linecap="round"/>
        </g>`;
      case 'fairy_wings':
        return `<g class="acc-layer acc-back acc-wings">
          <path d="M56 124 C16 92, 8 128, 34 146 C18 158, 32 174, 58 156 Z" fill="#F5C4D8" fill-opacity="0.92" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
          <circle cx="34" cy="128" r="4.8" fill="#F8E29B"/>
          <path d="M144 124 C184 92, 192 128, 166 146 C182 158, 168 174, 142 156 Z" fill="#BEE3F2" fill-opacity="0.92" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
          <circle cx="166" cy="128" r="4.8" fill="#F8E29B"/>
        </g>`;
      case 'hero_cape':
        return `<g class="acc-layer acc-back">
          <path d="M58 124 L30 176 Q100 186 170 176 L142 124 Z" fill="#E36D7E" stroke="${INK}" stroke-width="3.8" stroke-linejoin="round"/>
          <path d="M62 128 L44 170 Q100 178 156 170 L138 128 Z" fill="#EE8796"/>
          <polygon points="100,148 104,158 115,158 106,164 109,174 100,168 91,174 94,164 85,158 96,158" fill="#F6D26B" stroke="${INK}" stroke-width="2"/>
        </g>`;
      case 'bee_costume':
        return `<g class="acc-layer acc-back acc-wings">
          <ellipse cx="44" cy="126" rx="18" ry="12" transform="rotate(-22 44 126)" fill="#E3F2F8" stroke="${INK}" stroke-width="3.4"/>
          <ellipse cx="156" cy="126" rx="18" ry="12" transform="rotate(22 156 126)" fill="#E3F2F8" stroke="${INK}" stroke-width="3.4"/>
        </g>`;
      default: return '';
    }
  }

  function renderBodyCostumeOverlay(accId) {
    if (accId === 'bee_costume') {
      return `<g class="acc-layer acc-costume-body">
        <path d="M59 138 Q100 124 141 138 L146 168 Q100 180 54 168 Z" fill="#F6D05C" stroke="${INK}" stroke-width="3.4"/>
        <path d="M57 148 Q100 156 143 148" stroke="${INK}" stroke-width="6.5" fill="none"/>
        <path d="M55 162 Q100 170 145 162" stroke="${INK}" stroke-width="6" fill="none"/>
      </g>`;
    }
    return '';
  }

  function renderNeckAccessory(accId) {
    if (!accId) return '';
    switch (accId) {
      case 'bell_collar':
        return `<g class="acc-layer acc-neck">
          <path d="M66 124 Q100 140 134 124" fill="none" stroke="${INK}" stroke-width="12" stroke-linecap="round"/>
          <path d="M66 124 Q100 140 134 124" fill="none" stroke="#E87A88" stroke-width="7.2" stroke-linecap="round"/>
          <circle cx="100" cy="136" r="9.2" fill="#F4C752" stroke="${INK}" stroke-width="3.1"/>
          <circle cx="100" cy="138" r="2.1" fill="${INK}"/>
          <line x1="94" y1="138" x2="106" y2="138" stroke="${INK}" stroke-width="2"/>
        </g>`;
      case 'pearl_collar':
        return `<g class="acc-layer acc-neck">${[70,80,90,100,110,120,130].map((x, idx) => {
          const y = 125 + Math.sin((idx / 6) * Math.PI) * 11;
          return `<circle cx="${x}" cy="${y.toFixed(1)}" r="5.4" fill="#FFFDF8" stroke="${INK}" stroke-width="2.5"/><circle cx="${x-1.5}" cy="${(y-1.5).toFixed(1)}" r="1.4" fill="#F4CAD8"/>`;
        }).join('')}</g>`;
      case 'cozy_scarf':
        return `<g class="acc-layer acc-neck">
          <path d="M62 122 Q100 142 138 122 Q142 134 134 139 Q100 154 66 139 Q58 134 62 122 Z" fill="#EC9AB0" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
          <path d="M116 134 L126 164 L110 166 L104 138 Z" fill="#DE839C" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
          <line x1="76" y1="130" x2="80" y2="141" stroke="#FADBE4" stroke-width="2.8" stroke-linecap="round"/>
          <line x1="94" y1="134" x2="96" y2="145" stroke="#FADBE4" stroke-width="2.8" stroke-linecap="round"/>
        </g>`;
      case 'rainbow_scarf':
        return `<g class="acc-layer acc-neck">
          <path d="M62 122 Q100 142 138 122 Q142 134 134 139 Q100 154 66 139 Q58 134 62 122 Z" fill="#F5DA82" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
          <path d="M72 128 L76 142" stroke="#E88496" stroke-width="5.5"/>
          <path d="M88 133 L90 146" stroke="#8BC994" stroke-width="5.5"/>
          <path d="M104 133 L104 146" stroke="#84BCE3" stroke-width="5.5"/>
          <path d="M120 129 L118 142" stroke="#BDAEE3" stroke-width="5.5"/>
          <path d="M118 135 L128 164 L112 166 L106 139 Z" fill="#84BCE3" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
        </g>`;
      default: return '';
    }
  }

  function renderFaceAccessory(accId) {
    if (!accId) return '';
    switch (accId) {
      case 'heart_glasses':
        return `<g class="acc-layer acc-face">
          <path d="M74 92 C74 84, 62 84, 62 93 C62 100, 74 106, 74 106 C74 106, 86 100, 86 93 C86 84, 74 84, 74 92 Z" fill="#EE829E" fill-opacity="0.62" stroke="${INK}" stroke-width="3.1"/>
          <path d="M126 92 C126 84, 114 84, 114 93 C114 100, 126 106, 126 106 C126 106, 138 100, 138 93 C138 84, 126 84, 126 92 Z" fill="#EE829E" fill-opacity="0.62" stroke="${INK}" stroke-width="3.1"/>
          <line x1="86" y1="94" x2="114" y2="94" stroke="${INK}" stroke-width="3.1"/>
        </g>`;
      case 'cool_shades':
        return `<g class="acc-layer acc-face">
          <rect x="57" y="84" width="36" height="22" rx="7" fill="#2E2638" stroke="${INK}" stroke-width="3.1"/>
          <rect x="107" y="84" width="36" height="22" rx="7" fill="#2E2638" stroke="${INK}" stroke-width="3.1"/>
          <line x1="93" y1="92" x2="107" y2="92" stroke="${INK}" stroke-width="3.3"/>
          <line x1="64" y1="90" x2="72" y2="100" stroke="#FFF" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>
          <line x1="114" y1="90" x2="122" y2="100" stroke="#FFF" stroke-width="2.5" stroke-linecap="round" opacity="0.6"/>
        </g>`;
      case 'round_glasses':
        return `<g class="acc-layer acc-face">
          <circle cx="74" cy="95" r="15" fill="#E3F2FA" fill-opacity="0.34" stroke="#A67C46" stroke-width="3.4"/>
          <circle cx="126" cy="95" r="15" fill="#E3F2FA" fill-opacity="0.34" stroke="#A67C46" stroke-width="3.4"/>
          <path d="M89 95 Q100 90 111 95" fill="none" stroke="#A67C46" stroke-width="3.2"/>
        </g>`;
      default: return '';
    }
  }

  function renderHeadAccessory(accId) {
    if (!accId) return '';
    switch (accId) {
      case 'straw_hat':
        return `<g class="acc-layer acc-head">
          <ellipse cx="100" cy="52" rx="54" ry="12" fill="#F0D48C" stroke="${INK}" stroke-width="3.6"/>
          <path d="M70 50 C70 24, 130 24, 130 50 Z" fill="#F5DFA4" stroke="${INK}" stroke-width="3.6"/>
          <path d="M71 45 Q100 53 129 45" fill="none" stroke="#E87E98" stroke-width="6"/>
          <circle cx="124" cy="45" r="4.8" fill="#E87E98" stroke="${INK}" stroke-width="2.2"/>
        </g>`;
      case 'wizard_hat':
        return `<g class="acc-layer acc-head">
          <ellipse cx="100" cy="54" rx="50" ry="11" fill="#745EB5" stroke="${INK}" stroke-width="3.6"/>
          <path d="M68 52 L98 10 L132 52 Z" fill="#8B73CE" stroke="${INK}" stroke-width="3.6" stroke-linejoin="round"/>
          <path d="M74 47 Q100 54 126 47" fill="none" stroke="#F4CA5E" stroke-width="5"/>
          <polygon points="98,27 101,34 108,34 102,38 104,45 98,41 92,45 94,38 88,34 95,34" fill="#F8DC7A"/>
        </g>`;
      case 'pink_bow':
        return `<g class="acc-layer acc-head">
          <path d="M100 54 L76 40 Q70 54 78 64 Z" fill="#EE88A8" stroke="${INK}" stroke-width="3.3" stroke-linejoin="round"/>
          <path d="M100 54 L124 40 Q130 54 122 64 Z" fill="#EE88A8" stroke="${INK}" stroke-width="3.3" stroke-linejoin="round"/>
          <circle cx="100" cy="54" r="7.2" fill="#F7B8CC" stroke="${INK}" stroke-width="3.1"/>
        </g>`;
      case 'star_bow':
        return `<g class="acc-layer acc-head">
          <path d="M100 53 L74 38 Q68 53 76 64 Z" fill="#B68CE0" stroke="${INK}" stroke-width="3.3" stroke-linejoin="round"/>
          <path d="M100 53 L126 38 Q132 53 124 64 Z" fill="#B68CE0" stroke="${INK}" stroke-width="3.3" stroke-linejoin="round"/>
          <polygon points="100,44 103,50 110,50 105,54 107,61 100,57 93,61 95,54 90,50 97,50" fill="#F8D86B" stroke="${INK}" stroke-width="2.3"/>
        </g>`;
      case 'gold_crown':
        return `<g class="acc-layer acc-head">
          <path d="M72 52 L68 24 L86 38 L100 18 L114 38 L132 24 L128 52 Z" fill="#F4C752" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
          <circle cx="100" cy="40" r="4.4" fill="#E36888" stroke="${INK}" stroke-width="2"/>
          <circle cx="83" cy="43" r="3.1" fill="#70BBE8" stroke="${INK}" stroke-width="1.8"/>
          <circle cx="117" cy="43" r="3.1" fill="#70BBE8" stroke="${INK}" stroke-width="1.8"/>
        </g>`;
      case 'flower_crown':
        return `<g class="acc-layer acc-head">
          <path d="M66 54 Q100 44 134 54" fill="none" stroke="#6EAB74" stroke-width="5.8" stroke-linecap="round"/>
          <g transform="translate(74,50)"><circle r="7.8" fill="#F4B2C8" stroke="${INK}" stroke-width="2.4"/><circle r="3.1" fill="#F6D568"/></g>
          <g transform="translate(100,45)"><circle r="9.2" fill="#FFFDF8" stroke="${INK}" stroke-width="2.4"/><circle r="3.6" fill="#F2BE46"/></g>
          <g transform="translate(126,50)"><circle r="7.8" fill="#C4B6E8" stroke="${INK}" stroke-width="2.4"/><circle r="3.1" fill="#F6D568"/></g>
        </g>`;
      default: return '';
    }
  }

  /* ========================================================================
     3. 12 INDIVIDUALLY CHARACTERIZED CATS — UNIQUE FACES, EYES & SILHOUETTES!
     ======================================================================== */
  function renderDistinctEyes(cat, mood) {
    const p = cat.palette;
    if (mood === 'sleeping') {
      return `
        <path d="M65 96 Q75 103 85 96" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
        <path d="M115 96 Q125 103 135 96" fill="none" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>`;
    }
    if (mood === 'happy' || mood === 'purr' || mood === 'victory' || mood === 'playing' || mood === 'cuddle' || mood === 'stretching') {
      // Even happy eyes vary subtly by character!
      if (cat.id === 'siam' || cat.id === 'snowball') {
        return `
          <path d="M65 97 Q75 88 85 97" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>
          <path d="M63 94 L60 91 M137 94 L140 91" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
          <path d="M115 97 Q125 88 135 97" fill="none" stroke="${INK}" stroke-width="3.6" stroke-linecap="round"/>`;
      }
      return `
        <path d="M66 97 Q75 87 84 97" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>
        <path d="M116 97 Q125 87 134 97" fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
    }

    // INDIVIDUAL CHARACTER EYES IN IDLE / GROOMING / EATING!
    switch (cat.id) {
      case 'shadow':
        // Huge glowing golden saucer eyes with expressive cat slit pupils!
        return `<g class="cat-eyes-open">
          <circle cx="74" cy="94" r="12.5" fill="${INK}"/><circle cx="74" cy="94" r="10.2" fill="#F6C84C"/>
          <ellipse cx="74" cy="94" rx="3.4" ry="8.4" fill="#231610"/>
          <circle cx="70" cy="89.5" r="3.4" fill="#FFF"/>
          <circle cx="126" cy="94" r="12.5" fill="${INK}"/><circle cx="126" cy="94" r="10.2" fill="#F6C84C"/>
          <ellipse cx="126" cy="94" rx="3.4" ry="8.4" fill="#231610"/>
          <circle cx="122" cy="89.5" r="3.4" fill="#FFF"/>
        </g>`;
      case 'snowball':
        // Dreamy doll eyes with delicate curved eyelashes!
        return `<g class="cat-eyes-open">
          <ellipse cx="75" cy="96" rx="10" ry="9.5" fill="${INK}"/><ellipse cx="75" cy="97" rx="8" ry="7.8" fill="#7AC4F0"/>
          <circle cx="75" cy="97.5" r="4.5" fill="#231610"/><circle cx="71.5" cy="92.5" r="3.2" fill="#FFF"/>
          <path d="M65 90 L61 87 M67 87 L64 84" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
          <ellipse cx="125" cy="96" rx="10" ry="9.5" fill="${INK}"/><ellipse cx="125" cy="97" rx="8" ry="7.8" fill="#7AC4F0"/>
          <circle cx="125" cy="97.5" r="4.5" fill="#231610"/><circle cx="121.5" cy="92.5" r="3.2" fill="#FFF"/>
          <path d="M135 90 L139 87 M133 87 L136 84" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>
        </g>`;
      case 'earl':
        // Dignified half-lidded gentleman amber eyes!
        return `<g class="cat-eyes-open">
          <circle cx="75" cy="96" r="9.5" fill="${INK}"/><circle cx="75" cy="96" r="7.6" fill="#E6A142"/>
          <circle cx="75" cy="97" r="4.2" fill="#231610"/><circle cx="72" cy="94" r="2.2" fill="#FFF"/>
          <path d="M63 91 L87 92.5" stroke="${p.body}" stroke-width="6.5"/><path d="M64 91.5 Q75 93 86 92" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
          <circle cx="125" cy="96" r="9.5" fill="${INK}"/><circle cx="125" cy="96" r="7.6" fill="#E6A142"/>
          <circle cx="125" cy="97" r="4.2" fill="#231610"/><circle cx="122" cy="94" r="2.2" fill="#FFF"/>
          <path d="M113 92.5 L137 91" stroke="${p.body}" stroke-width="6.5"/><path d="M114 92 Q125 93 136 91.5" stroke="${INK}" stroke-width="3.2" fill="none" stroke-linecap="round"/>
        </g>`;
      case 'siam':
        // Sleek tilted almond sapphire eyes!
        return `<g class="cat-eyes-open">
          <ellipse cx="75" cy="95" rx="11" ry="8" transform="rotate(11 75 95)" fill="${INK}"/>
          <ellipse cx="75" cy="95" rx="8.8" ry="6.2" transform="rotate(11 75 95)" fill="#58C1F5"/>
          <ellipse cx="75" cy="95" rx="3.8" ry="5.2" fill="#1F2438"/><circle cx="71.5" cy="92.5" r="2.6" fill="#FFF"/>
          <ellipse cx="125" cy="95" rx="11" ry="8" transform="rotate(-11 125 95)" fill="${INK}"/>
          <ellipse cx="125" cy="95" rx="8.8" ry="6.2" transform="rotate(-11 125 95)" fill="#58C1F5"/>
          <ellipse cx="125" cy="95" rx="3.8" ry="5.2" fill="#1F2438"/><circle cx="121.5" cy="92.5" r="2.6" fill="#FFF"/>
        </g>`;
      case 'thor':
        // Bold determined golden eyes with expressive fluffy brows!
        return `<g class="cat-eyes-open">
          <circle cx="75" cy="96" r="9.5" fill="${INK}"/><circle cx="75" cy="96" r="7.6" fill="#E3AA35"/>
          <circle cx="75" cy="96" r="4.5" fill="#231610"/><circle cx="72" cy="92.5" r="2.6" fill="#FFF"/>
          <path d="M64 84 L85 88" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
          <circle cx="125" cy="96" r="9.5" fill="${INK}"/><circle cx="125" cy="96" r="7.6" fill="#E3AA35"/>
          <circle cx="125" cy="96" r="4.5" fill="#231610"/><circle cx="122" cy="92.5" r="2.6" fill="#FFF"/>
          <path d="M136 84 L115 88" stroke="${INK}" stroke-width="3.8" stroke-linecap="round"/>
        </g>`;
      case 'sakura':
        // Star-sparkle violet fantasy eyes!
        return `<g class="cat-eyes-open">
          <ellipse cx="75" cy="95" rx="10" ry="11" fill="${INK}"/><ellipse cx="75" cy="96" rx="8" ry="9" fill="#9E57D4"/>
          <polygon points="75,91 76.5,95 80.5,96 76.5,97 75,101 73.5,97 69.5,96 73.5,95" fill="#FFF4C2"/>
          <circle cx="71" cy="90.5" r="2.5" fill="#FFF"/>
          <ellipse cx="125" cy="95" rx="10" ry="11" fill="${INK}"/><ellipse cx="125" cy="96" rx="8" ry="9" fill="#9E57D4"/>
          <polygon points="125,91 126.5,95 130.5,96 126.5,97 125,101 123.5,97 119.5,96 123.5,95" fill="#FFF4C2"/>
          <circle cx="121" cy="90.5" r="2.5" fill="#FFF"/>
        </g>`;
      case 'nebula':
        // Luminous cyan cosmic ring eyes!
        return `<g class="cat-eyes-open">
          <circle cx="75" cy="95" r="10.5" fill="#1A1233"/><circle cx="75" cy="95" r="8.2" fill="#4FD4E8"/>
          <circle cx="75" cy="95" r="5" fill="#221647"/><circle cx="71.5" cy="91" r="2.8" fill="#FFF"/>
          <circle cx="78.5" cy="98" r="1.4" fill="#FFE885"/>
          <circle cx="125" cy="95" r="10.5" fill="#1A1233"/><circle cx="125" cy="95" r="8.2" fill="#4FD4E8"/>
          <circle cx="125" cy="95" r="5" fill="#221647"/><circle cx="121.5" cy="91" r="2.8" fill="#FFF"/>
          <circle cx="128.5" cy="98" r="1.4" fill="#FFE885"/>
        </g>`;
      case 'biscuit':
        // Extra-wide sweet button-round caramel eyes!
        return `<g class="cat-eyes-open">
          <circle cx="74" cy="97" r="10.8" fill="${INK}"/><circle cx="74" cy="97" r="8.6" fill="#C97B36"/>
          <circle cx="74" cy="97" r="5.6" fill="#24150E"/><circle cx="70.5" cy="92.5" r="3.4" fill="#FFF"/>
          <circle cx="78" cy="100.5" r="1.5" fill="#FFF"/>
          <circle cx="126" cy="97" r="10.8" fill="${INK}"/><circle cx="126" cy="97" r="8.6" fill="#C97B36"/>
          <circle cx="126" cy="97" r="5.6" fill="#24150E"/><circle cx="122.5" cy="92.5" r="3.4" fill="#FFF"/>
          <circle cx="130" cy="100.5" r="1.5" fill="#FFF"/>
        </g>`;
      default:
        // Warm kawaii storybook eyes (Mochi, Patches, Jeeves, Cloud)
        return `<g class="cat-eyes-open">
          <ellipse cx="75" cy="95" rx="9.5" ry="10.5" fill="${INK}"/>
          <ellipse cx="75" cy="96" rx="7.5" ry="8.5" fill="${p.eye}"/>
          <circle cx="75" cy="96" r="4.8" fill="#22140D"/>
          <circle cx="71.5" cy="91.5" r="3.1" fill="#FFFFFF"/>
          <circle cx="78.5" cy="99" r="1.4" fill="#FFFFFF"/>
          <ellipse cx="125" cy="95" rx="9.5" ry="10.5" fill="${INK}"/>
          <ellipse cx="125" cy="96" rx="7.5" ry="8.5" fill="${p.eye}"/>
          <circle cx="125" cy="96" r="4.8" fill="#22140D"/>
          <circle cx="121.5" cy="91.5" r="3.1" fill="#FFFFFF"/>
          <circle cx="128.5" cy="99" r="1.4" fill="#FFFFFF"/>
        </g>`;
    }
  }

  function renderDistinctMouth(cat, mood) {
    if (mood === 'eating') {
      return `<ellipse cx="100" cy="111" rx="8" ry="6.5" fill="#EC7A96" stroke="${INK}" stroke-width="2.8" class="cat-mouth-chomp"/>`;
    }
    if (mood === 'sleeping') {
      return `<path d="M95 108 Q100 112 105 108" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>`;
    }
    if (mood === 'meowing') {
      return `
        <path d="M91 105 Q95.5 110 100 106 Q104.5 110 109 105" fill="none" stroke="${INK}" stroke-width="2.8" stroke-linecap="round"/>
        <ellipse cx="100" cy="112" rx="6.2" ry="7.2" fill="#EC7A96" stroke="${INK}" stroke-width="2.4"/>`;
    }
    if (mood === 'happy' || mood === 'victory' || mood === 'playing' || mood === 'cuddle' || mood === 'trick_paw' || mood === 'trick_spin' || cat.id === 'patches') {
      // Patches has a signature cute pink blep tongue even in idle!
      return `
        <path d="M91 106 Q95.5 112 100 107 Q104.5 112 109 106" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
        <path d="M95.5 109 Q100 117.5 104.5 109 Z" fill="#F0829E" stroke="${INK}" stroke-width="2.1"/>`;
    }
    if (cat.id === 'shadow') {
      // Mischievous tiny cat fang peek!
      return `
        <path d="M91 106 Q95.5 112 100 107 Q104.5 112 109 106" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
        <polygon points="104.5,108 107,113.5 109,107.5" fill="#FFFFFF" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
    }
    if (cat.id === 'earl' || cat.id === 'thor') {
      // Broad dignified muzzle grin
      return `<path d="M89 108 Q94.5 113 100 108 Q105.5 113 111 108" fill="none" stroke="${INK}" stroke-width="3.2" stroke-linecap="round"/>`;
    }
    return `<path d="M91 106 Q95.5 112 100 107 Q104.5 112 109 106" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
  }

  function renderCatSVG(catId, options = {}) {
    const cat = getCatData(catId);
    const p = cat.palette;
    const mood = options.mood || 'idle';
    const acc = options.accessories || {};
    const uid = `cat_${cat.id}_${Math.random().toString(36).slice(2, 7)}`;

    const isGalaxy = cat.pattern === 'galaxy';
    const isFold = cat.pattern === 'fold';
    const isMaine = cat.pattern === 'mainecoon';
    const isPersian = cat.pattern === 'persian' || cat.pattern === 'ragdoll';
    const isSleek = cat.id === 'siam';
    const isPlump = cat.id === 'mochi' || cat.id === 'earl' || cat.id === 'biscuit';

    const bodyFill = isGalaxy ? `url(#${uid}_gal)` : p.body;

    // Ears varied by breed
    let earsSVG = '';
    if (isFold) {
      earsSVG = `
        <path d="M53 79 Q49 52 74 56 Q68 68 62 77 Z" fill="${bodyFill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
        <path d="M147 79 Q151 52 126 56 Q132 68 138 77 Z" fill="${bodyFill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`;
    } else if (isSleek) {
      // Tall pointed elegant Siamese ears!
      earsSVG = `
        <g class="cat-ear-l">
          <path d="M58 76 L46 30 Q68 38 84 60 Z" fill="${p.secondary}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M61 69 L53 42 Q67 48 76 61 Z" fill="${p.earInner}"/>
        </g>
        <g class="cat-ear-r">
          <path d="M142 76 L154 30 Q132 38 116 60 Z" fill="${p.secondary}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M139 69 L147 42 Q133 48 124 61 Z" fill="${p.earInner}"/>
        </g>`;
    } else {
      const earColorL = cat.pattern === 'ragdoll' ? p.secondary : (cat.pattern === 'calico' ? p.stripe : bodyFill);
      const earColorR = cat.pattern === 'ragdoll' ? p.secondary : (cat.pattern === 'calico' ? p.secondary : bodyFill);
      earsSVG = `
        <g class="cat-ear-l">
          <path d="M55 78 L50 38 Q68 42 84 62 Z" fill="${earColorL}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M59 71 L56 48 Q67 52 76 63 Z" fill="${p.earInner}"/>
          ${isMaine ? `<path d="M50 38 L44 26 L56 34 Z" fill="${p.stripe}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` : ''}
        </g>
        <g class="cat-ear-r">
          <path d="M145 78 L150 38 Q132 42 116 62 Z" fill="${earColorR}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <path d="M141 71 L144 48 Q133 52 124 63 Z" fill="${p.earInner}"/>
          ${isMaine ? `<path d="M150 38 L156 26 L144 34 Z" fill="${p.stripe}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` : ''}
        </g>`;
    }

    // Breed-specific markings & character motifs
    let markingsSVG = '';
    if (cat.pattern === 'puma') {
      // PUMA: Deep velvety jet-black fur with subtle midnight-indigo sheen, soft fur tufts & expressive muzzle!
      markingsSVG = `
        <path d="M68 62 Q100 52 132 62" fill="none" stroke="#46405C" stroke-width="4.2" stroke-linecap="round" opacity="0.65"/>
        <path d="M62 74 Q74 68 84 72 M138 74 Q126 68 116 72" fill="none" stroke="#3F3952" stroke-width="3" stroke-linecap="round" opacity="0.72"/>
        <!-- Soft chest & cheek fur texture strokes so Puma is rich, never a flat black blob! -->
        <path d="M51 94 L59 95 M52 103 L60 102 M149 94 L141 95 M148 103 L140 102" stroke="#4A4361" stroke-width="2.6" stroke-linecap="round"/>
        <ellipse cx="100" cy="110" rx="20" ry="12" fill="#2E293C" opacity="0.88"/>
        <path d="M90 144 Q100 151 110 144 M93 154 Q100 159 107 154" fill="none" stroke="#47415C" stroke-width="2.6" stroke-linecap="round" opacity="0.65"/>`;
    } else if (cat.pattern === 'tabby' || cat.pattern === 'mainecoon' || cat.pattern === 'fold') {
      markingsSVG = `
        <path d="M94 56 L92 67 M100 55 L100 68 M106 56 L108 67" stroke="${p.stripe}" stroke-width="4.2" stroke-linecap="round"/>
        <path d="M54 90 L63 92 M55 100 L64 100 M146 90 L137 92 M145 100 L136 100" stroke="${p.stripe}" stroke-width="3.6" stroke-linecap="round"/>
        <ellipse cx="100" cy="110" rx="22" ry="15" fill="${p.secondary}" opacity="0.92"/>`;
    } else if (cat.pattern === 'siamese') {
      markingsSVG = `<ellipse cx="100" cy="98" rx="34" ry="22" fill="${p.secondary}" opacity="0.9"/>`;
    } else if (cat.pattern === 'calico') {
      markingsSVG = `
        <path d="M52 76 Q66 56 88 64 Q80 86 58 92 Z" fill="${p.secondary}"/>
        <path d="M148 76 Q134 56 114 62 Q122 86 144 90 Z" fill="${p.stripe}"/>`;
    } else if (cat.pattern === 'tuxedo') {
      markingsSVG = `
        <path d="M74 114 Q100 94 126 114 Q118 128 100 128 Q82 128 74 114 Z" fill="${p.secondary}"/>
        <!-- Signature Jeeves tiny bowtie on chest! -->
        <g transform="translate(100,136)">
          <polygon points="0,0 -11,-6 -11,6" fill="#E3687A" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
          <polygon points="0,0 11,-6 11,6" fill="#E3687A" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>
          <circle r="3.4" fill="#F294A4" stroke="${INK}" stroke-width="2"/>
        </g>`;
    } else if (cat.pattern === 'ragdoll') {
      markingsSVG = `
        <path d="M54 84 Q70 60 95 66 Q80 94 62 104 Z" fill="${p.secondary}" opacity="0.8"/>
        <path d="M146 84 Q130 60 105 66 Q120 94 138 104 Z" fill="${p.secondary}" opacity="0.8"/>`;
    } else if (cat.pattern === 'sakura') {
      markingsSVG = `
        <g transform="translate(100,66)">
          <circle cx="0" cy="-5" r="4" fill="#FFF4F8"/><circle cx="5" cy="-1" r="4" fill="#FFF4F8"/>
          <circle cx="3" cy="5" r="4" fill="#FFF4F8"/><circle cx="-3" cy="5" r="4" fill="#FFF4F8"/>
          <circle cx="-5" cy="-1" r="4" fill="#FFF4F8"/><circle cx="0" cy="1" r="2.4" fill="#F6D568"/>
        </g>
        <ellipse cx="100" cy="110" rx="20" ry="13" fill="${p.secondary}" opacity="0.82"/>`;
    } else if (cat.pattern === 'galaxy') {
      markingsSVG = `
        <path d="M104 60 A7 7 0 1 0 104 71 A5.5 5.5 0 1 1 104 60 Z" fill="#F8E28A"/>
        <circle cx="72" cy="68" r="2.2" fill="#FFF4A3"/>
        <circle cx="128" cy="70" r="2.5" fill="#67E8F9"/>
        <circle cx="82" cy="148" r="2.1" fill="#FFF4A3"/>
        <circle cx="118" cy="154" r="2.3" fill="#F4A8C8"/>`;
    }

    // Fluffy cheeks / mane / torso silhouette variations
    const headRx = isSleek ? 44 : (isPlump ? 51 : 48);
    const headRy = isSleek ? 38 : (isPlump ? 41 : 40);
    const torsoPath = isSleek
      ? `M68 124 C63 148, 65 176, 100 176 C135 176, 137 148, 132 124 Z`
      : isPlump
        ? `M58 126 C49 149, 53 177, 100 177 C147 177, 151 149, 142 126 Z`
        : `M62 126 C54 148, 56 176, 100 176 C144 176, 146 148, 138 126 Z`;

    const cheekFluff = (isPersian || isMaine) ? `
      <circle cx="53" cy="104" r="10.5" fill="${bodyFill}" stroke="${INK}" stroke-width="3.6"/>
      <circle cx="147" cy="104" r="10.5" fill="${bodyFill}" stroke="${INK}" stroke-width="3.6"/>
      <circle cx="56" cy="104" r="9.5" fill="${bodyFill}"/>
      <circle cx="144" cy="104" r="9.5" fill="${bodyFill}"/>` : '';

    const tailFill = cat.pattern === 'siamese' ? p.secondary : bodyFill;
    const pawFill = (cat.pattern === 'tuxedo' || cat.pattern === 'ragdoll' || cat.pattern === 'tabby' || cat.pattern === 'calico') ? p.secondary : bodyFill;
    const bellyFill = cat.pattern === 'solid' ? p.secondary : (cat.pattern === 'siamese' ? '#EFE0CA' : p.secondary);

    // Grooming paw raised gently near cheek, or Trick Paw wave!
    const groomingPaw = mood === 'grooming'
      ? `<ellipse cx="82" cy="118" rx="11" ry="8" transform="rotate(-25 82 118)" fill="${pawFill}" stroke="${INK}" stroke-width="3.4" class="cat-groom-paw"/>`
      : (mood === 'trick_paw'
        ? `<ellipse cx="136" cy="138" rx="12" ry="8.5" transform="rotate(-32 136 138)" fill="${pawFill}" stroke="${INK}" stroke-width="3.4" class="cat-wave-paw"/>`
        : '');

    const moodClass = `cat-svg cat-mood-${mood} cat-anim-${cat.animStyle || 'bounce'}`;
    const viewBox = options.inTile ? '14 18 172 174' : '0 0 200 200';

    return `
      <svg class="${moodClass}" viewBox="${viewBox}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" aria-label="${cat.name} (${cat.breed})">
        <defs>
          ${isGalaxy ? `
            <linearGradient id="${uid}_gal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stop-color="#37256B"/>
              <stop offset="50%" stop-color="#5E42A8"/>
              <stop offset="100%" stop-color="#8A5CC9"/>
            </linearGradient>` : ''}
        </defs>

        <!-- Soft warm watercolor shadow -->
        <ellipse cx="100" cy="181" rx="46" ry="9" fill="#3E271A" opacity="0.13"/>

        <!-- Animated Tail -->
        <g class="cat-tail">
          <path d="M138 158 C169 156, 177 128, 161 118 C152 113, 148 124, 155 130 C160 135, 155 146, 138 148"
                fill="${tailFill}" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
        </g>

        ${renderBackAccessory(acc.back)}

        <g class="cat-body-group">
          <path d="${torsoPath}" fill="${bodyFill}" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>
          <!-- Soft warm chin-cast shadow for painterly depth -->
          <ellipse cx="100" cy="133" rx="31" ry="8" fill="#3E271A" opacity="0.09"/>
          <ellipse cx="100" cy="155" rx="22" ry="17" fill="${bellyFill}" opacity="0.9"/>
          ${(isMaine || cat.pattern === 'persian') ? `<path d="M74 126 Q100 147 126 126 Q116 149 100 147 Q84 149 74 126 Z" fill="${p.secondary}"/>` : ''}

          ${renderBodyCostumeOverlay(acc.back)}

          <!-- Paws -->
          <ellipse cx="78" cy="172" rx="13" ry="8.8" fill="${pawFill}" stroke="${INK}" stroke-width="3.6"/>
          <ellipse cx="122" cy="172" rx="13" ry="8.8" fill="${pawFill}" stroke="${INK}" stroke-width="3.6"/>
          <line x1="75" y1="172" x2="75" y2="177.5" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
          <line x1="81" y1="172" x2="81" y2="177.5" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
          <line x1="119" y1="172" x2="119" y2="177.5" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>
          <line x1="125" y1="172" x2="125" y2="177.5" stroke="${INK}" stroke-width="2" stroke-linecap="round"/>

          ${renderNeckAccessory(acc.neck)}

          <g class="cat-head-group">
            ${earsSVG}
            ${cheekFluff}
            <ellipse cx="100" cy="92" rx="${headRx}" ry="${headRy}" fill="${bodyFill}" stroke="${INK}" stroke-width="4"/>
            <!-- Subtle warm top highlight for storybook lighting -->
            <path d="M76 62 Q100 55 124 62" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity="0.32"/>
            ${markingsSVG}

            <g stroke="${INK}" stroke-width="2.4" stroke-linecap="round" opacity="0.68">
              <line x1="43" y1="98" x2="57" y2="100"/><line x1="45" y1="107" x2="58" y2="106"/>
              <line x1="157" y1="98" x2="143" y2="100"/><line x1="155" y1="107" x2="142" y2="106"/>
            </g>

            <ellipse cx="62" cy="106" rx="8.5" ry="4.8" fill="${p.blush}" opacity="0.62"/>
            <ellipse cx="138" cy="106" rx="8.5" ry="4.8" fill="${p.blush}" opacity="0.62"/>

            ${renderDistinctEyes(cat, mood)}
            <polygon points="96,101 104,101 100,105.8" fill="${p.nose}" stroke="${INK}" stroke-width="1.7" stroke-linejoin="round"/>
            ${renderDistinctMouth(cat, mood)}
            ${groomingPaw}
            ${renderFaceAccessory(acc.face)}
            ${renderHeadAccessory(acc.head)}
          </g>
        </g>

        ${mood === 'sleeping' ? `
          <g class="cat-zzz" fill="#7D6BC4" font-family="Fredoka, sans-serif" font-weight="700">
            <text x="148" y="64" font-size="18">z</text>
            <text x="163" y="46" font-size="14" opacity="0.8">z</text>
            <text x="174" y="32" font-size="11" opacity="0.6">z</text>
          </g>` : ''}
        ${(options.showSparkles || cat.rarity === 'Legendary' || cat.rarity === 'Mythic') ? `
          <g class="cat-sparkles">
            <path d="M26 54 L29 61 L36 64 L29 67 L26 74 L23 67 L16 64 L23 61 Z" fill="#F6D568"/>
            <path d="M174 62 L176 67 L181 69 L176 71 L174 76 L172 71 L167 69 L172 67 Z" fill="#F29DBB"/>
          </g>` : ''}
      </svg>`;
  }

  /* ========================================================================
     4. FOOD, ACCESSORY PREVIEW, FISH COIN & HAND-DRAWN BRUSH X-MARK
     ======================================================================== */
  function renderFoodSVG(foodId) {
    switch (foodId) {
      case 'fish':
        return `<svg viewBox="0 0 80 80" class="sprite-svg">
          <path d="M16 40 C26 22, 52 22, 62 40 C52 58, 26 58, 16 40 Z" fill="#82C2EB" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
          <polygon points="58,40 72,26 70,54" fill="#5FA5D6" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M36 27 Q42 36 36 53" fill="none" stroke="#CBE7F9" stroke-width="3.2" stroke-linecap="round"/>
          <circle cx="28" cy="36" r="3.4" fill="${INK}"/><circle cx="27" cy="35" r="1.2" fill="#FFF"/>
          <path d="M21 44 Q25 47 29 44" fill="none" stroke="${INK}" stroke-width="2.3" stroke-linecap="round"/>
        </svg>`;
      case 'milk':
        return `<svg viewBox="0 0 80 80" class="sprite-svg">
          <path d="M31 14 H49 V24 L56 34 V64 Q56 68 51 68 H29 Q24 68 24 64 V34 L31 24 Z" fill="#FFFDF8" stroke="${INK}" stroke-width="3.5" stroke-linejoin="round"/>
          <rect x="29" y="10" width="22" height="7" rx="3" fill="#EC96AE" stroke="${INK}" stroke-width="2.9"/>
          <rect x="26" y="40" width="28" height="18" fill="#BBDFF2"/>
          <circle cx="40" cy="49" r="5" fill="#FFFDF8"/>
        </svg>`;
      case 'cookies':
        return `<svg viewBox="0 0 80 80" class="sprite-svg">
          <circle cx="34" cy="46" r="20" fill="#E3AD70" stroke="${INK}" stroke-width="3.4"/>
          <circle cx="52" cy="34" r="16" fill="#EEC089" stroke="${INK}" stroke-width="3.4"/>
          <circle cx="28" cy="42" r="2.7" fill="#633A22"/><circle cx="39" cy="52" r="2.7" fill="#633A22"/>
          <circle cx="30" cy="54" r="2.1" fill="#633A22"/><circle cx="50" cy="30" r="2.3" fill="#633A22"/>
          <circle cx="57" cy="38" r="2.3" fill="#633A22"/>
        </svg>`;
      case 'meat':
        return `<svg viewBox="0 0 80 80" class="sprite-svg">
          <rect x="10" y="35" width="22" height="10" rx="4" fill="#FAF2E4" stroke="${INK}" stroke-width="3.1"/>
          <circle cx="12" cy="35" r="5" fill="#FAF2E4" stroke="${INK}" stroke-width="2.9"/>
          <circle cx="12" cy="45" r="5" fill="#FAF2E4" stroke="${INK}" stroke-width="2.9"/>
          <ellipse cx="47" cy="40" rx="22" ry="18" fill="#DC6D6B" stroke="${INK}" stroke-width="3.5"/>
          <ellipse cx="51" cy="40" rx="13" ry="10" fill="#EE9694"/>
          <circle cx="51" cy="40" r="4.5" fill="#FAF2E4" stroke="${INK}" stroke-width="2.3"/>
        </svg>`;
      default:
        return `<svg viewBox="0 0 80 80" class="sprite-svg">
          <path d="M16 46 H64 L58 64 H22 Z" fill="#E8849E" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>
          <ellipse cx="40" cy="45" rx="24" ry="8" fill="#F2C864" stroke="${INK}" stroke-width="3.1"/>
          <circle cx="32" cy="39" r="6" fill="#EC8B70" stroke="${INK}" stroke-width="2.5"/>
          <circle cx="44" cy="37" r="7" fill="#E36E86" stroke="${INK}" stroke-width="2.5"/>
          <circle cx="52" cy="41" r="5" fill="#82C48A" stroke="${INK}" stroke-width="2.3"/>
        </svg>`;
    }
  }

  function renderAccessoryPreviewSVG(accId) {
    const item = window.GAME_DATA.accessories.find(a => a.id === accId);
    if (!item) return '';
    let inner = '', vb = '0 0 200 200';
    if (item.slot === 'head')      { inner = renderHeadAccessory(accId); vb = '35 2 130 80'; }
    else if (item.slot === 'face') { inner = renderFaceAccessory(accId); vb = '45 68 110 55'; }
    else if (item.slot === 'neck') { inner = renderNeckAccessory(accId); vb = '48 108 104 70'; }
    else if (item.slot === 'back') { inner = renderBackAccessory(accId) + renderBodyCostumeOverlay(accId); vb = '6 95 188 95'; }
    return `<svg viewBox="${vb}" class="sprite-svg">${inner}</svg>`;
  }

  function renderFishIconSVG(cls = 'fish-icon-svg') {
    return `<svg viewBox="0 0 40 32" class="${cls}" aria-hidden="true">
      <path d="M5 16 C11 5, 25 5, 30 16 C25 27, 11 27, 5 16 Z" fill="#6BB8E8" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <polygon points="28,16 37,8 36,24" fill="#4B9AD0" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>
      <circle cx="13" cy="14" r="2.2" fill="${INK}"/><circle cx="12.4" cy="13.4" r="0.8" fill="#FFF"/>
      <path d="M19 10 Q22 16 19 22" fill="none" stroke="#D2ECFA" stroke-width="2.1" stroke-linecap="round"/>
    </svg>`;
  }

  // Clean, crisp Meowdoku white X-mark (just like reference Image 1!)
  function renderXMarkSVG() {
    return `<svg viewBox="0 0 48 48" class="tile-x-svg" aria-hidden="true">
      <path d="M13 13 L35 35" stroke="rgba(62,39,26,0.22)" stroke-width="7.2" stroke-linecap="round" fill="none"/>
      <path d="M35 13 L13 35" stroke="rgba(62,39,26,0.22)" stroke-width="7.2" stroke-linecap="round" fill="none"/>
      <path d="M13 13 L35 35" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none"/>
      <path d="M35 13 L13 35" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" fill="none"/>
    </svg>`;
  }

  function renderPawIconSVG(color = '#7B4B2A') {
    return `<svg viewBox="0 0 48 48" class="paw-icon-svg" aria-hidden="true">
      <ellipse cx="24" cy="31" rx="11" ry="9" fill="${color}"/>
      <circle cx="12" cy="20" r="4.8" fill="${color}"/><circle cx="20" cy="13" r="5" fill="${color}"/>
      <circle cx="28" cy="13" r="5" fill="${color}"/><circle cx="36" cy="20" r="4.8" fill="${color}"/>
    </svg>`;
  }

  return {
    icon,
    renderCatSVG,
    renderFoodSVG,
    renderAccessoryPreviewSVG,
    renderFishIconSVG,
    renderXMarkSVG,
    renderPawIconSVG
  };
})();
