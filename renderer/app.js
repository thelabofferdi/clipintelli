/* ═══════════════════════════════════════════════════════════════════════════════
   CLIPINTELLI - macOS Frontend Controller with UX Addictive Systems
   ═══════════════════════════════════════════════════════════════════════════════ */

// ═══════════════════════════════════════════════════════════════════════════════
// SOUND FX SYSTEM (Synthesized with Web Audio API for Zero-Latency)
// ═══════════════════════════════════════════════════════════════════════════════
const sound = {
  ctx: null,
  
  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
  },

  playTab() {
    try {
      this.init();
      if (this.ctx.state === 'suspended') this.ctx.resume();
      
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      
      osc.type = 'sine';
      osc.frequency.setValueAtTime(600, this.ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.05);
      
      gain.gain.setValueAtTime(0.02, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.05);
      
      osc.start();
      osc.stop(this.ctx.currentTime + 0.05);
    } catch (e) {
      console.warn('Audio playTab failed:', e);
    }
  },

  playCopy() {
    try {
      this.init();
      if (this.ctx.state === 'suspended') this.ctx.resume();

      const playPop = (delay, freq, vol) => {
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);
        osc.frequency.exponentialRampToValueAtTime(freq * 1.5, this.ctx.currentTime + delay + 0.06);
        
        gain.gain.setValueAtTime(vol, this.ctx.currentTime + delay);
        gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + 0.08);
        
        osc.start(this.ctx.currentTime + delay);
        osc.stop(this.ctx.currentTime + delay + 0.08);
      };
      
      // Satisfying micro double-tap pop
      playPop(0, 523.25, 0.05); // C5
      playPop(0.03, 659.25, 0.03); // E5
    } catch (e) {
      console.warn('Audio playCopy failed:', e);
    }
  }
};

// ═══════════════════════════════════════════════════════════════════════════════
// MOCK API FOR WEB BROWSER PREVIEW (FALLBACK)
// ═══════════════════════════════════════════════════════════════════════════════
if (!window.clip) {
  console.log('[Renderer] Mocking window.clip API for browser preview');
  window.clip = {
    getItems: async () => {
      const history = [
        {
          id: 'mock-1',
          type: 'otp',
          content: '849204',
          timestamp: Date.now() - 30000,
          expiresAt: Date.now() + 110000,
          frequency: 1,
          pinned: false
        },
        {
          id: 'mock-2',
          type: 'url',
          content: 'https://www.apple.com/macos/sequoia',
          data: {
            title: 'macOS Sequoia - Apple (FR)',
            domain: 'apple.com',
            clean: 'https://www.apple.com/macos/sequoia'
          },
          timestamp: Date.now() - 150000,
          frequency: 4,
          pinned: true
        },
        {
          id: 'mock-3',
          type: 'color',
          content: '#0A84FF',
          data: {
            hex: '#0A84FF',
            rgb: 'rgb(10, 132, 255)',
            hsl: 'hsl(210, 100%, 52%)',
            preview: '#0A84FF'
          },
          timestamp: Date.now() - 400000,
          frequency: 1,
          pinned: false
        },
        {
          id: 'mock-4',
          type: 'command',
          content: 'sudo rm -rf /usr/local/bin/test',
          data: {
            language: 'bash',
            isDangerous: true
          },
          timestamp: Date.now() - 900000,
          frequency: 1,
          pinned: false
        },
        {
          id: 'mock-5',
          type: 'code',
          content: 'const formatUrl = url => new URL(url).hostname;',
          data: {
            language: 'javascript',
            lines: 1
          },
          timestamp: Date.now() - 3600000,
          frequency: 2,
          pinned: false
        },
        {
          id: 'mock-6',
          type: 'email',
          content: 'contact@apple.com',
          data: {
            email: 'contact@apple.com',
            domain: 'apple.com'
          },
          timestamp: Date.now() - 7200000,
          frequency: 1,
          pinned: false
        }
      ];

      // Add 350 mock items over the last 140 days to render a gorgeous high-density colored grid with realistic hourly spikes
      const phonePool = [
        '06 12 34 56 78', '07 89 45 12 36', '06 55 44 33 22', '01 42 27 88 99', '09 82 73 64 55',
        '06 01 02 03 04', '07 11 22 33 44', '06 99 88 77 66', '07 55 66 77 88', '01 45 67 89 10'
      ];
      
      const cssPool = [
        'border-radius: 12px;',
        'box-shadow: 0 16px 40px rgba(0, 0, 0, 0.5);',
        'backdrop-filter: blur(20px); -webkit-backdrop-filter: blur(20px);',
        'background: rgba(255, 255, 255, 0.08); border: 1px solid rgba(255, 255, 255, 0.12);',
        'display: grid; grid-template-columns: repeat(20, 12px); gap: 4px;',
        'font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", sans-serif;',
        'transition: all 0.38s cubic-bezier(0.25, 1.25, 0.42, 1.1);',
        'box-shadow: 0 0 8px rgba(10, 132, 255, 0.4);',
        'color: var(--text-secondary); text-shadow: 0 0 10px rgba(10, 132, 255, 0.2);'
      ];

      const textPool = [
        'Acheter du pain, des croissants et du beurre avant 19h',
        'Réunion de démo produit à 14h30 avec l\'équipe design',
        'Clé API de production stripe : live_pk_51Nz3A9Hz81K82lA938F8',
        'Rappel : Envoyer la facture mensuelle au client Ferdi Lab',
        'Penser à sauvegarder la base de données PostgreSQL avant migration',
        'Identifiant de connexion VPS : admin_system / sf_hud_key_2026',
        'Idées de fonctionnalités : Mode fenêtré compact, export JSON, raccourci global ⌥C',
        'Adresse de livraison : 42 Rue de la Paix, 75002 Paris',
        'Notes du meeting : Améliorer les temps de chargement LCP à moins de 2.5s'
      ];
      
      const colorsPool = [
        { hex: '#0A84FF', rgb: 'rgb(10, 132, 255)', hsl: 'hsl(210, 100%, 52%)' },
        { hex: '#FF9F0A', rgb: 'rgb(255, 159, 10)', hsl: 'hsl(37, 100%, 52%)' },
        { hex: '#30D158', rgb: 'rgb(48, 209, 88)', hsl: 'hsl(135, 63%, 50%)' },
        { hex: '#BF5AF2', rgb: 'rgb(191, 90, 242)', hsl: 'hsl(280, 86%, 65%)' },
        { hex: '#64D2FF', rgb: 'rgb(100, 210, 255)', hsl: 'hsl(197, 100%, 70%)' },
        { hex: '#FF453A', rgb: 'rgb(255, 69, 58)', hsl: 'hsl(3, 100%, 61%)' },
        { hex: '#FFD60A', rgb: 'rgb(255, 214, 10)', hsl: 'hsl(50, 100%, 52%)' },
        { hex: '#32D74B', rgb: 'rgb(50, 215, 75)', hsl: 'hsl(129, 66%, 52%)' }
      ];
      
      const commandPool = [
        'git commit -m "feat: upgrade activity explorer UI with 24h timeline"',
        'npm run dev',
        'docker-compose up -d --build',
        'sudo systemctl restart nginx.service',
        'curl -X POST https://api.stripe.com/v3/charges -u sk_test_51Nz...',
        'git checkout -b feature/interactive-grid-explorer',
        'pkill -f electron',
        'npm install -g yarn',
        'git push origin main'
      ];
      
      const codePool = [
        'const sleep = ms => new Promise(r => setTimeout(r, ms));',
        'export default function App() { return <div class="app">HUD</div>; }',
        'const activeTabs = tabs.filter(t => t.isActive).map(t => t.id);',
        'const port = process.env.PORT || 3000;',
        'fs.writeFileSync(path, Buffer.from(base64, \'base64\'));',
        'window.clip.onNewItem(item => { items.unshift(item); render(); });',
        'const dateString = `${yyyy}-${mm}-${dd}`;',
        'osc.frequency.setValueAtTime(freq, this.ctx.currentTime);'
      ];
      
      const urlsPool = [
        { url: 'https://github.com/google/gemini-api', domain: 'github.com', title: 'Google Gemini API - Github' },
        { url: 'https://news.ycombinator.com', domain: 'news.ycombinator.com', title: 'Hacker News' },
        { url: 'https://stackoverflow.com/questions/11227809', domain: 'stackoverflow.com', title: 'How to clone a Date object in Javascript?' },
        { url: 'https://developer.mozilla.org/fr/docs/Web/CSS', domain: 'developer.mozilla.org', title: 'MDN Web Docs - CSS Guide' },
        { url: 'https://electronjs.org', domain: 'electronjs.org', title: 'Electron | Build cross-platform desktop apps' },
        { url: 'https://fonts.google.com/specimen/Inter', domain: 'fonts.google.com', title: 'Google Fonts - Inter Specimen' }
      ];
      
      const emailPool = [
        'ferdi@the-lab-of-ferdi.fr', 'support@apple.com', 'contact@github.com', 'newsletter@ycombinator.com', 'admin@google.com'
      ];

      // Select active days (out of 140 days) to cluster copies and simulate spikes
      const activeDays = [];
      for (let d = 0; d < 140; d++) {
        // ~60% of the days are active, this creates some empty days and some very high spike days!
        if (Math.random() < 0.6) {
          activeDays.push(d);
        }
      }
      if (activeDays.length === 0) activeDays.push(0);

      // We will generate 350 items
      for (let i = 0; i < 350; i++) {
        const daysAgo = activeDays[Math.floor(Math.random() * activeDays.length)];
        
        // Spike hours clustering: let's pick from a set of favorite peak hours
        const peakHours = [9, 10, 14, 15, 18, 19, 21];
        const baseHour = peakHours[Math.floor(Math.random() * peakHours.length)];
        // Add variation of +/- 1 hour
        const hour = (baseHour + Math.floor(Math.random() * 3) - 1 + 24) % 24;
        const minute = Math.floor(Math.random() * 60);
        
        const types = ['text', 'url', 'color', 'code', 'command', 'email', 'phone', 'otp'];
        const randomType = types[Math.floor(Math.random() * types.length)];
        
        let content = '';
        let data = {};
        
        if (randomType === 'phone') {
          content = phonePool[Math.floor(Math.random() * phonePool.length)];
        } else if (randomType === 'text') {
          const isCss = Math.random() < 0.4;
          content = isCss 
            ? cssPool[Math.floor(Math.random() * cssPool.length)]
            : textPool[Math.floor(Math.random() * textPool.length)];
        } else if (randomType === 'color') {
          const c = colorsPool[Math.floor(Math.random() * colorsPool.length)];
          content = c.hex;
          data = {
            hex: c.hex,
            rgb: c.rgb,
            hsl: c.hsl,
            preview: c.hex
          };
        } else if (randomType === 'command') {
          content = commandPool[Math.floor(Math.random() * commandPool.length)];
          data = {
            language: 'bash',
            isDangerous: content.includes('sudo') || content.includes('pkill')
          };
        } else if (randomType === 'code') {
          content = codePool[Math.floor(Math.random() * codePool.length)];
          data = {
            language: 'javascript',
            lines: Math.floor(Math.random() * 4) + 1
          };
        } else if (randomType === 'url') {
          const u = urlsPool[Math.floor(Math.random() * urlsPool.length)];
          content = u.url;
          data = {
            title: u.title,
            domain: u.domain,
            clean: u.url
          };
        } else if (randomType === 'email') {
          content = emailPool[Math.floor(Math.random() * emailPool.length)];
          data = {
            email: content,
            domain: content.split('@')[1]
          };
        } else if (randomType === 'otp') {
          content = Math.floor(100000 + Math.random() * 900000).toString();
          data = {
            code: content,
            expiresAt: Date.now() + 120000
          };
        }

        const date = new Date();
        date.setDate(date.getDate() - daysAgo);
        date.setHours(hour, minute, Math.floor(Math.random() * 60), 0);
        const timestamp = date.getTime();

        history.push({
          id: `mock-hist-${i}`,
          type: randomType,
          content,
          data,
          timestamp,
          frequency: Math.floor(Math.random() * 4) + 1,
          pinned: Math.random() < 0.15
        });
      }

      return history;
    },
    getFrequent: async () => [],
    getTemporary: async () => [],
    delete: async () => true,
    pin: async (id) => {
      const item = items.find(i => i.id === id);
      if (item) item.pinned = !item.pinned;
      return true;
    },
    copy: async (text) => {
      console.log('[Mock] Copied text to clipboard:', text);
      return true;
    },
    openUrl: async (url) => {
      console.log('[Mock] Opening external URL:', url);
      return true;
    },
    openWhatsApp: async (phone) => {
      console.log('[Mock] Opening WhatsApp for:', phone);
      return true;
    },
    openEmail: async (email) => {
      console.log('[Mock] Opening Email client for:', email);
      return true;
    },
    hide: () => console.log('[Mock] Hiding window'),
    clearAll: () => { items = []; render(); },
    saveImage: async () => '/mock/path/image.png',
    copyImage: async () => true,
    
    onNewItem: (cb) => {
      // Simulate new items coming in every 15 seconds for visual richness
      setInterval(() => {
        const types = ['text', 'otp', 'url'];
        const randomType = types[Math.floor(Math.random() * types.length)];
        let content = 'Simple text clip';
        let data = {};
        if (randomType === 'otp') {
          content = Math.floor(100000 + Math.random() * 900000).toString();
          data = { code: content, expiresAt: Date.now() + 120000 };
        } else if (randomType === 'url') {
          content = 'https://news.ycombinator.com';
          data = { title: 'Hacker News', domain: 'news.ycombinator.com', clean: content };
        }
        cb({
          id: 'mock-rand-' + Date.now(),
          type: randomType,
          content,
          data,
          timestamp: Date.now(),
          expiresAt: Date.now() + 120000,
          frequency: 1,
          pinned: false
        });
      }, 15000);
    },
    onItemsUpdated: () => {},
    onWindowShown: (cb) => {
      setTimeout(() => cb(), 100);
    },
    explainCommand: async (id) => {
      await new Promise(r => setTimeout(r, 1000));
      return {
        success: true,
        explanation: "Explication simulée pour la commande de test. `docker run` crée et démarre un conteneur à partir de l'image spécifiée."
      };
    }
  };
}

let items = [];
let currentTab = 'recent';
let searchQuery = '';
let selectedIndex = -1;
let selectedDateString = '';

const itemsEl = document.getElementById('items');
const searchEl = document.getElementById('search');
const closeEl = document.getElementById('close');
const tabs = document.querySelectorAll('.tab');

// ═══════════════════════════════════════════════════════════════════════════════
// LOAD DATA
// ═══════════════════════════════════════════════════════════════════════════════

async function loadItems() {
  try {
    if (currentTab === 'frequent') {
      items = await window.clip.getFrequent();
    } else {
      items = await window.clip.getItems();
    }
    console.log('[Renderer] Loaded items:', items.length, 'for tab:', currentTab);
    
    // Set default selectedDateString to the date of the most recent item with a timestamp
    if (!selectedDateString && items.length > 0) {
      const mostRecent = items.find(i => i.timestamp);
      if (mostRecent) {
        const d = new Date(mostRecent.timestamp);
        const yyyy = d.getFullYear();
        const mm = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        selectedDateString = `${yyyy}-${mm}-${dd}`;
      }
    }
    // Fallback to today if still empty
    if (!selectedDateString) {
      const d = new Date();
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      selectedDateString = `${yyyy}-${mm}-${dd}`;
    }
    
    render();
  } catch (e) {
    console.error('[Renderer] Error loading:', e);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// SMART ACTIONS (SF Symbols-like Clean SVG Icons)
// ═══════════════════════════════════════════════════════════════════════════════

function getSmartAction(item) {
  const copyIcon = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
  const openIcon = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/></svg>`;
  const saveIcon = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`;
  const alertIcon = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`;
  const colorIcon = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/></svg>`;
  const explainIcon = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M9.663 17h4.673M12 3v1m8 8h-1M4 12H3m3.343-5.657l-.707-.707m12.728.707l.707-.707M12 7a5 5 0 0 0-3.536 8.536C9.052 16.126 9.5 16.762 9.5 17h5c0-.238.448-.874.964-1.464A5 5 0 0 0 12 7z"/></svg>`;

  switch (item.type) {
    case 'url':
      return { label: 'Ouvrir', icon: openIcon, action: 'open-url', class: '' };
    case 'color':
      return { label: 'Copier', icon: colorIcon, action: 'copy-rgb', class: '' };
    case 'phone':
      return { label: 'WhatsApp', icon: openIcon, action: 'whatsapp', class: 'green' };
    case 'email':
      return { label: 'Email', icon: openIcon, action: 'email', class: '' };
    case 'command':
      return { label: 'Expliquer', icon: explainIcon, action: 'explain-command', class: item.data?.isDangerous ? 'orange' : 'cyan' };
    case 'otp':
      return { label: 'Copier', icon: copyIcon, action: 'copy', class: '' };
    case 'code':
      return { label: 'Copier', icon: copyIcon, action: 'copy', class: '' };
    case 'image':
      return { label: 'Sauver', icon: saveIcon, action: 'save-image', class: 'green' };
    default:
      return { label: 'Copier', icon: copyIcon, action: 'copy', class: '' };
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// EXECUTE ACTION WITH VISUAL & AUDIO FEEDBACK
// ═══════════════════════════════════════════════════════════════════════════════

async function triggerItem(id, actionType) {
  const itemData = items.find(i => i.id === id);
  if (!itemData) return;

  const action = actionType || getSmartAction(itemData).action;

  if (action === 'explain-command') {
    const itemEl = document.querySelector(`.item[data-id="${id}"]`);
    if (!itemEl) return;
    const actionBtn = itemEl.querySelector('.item-action');
    if (actionBtn) {
      if (actionBtn.classList.contains('loading')) return; // Avoid double clicking
      actionBtn.classList.add('loading');
      actionBtn.innerHTML = `<svg class="spinner" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="12" cy="12" r="10" stroke-opacity="0.25"/><path d="M12 2a10 10 0 0 1 10 10"/></svg> Analyse...`;
    }

    try {
      const explanation = await window.clip.explainCommand(id);
      itemData.data = itemData.data || {};
      itemData.data.explanation = explanation;
      render();
    } catch (e) {
      console.error(e);
      if (actionBtn) {
        actionBtn.classList.remove('loading');
        const defaultAction = getSmartAction(itemData);
        actionBtn.innerHTML = `${defaultAction.icon} ${defaultAction.label}`;
      }
      // Show error box in the item card
      const bodyEl = itemEl.querySelector('.item-body');
      if (bodyEl) {
        let errBox = bodyEl.querySelector('.explanation-box');
        if (!errBox) {
          errBox = document.createElement('div');
          errBox.className = 'explanation-box error';
          bodyEl.appendChild(errBox);
        }
        errBox.textContent = e.message || "Erreur d'explication";
      }
    }
    return;
  }

  // Play micro pop feedback sound
  sound.playCopy();

  const itemEl = document.querySelector(`.item[data-id="${id}"]`);
  if (itemEl) {
    // Satisfying flash/glow animation
    itemEl.classList.add('copied-flash');
    const actionBtn = itemEl.querySelector('.item-action');
    if (actionBtn) {
      actionBtn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg> Copié`;
      actionBtn.classList.add('action-success');
    }
  }

  // Fast execution & close so it feels unconscious
  setTimeout(async () => {
    switch (action) {
      case 'copy':
      case 'copy-rgb':
        const textToCopy = action === 'copy-rgb' && itemData.data?.rgb 
          ? itemData.data.rgb 
          : itemData.content;
        await window.clip.copy(textToCopy);
        break;
      case 'open-url':
        await window.clip.openUrl(itemData.data?.clean || itemData.content);
        break;
      case 'whatsapp':
        await window.clip.openWhatsApp(itemData.content);
        break;
      case 'email':
        await window.clip.openEmail(itemData.content);
        break;
      case 'save-image':
        await window.clip.saveImage(itemData.data.dataUrl, `clip-${Date.now()}.png`);
        break;
    }
    
    // Hide window
    window.clip.hide();
  }, 220);
}

// ═══════════════════════════════════════════════════════════════════════════════
// TIME FORMATTING
// ═══════════════════════════════════════════════════════════════════════════════

function timeAgo(ts) {
  const diff = Date.now() - ts;
  if (diff < 60000) return 'à l\'instant';
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h`;
  return `${Math.floor(diff / 86400000)}j`;
}

function formatOtpTime(expiresAt) {
  const left = Math.max(0, expiresAt - Date.now());
  const secs = Math.floor(left / 1000);
  return `${Math.floor(secs / 60)}:${(secs % 60).toString().padStart(2, '0')}`;
}

// ═══════════════════════════════════════════════════════════════════════════════
// RENDER ITEM CARD
// ═══════════════════════════════════════════════════════════════════════════════

function renderItem(item, index) {
  const action = getSmartAction(item);
  let content = '';
  let info = '';

  switch (item.type) {
    case 'color':
      const compHex = item.data.complementary?.hex || '';
      content = `
        <div class="color-preview">
          <div class="color-swatch" style="background: ${item.data.preview}"></div>
          <div class="color-values">
            <span class="color-value" data-copy="${item.data.hex}">${item.data.hex}</span>
            <span class="color-value" data-copy="${item.data.rgb}">${item.data.rgb}</span>
          </div>
          ${compHex ? `
          <div class="color-complementary" title="Couleur complémentaire">
            <div class="color-swatch-mini" style="background: ${compHex}"></div>
            <span class="color-value" data-copy="${compHex}">${compHex}</span>
          </div>` : ''}
        </div>`;
      break;

    case 'image':
      content = `
        <div class="image-preview">
          <img src="${item.data.dataUrl}" alt="Image">
        </div>`;
      info = `<div class="item-info">${item.data.width} × ${item.data.height} px</div>`;
      break;

    case 'url':
      const title = item.data?.title || item.data?.domain || item.content;
      content = `<div class="url-title">${title.substring(0, 50)}</div>`;
      info = item.data?.clean ? `<div class="url-domain">${item.data.domain}</div>` : '';
      break;

    case 'otp':
      content = `<div class="item-content" style="font-size: 15px; letter-spacing: 2px; font-weight: bold; color: var(--accent-red);">${item.content}</div>`;
      info = `<div class="otp-timer"><span class="otp-dot"></span> Expire dans ${formatOtpTime(item.expiresAt)}</div>`;
      break;

    case 'command':
      content = `<div class="item-content">${item.content.substring(0, 60)}</div>`;
      const explainBox = item.data?.explanation 
        ? `<div class="explanation-box">${item.data.explanation}</div>` 
        : '';
      if (item.data?.isDangerous) {
        info = `<div class="danger-badge">⚠️ Commande dangereuse</div>${explainBox}`;
      } else {
        info = `<div class="item-info">${item.data?.language || 'shell'}</div>${explainBox}`;
      }
      break;

    case 'code':
      content = `<div class="item-content">${item.content.substring(0, 60)}</div>`;
      info = `<div class="item-info">${item.data?.language || 'code'} · ${item.data?.lines || 1} lignes</div>`;
      break;

    default:
      content = `<div class="item-content">${item.content.substring(0, 60)}${item.content.length > 60 ? '...' : ''}</div>`;
  }

  const freqBadge = item.frequency > 2 
    ? `<span class="item-label" style="background: rgba(10, 132, 255, 0.12); color: var(--accent); border: 0.5px solid rgba(10, 132, 255, 0.25);">×${item.frequency}</span>` 
    : '';

  // ⌥1..⌥5 shortcuts
  const shortcutBadge = index < 5 
    ? `<span class="item-shortcut">⌥${index + 1}</span>` 
    : '';

  const pinBtn = `
    <button class="item-pin-btn ${item.pinned ? 'active' : ''}" data-id="${item.id}" title="${item.pinned ? 'Désépingler' : 'Épingler'}">
      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M15 3h6v2h-6zM9 20l3-3H9zM19 5v7l-4 4v3l-2 2-2-2v-3l-4-4V5z"/></svg>
    </button>
  `;

  return `
    <div class="item ${item.pinned ? 'pinned' : ''}" data-id="${item.id}" data-type="${item.type}">
      <div class="item-type ${item.type}"></div>
      <div class="item-body">
        <div class="item-header">
          <span class="item-label">${item.type}</span>
          ${freqBadge}
          ${shortcutBadge}
          <span class="item-meta">${timeAgo(item.timestamp)}</span>
          ${pinBtn}
        </div>
        ${content}
        ${info}
      </div>
      <button class="item-action ${action.class}" data-action="${action.action}">
        ${action.icon} ${action.label}
      </button>
    </div>
  `;
}

// ═══════════════════════════════════════════════════════════════════════════════
// RENDER ITEMS LIST
// ═══════════════════════════════════════════════════════════════════════════════

function render() {
  let filtered = items;

  // Filter by tab (frequent is already filtered by backend via loadItems)
  if (currentTab === 'pinned') {
    filtered = items.filter(i => i.pinned);
  }

  // Filter by search
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    filtered = filtered.filter(i => 
      (i.content && i.content.toLowerCase().includes(q)) ||
      i.type.includes(q) ||
      (i.data?.title && i.data.title.toLowerCase().includes(q))
    );
  }

  // Limit display
  filtered = filtered.slice(0, 30);

  if (!filtered.length) {
    const emptyIcon = `<svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/></svg>`;
    itemsEl.innerHTML = `
      <div class="empty">
        <div class="empty-icon">${emptyIcon}</div>
        <div>Aucun élément${searchQuery ? ' trouvé' : ''}</div>
      </div>
    `;
    selectedIndex = -1;
    return;
  }

  itemsEl.innerHTML = filtered.map((item, idx) => renderItem(item, idx)).join('');

  // Automatic selection of the first item (subconscious flow)
  selectedIndex = 0;
  const domItems = document.querySelectorAll('.item');
  updateSelection(domItems);
}

// ═══════════════════════════════════════════════════════════════════════════════
// EVENT LISTENERS
// ═══════════════════════════════════════════════════════════════════════════════

// Tab switching
tabs.forEach(tab => {
  tab.addEventListener('click', async () => {
    tabs.forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentTab = tab.dataset.tab;
    sound.playTab();
    await loadItems();
    render();
  });
});

// Search
searchEl.addEventListener('input', e => {
  searchQuery = e.target.value;
  render();
});

// Close / Hide
closeEl.addEventListener('click', () => window.clip.hide());

// Test Add
// Keyboard navigation
document.addEventListener('keydown', e => {
  // Alt+1..5 Instant Copy Shortcut
  if (e.altKey && e.key >= '1' && e.key <= '5') {
    e.preventDefault();
    const idx = parseInt(e.key) - 1;
    const domItems = document.querySelectorAll('.item');
    if (domItems[idx]) {
      const id = domItems[idx].dataset.id;
      triggerItem(id);
    }
    return;
  }

  if (e.key === 'p' || e.key === 'P') {
    if (document.activeElement === searchEl) return;
    e.preventDefault();
    const domItems = document.querySelectorAll('.item');
    if (domItems.length > 0 && selectedIndex >= 0) {
      const id = domItems[selectedIndex].dataset.id;
      window.clip.pin(id).then(() => {
        loadItems();
      });
    }
    return;
  }

  if (e.key === 'Escape') {
    window.clip.hide();
  } else if (e.key === 'ArrowDown') {
    e.preventDefault();
    const domItems = document.querySelectorAll('.item');
    if (domItems.length > 0) {
      selectedIndex = Math.min(selectedIndex + 1, domItems.length - 1);
      updateSelection(domItems);
    }
  } else if (e.key === 'ArrowUp') {
    e.preventDefault();
    const domItems = document.querySelectorAll('.item');
    if (domItems.length > 0) {
      selectedIndex = Math.max(selectedIndex - 1, 0);
      updateSelection(domItems);
    }
  } else if (e.key === 'Enter') {
    e.preventDefault();
    const domItems = document.querySelectorAll('.item');
    if (domItems.length > 0 && selectedIndex >= 0) {
      const id = domItems[selectedIndex].dataset.id;
      triggerItem(id);
    }
  }
});

function updateSelection(itemsList) {
  itemsList.forEach((item, i) => {
    if (i === selectedIndex) {
      item.classList.add('selected');
    } else {
      item.classList.remove('selected');
    }
  });
  if (itemsList[selectedIndex]) {
    itemsList[selectedIndex].scrollIntoView({ block: 'nearest' });
  }
}

// Item clicks
itemsEl.addEventListener('click', async e => {
  const item = e.target.closest('.item');
  if (!item) return;

  const id = item.dataset.id;
  const itemData = items.find(i => i.id === id);
  if (!itemData) return;

  // Pin button click
  const pinBtn = e.target.closest('.item-pin-btn');
  if (pinBtn) {
    e.stopPropagation();
    await window.clip.pin(id);
    loadItems();
    return;
  }

  // Color value click
  const colorValue = e.target.closest('.color-value');
  if (colorValue) {
    await window.clip.copy(colorValue.dataset.copy);
    sound.playCopy();
    window.clip.hide();
    return;
  }

  // Action button click
  const actionBtn = e.target.closest('.item-action');
  if (actionBtn) {
    const action = actionBtn.dataset.action;
    triggerItem(id, action);
    return;
  }

  // General item card click triggers default action
  triggerItem(id);
});

// ═══════════════════════════════════════════════════════════════════════════════
// IPC LISTENERS
// ═══════════════════════════════════════════════════════════════════════════════

window.clip.onNewItem(item => {
  items.unshift(item);
  render();
  if (showingActivity) renderActivity();
});

window.clip.onItemsUpdated(async () => {
  await loadItems();
  if (showingActivity) renderActivity();
});

window.clip.onWindowShown(async () => {
  searchEl.value = '';
  searchQuery = '';
  searchEl.focus();
  await loadItems();
  if (showingActivity) renderActivity();
});

window.clip.onExplainStream(({ id, text }) => {
  const itemEl = document.querySelector(`.item[data-id="${id}"]`);
  if (!itemEl) return;

  const bodyEl = itemEl.querySelector('.item-body');
  if (!bodyEl) return;

  let explainBox = bodyEl.querySelector('.explanation-box');
  if (!explainBox) {
    explainBox = document.createElement('div');
    explainBox.className = 'explanation-box';
    bodyEl.appendChild(explainBox);
  }
  explainBox.textContent = text;
});

// ═══════════════════════════════════════════════════════════════════════════════
// ACTIVITY PANEL & STATISTICS
// ═══════════════════════════════════════════════════════════════════════════════

let showingActivity = false;
const toggleActivityEl = document.getElementById('toggle-activity');
const activityPanelEl = document.getElementById('activity-panel');
const tabsContainerEl = document.querySelector('.tabs-container');

toggleActivityEl.addEventListener('click', () => {
  showingActivity = !showingActivity;
  if (showingActivity) {
    toggleActivityEl.classList.add('active');
    activityPanelEl.classList.remove('hidden');
    itemsEl.style.display = 'none';
    tabsContainerEl.style.display = 'none';
    renderActivity();
  } else {
    toggleActivityEl.classList.remove('active');
    activityPanelEl.classList.add('hidden');
    itemsEl.style.display = '';
    tabsContainerEl.style.display = '';
  }
  sound.playTab();
});

function renderActivity() {
  const gridEl = document.getElementById('activity-grid');
  if (!gridEl) return;

  // 1. Calculate historical frequencies
  const countMap = {};
  
  // Group by date YYYY-MM-DD
  items.forEach(item => {
    if (!item.timestamp) return;
    const date = new Date(item.timestamp);
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const dateString = `${yyyy}-${mm}-${dd}`;
    countMap[dateString] = (countMap[dateString] || 0) + (item.frequency || 1);
  });

  // 2. Generate 12 weeks (84 days) of activity aligned from Monday to Sunday
  const today = new Date();
  const currentDay = today.getDay(); // 0 is Sunday, 1 is Monday...
  const daysSinceMonday = currentDay === 0 ? 6 : currentDay - 1;
  const currentMonday = new Date(today);
  currentMonday.setDate(today.getDate() - daysSinceMonday);
  currentMonday.setHours(0, 0, 0, 0);

  const numWeeks = 12;
  const numDays = numWeeks * 7;

  const startMonday = new Date(currentMonday);
  startMonday.setDate(currentMonday.getDate() - (numWeeks - 1) * 7);

  // Render horizontal month labels dynamically aligned with column starts
  const monthNames = ['Jan', 'Fév', 'Mar', 'Avr', 'Mai', 'Juin', 'Juil', 'Août', 'Sep', 'Oct', 'Nov', 'Déc'];
  let monthsHtml = '';
  let lastMonthIndex = -1;

  for (let w = 0; w < numWeeks; w++) {
    const weekFirstDay = new Date(startMonday);
    weekFirstDay.setDate(startMonday.getDate() + w * 7);
    const mIdx = weekFirstDay.getMonth();
    if (mIdx !== lastMonthIndex) {
      monthsHtml += `<span class="month-label" style="grid-column: ${w + 1}">${monthNames[mIdx]}</span>`;
      lastMonthIndex = mIdx;
    }
  }
  const gridMonthsEl = document.getElementById('grid-months');
  if (gridMonthsEl) {
    gridMonthsEl.innerHTML = monthsHtml;
  }

  let gridHtml = '';
  let totalCopiesPeriod = 0;

  for (let d = 0; d < numDays; d++) {
    const date = new Date(startMonday);
    date.setDate(startMonday.getDate() + d);
    
    const yyyy = date.getFullYear();
    const mm = String(date.getMonth() + 1).padStart(2, '0');
    const dd = String(date.getDate()).padStart(2, '0');
    const dateString = `${yyyy}-${mm}-${dd}`;

    const count = countMap[dateString] || 0;
    totalCopiesPeriod += count;

    let level = 0;
    if (count > 0) {
      if (count <= 2) level = 1;
      else if (count <= 5) level = 2;
      else if (count <= 9) level = 3;
      else level = 4;
    }

    const formattedDate = date.toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', year: 'numeric' });
    const isSelected = dateString === selectedDateString ? 'selected' : '';
    gridHtml += `<div class="dot level-${level} ${isSelected}" data-date="${dateString}" data-tooltip="${formattedDate} : ${count} copie${count > 1 ? 's' : ''}"></div>`;
  }

  gridEl.innerHTML = gridHtml;

  // Delegate click on grid dots for immersive explorer interaction
  if (!gridEl.dataset.listenerAttached) {
    gridEl.dataset.listenerAttached = 'true';
    gridEl.addEventListener('click', (e) => {
      const dot = e.target.closest('.dot');
      if (!dot) return;
      
      const dateString = dot.dataset.date;
      if (!dateString) return;
      
      // Update active selection style
      selectedDateString = dateString;
      gridEl.querySelectorAll('.dot').forEach(el => {
        if (el.dataset.date === dateString) {
          el.classList.add('selected');
        } else {
          el.classList.remove('selected');
        }
      });
      
      sound.playTab();
      renderDayExplorer(dateString);
    });
  }

  // 3. Render statistics cards
  // Total copies (in whole database)
  const totalDbCopies = items.reduce((acc, item) => acc + (item.frequency || 1), 0);
  document.getElementById('stat-total').textContent = totalDbCopies;

  // Daily average over the period
  const dailyAverage = (totalCopiesPeriod / numDays).toFixed(1);
  document.getElementById('stat-daily-avg').textContent = dailyAverage;

  // Favorite type
  const typeCounts = {};
  items.forEach(item => {
    typeCounts[item.type] = (typeCounts[item.type] || 0) + (item.frequency || 1);
  });
  let topType = '-';
  let maxCount = 0;
  for (const [type, count] of Object.entries(typeCounts)) {
    if (count > maxCount) {
      maxCount = count;
      topType = type;
    }
  }

  const typeLabels = {
    text: 'Texte', url: 'Lien Web', email: 'E-mail', code: 'Code',
    json: 'JSON', phone: 'Tél.', color: 'Couleur', command: 'Terminal',
    otp: 'OTP', image: 'Image'
  };
  document.getElementById('stat-top-type').textContent = typeLabels[topType] || topType;

  // 4. Render Day Explorer Dashboard
  renderDayExplorer(selectedDateString);
}

function getIconSvgForType(type) {
  if (type === 'url') {
    return `<svg class="explorer-item-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>`;
  } else if (type === 'color') {
    return `<svg class="explorer-item-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 14.7255 3.09032 17.1962 4.85857 19C5.35857 19.5 5.35857 20.5 4.85857 21C4.35857 21.5 3.5 21.5 3 21C1.5 19.5 1 17 1 14C1 8.5 5 4 10 3C15.5 1.9 20.1 6 20.9 11.5C21.6 16.5 18 21 13 21.9C12.5 22 12 22 12 22Z"></path><circle cx="7.5" cy="10.5" r="1.5"></circle><circle cx="11.5" cy="7.5" r="1.5"></circle><circle cx="16.5" cy="9.5" r="1.5"></circle><circle cx="15.5" cy="14.5" r="1.5"></circle></svg>`;
  } else if (type === 'code') {
    return `<svg class="explorer-item-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline></svg>`;
  } else if (type === 'command') {
    return `<svg class="explorer-item-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="4 17 10 11 4 5"></polyline><line x1="12" y1="19" x2="20" y2="19"></line></svg>`;
  } else if (type === 'email') {
    return `<svg class="explorer-item-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>`;
  } else if (type === 'phone') {
    return `<svg class="explorer-item-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>`;
  } else if (type === 'otp') {
    return `<svg class="explorer-item-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>`;
  } else {
    return `<svg class="explorer-item-icon" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>`;
  }
}

function renderDayExplorer(dateString) {
  const dateLabelEl = document.getElementById('explorer-date-label');
  const streamDotsEl = document.getElementById('timeline-stream-dots');
  const countBadgeEl = document.getElementById('explorer-count-badge');
  const explorerListEl = document.getElementById('explorer-list');

  if (!dateLabelEl || !streamDotsEl || !explorerListEl) return;

  const dateObj = new Date(dateString);
  const options = { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' };
  const formattedDate = dateObj.toLocaleDateString('fr-FR', options);
  const capitalizedDate = formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1);
  dateLabelEl.textContent = capitalizedDate;

  // Filtrer les éléments par date YYYY-MM-DD
  const dayItems = items.filter(item => {
    if (!item.timestamp) return false;
    const d = new Date(item.timestamp);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}` === dateString;
  });

  if (countBadgeEl) {
    countBadgeEl.textContent = `${dayItems.length} note${dayItems.length > 1 ? 's' : ''}`;
  }

  if (dayItems.length === 0) {
    streamDotsEl.innerHTML = '';
    explorerListEl.innerHTML = `
      <div class="empty-explorer">Aucune note copiée pour cette journée</div>
    `;
    return;
  }

  // Rendre les points de la timeline (ordre chronologique)
  const chronologicalItems = [...dayItems].sort((a, b) => a.timestamp - b.timestamp);
  let streamHtml = '';
  
  chronologicalItems.forEach(item => {
    const d = new Date(item.timestamp);
    const hours = d.getHours();
    const minutes = d.getMinutes();
    const totalMinutes = hours * 60 + minutes;
    const leftPercent = ((totalMinutes / 1440) * 100).toFixed(2);
    
    const escapedContent = (item.content || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
      
    let preview = escapedContent;
    if (preview.length > 40) {
      preview = preview.substring(0, 40) + '...';
    }
    
    const hh = String(hours).padStart(2, '0');
    const mm = String(minutes).padStart(2, '0');
    const timeString = `${hh}:${mm}`;
    const dotTooltip = `${timeString} [${item.type}] : ${preview}`;
    
    let dotStyle = '';
    if (item.type === 'color') {
      dotStyle = `background-color: ${item.content}; box-shadow: 0 0 8px ${item.content};`;
    }
    
    streamHtml += `<div class="stream-dot ${item.type}" data-id="${item.id}" style="left: ${leftPercent}%; ${dotStyle}" data-tooltip="${dotTooltip}"></div>`;
  });
  streamDotsEl.innerHTML = streamHtml;

  // Trier les cartes de la liste (ordre anti-chronologique : plus récent en premier)
  dayItems.sort((a, b) => b.timestamp - a.timestamp);

  let listHtml = dayItems.map((item, index) => {
    const d = new Date(item.timestamp);
    const hh = String(d.getHours()).padStart(2, '0');
    const mm = String(d.getMinutes()).padStart(2, '0');
    const timeString = `${hh}:${mm}`;

    const escapedContent = (item.content || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');

    let preview = escapedContent;
    if (preview.length > 80) {
      preview = preview.substring(0, 80) + '...';
    }

    let iconSvg = getIconSvgForType(item.type);
    const copyIcon = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;

    let cardStyle = '';
    if (item.type === 'color') {
      cardStyle = `border-left-color: ${item.content};`;
    }

    const isHiddenClass = '';

    return `
      <div class="explorer-item ${item.type} ${isHiddenClass}" data-id="${item.id}" style="${cardStyle}">
        <div class="explorer-item-left">
          <div class="explorer-item-meta">
            ${iconSvg}
            <span class="explorer-item-time">${timeString}</span>
            <span class="explorer-item-badge">${item.type}</span>
          </div>
          <div class="explorer-item-content">${preview}</div>
        </div>
        <div class="explorer-item-actions">
          <button class="explorer-btn copy-btn" data-id="${item.id}" title="Copier à nouveau">
            ${copyIcon}
          </button>
        </div>
      </div>
    `;
  }).join('');

  explorerListEl.innerHTML = listHtml;

  // Enregistrer le gestionnaire d'événements de clic sur la liste
  if (!explorerListEl.dataset.listenerAttached) {
    explorerListEl.dataset.listenerAttached = 'true';
    explorerListEl.addEventListener('click', async (e) => {
      // Clic sur le bouton de copie
      const btn = e.target.closest('.copy-btn');
      if (!btn) return;

      const id = btn.dataset.id;
      const item = items.find(i => i.id === id);
      if (!item) return;

      sound.playCopy();

      const originalHtml = btn.innerHTML;
      btn.innerHTML = `<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" style="color: var(--accent-green)"><polyline points="20 6 9 17 4 12"/></svg>`;
      btn.style.borderColor = 'var(--accent-green)';

      setTimeout(async () => {
        btn.innerHTML = originalHtml;
        btn.style.borderColor = '';

        await window.clip.copy(item.content);
        window.clip.hide();
      }, 220);
    });
  }

  // Connecter le survol et le clic de la timeline
  const streamTrackEl = document.getElementById('timeline-stream-track');
  if (streamTrackEl && !streamTrackEl.dataset.listenerAttached) {
    streamTrackEl.dataset.listenerAttached = 'true';
    streamTrackEl.addEventListener('click', (e) => {
      const dot = e.target.closest('.stream-dot');
      if (!dot) return;

      const itemId = dot.dataset.id;
      const card = explorerListEl.querySelector(`.explorer-item[data-id="${itemId}"]`);
      if (card) {
        sound.playTab();

        // Faire défiler doucement
        card.scrollIntoView({ behavior: 'smooth', block: 'nearest' });

        // Flash de mise en évidence
        card.classList.add('flash-highlight');
        setTimeout(() => {
          card.classList.remove('flash-highlight');
        }, 1000);
      }
    });
  }

  // Hover sync de la liste vers la timeline
  if (!explorerListEl.dataset.hoverListenerAttached) {
    explorerListEl.dataset.hoverListenerAttached = 'true';
    explorerListEl.addEventListener('mouseover', (e) => {
      const card = e.target.closest('.explorer-item');
      if (!card) return;
      const itemId = card.dataset.id;
      const dot = streamDotsEl.querySelector(`.stream-dot[data-id="${itemId}"]`);
      if (dot) dot.classList.add('active');
    });
    explorerListEl.addEventListener('mouseout', (e) => {
      const card = e.target.closest('.explorer-item');
      if (!card) return;
      const itemId = card.dataset.id;
      const dot = streamDotsEl.querySelector(`.stream-dot[data-id="${itemId}"]`);
      if (dot) dot.classList.remove('active');
    });
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// INIT & TIMERS
// ═══════════════════════════════════════════════════════════════════════════════

loadItems();

// Update OTP timers every second
setInterval(() => {
  const otpTimers = document.querySelectorAll('.item[data-type="otp"] .otp-timer');
  otpTimers.forEach(el => {
    const item = items.find(i => i.id === el.closest('.item').dataset.id);
    if (item) {
      const timeLeft = formatOtpTime(item.expiresAt);
      el.innerHTML = `<span class="otp-dot"></span> Expire dans ${timeLeft}`;
    }
  });
}, 1000);

// ═══════════════════════════════════════════════════════════════════════════════
// SETTINGS PANEL
// ═══════════════════════════════════════════════════════════════════════════════

let showingSettings = false;
const toggleSettingsEl = document.getElementById('toggle-settings');
const settingsPanelEl = document.getElementById('settings-panel');
const aiEnabledEl = document.getElementById('ai-enabled');
const apiKeyEl = document.getElementById('api-key');
const aiSettingsEl = document.getElementById('ai-settings');
const toggleApiKeyVisibilityEl = document.getElementById('toggle-api-key-visibility');
const historyLimitEl = document.getElementById('history-limit');
const clearAllDataEl = document.getElementById('clear-all-data');
const getApiKeyLinkEl = document.getElementById('get-api-key');

// Load settings on init
async function loadSettings() {
  if (!window.clip.getSetting) return;

  const aiEnabled = await window.clip.getSetting('aiEnabled');
  const apiKey = await window.clip.getSetting('apiKey');
  const historyLimit = await window.clip.getSetting('historyLimit');

  if (aiEnabledEl) {
    aiEnabledEl.checked = aiEnabled !== false;
    updateAiSettingsState();
  }
  if (apiKeyEl && apiKey) {
    apiKeyEl.value = apiKey;
  }
  if (historyLimitEl && historyLimit) {
    historyLimitEl.value = historyLimit;
  }
}

function updateAiSettingsState() {
  if (aiSettingsEl) {
    if (aiEnabledEl.checked) {
      aiSettingsEl.classList.remove('disabled');
    } else {
      aiSettingsEl.classList.add('disabled');
    }
  }
}

if (toggleSettingsEl) {
  toggleSettingsEl.addEventListener('click', () => {
    showingSettings = !showingSettings;
    if (showingSettings) {
      // Close activity panel if open
      if (showingActivity) {
        showingActivity = false;
        toggleActivityEl.classList.remove('active');
        activityPanelEl.classList.add('hidden');
      }

      toggleSettingsEl.classList.add('active');
      settingsPanelEl.classList.remove('hidden');
      itemsEl.style.display = 'none';
      tabsContainerEl.style.display = 'none';
      loadSettings();
    } else {
      toggleSettingsEl.classList.remove('active');
      settingsPanelEl.classList.add('hidden');
      itemsEl.style.display = '';
      tabsContainerEl.style.display = '';
    }
    sound.playTab();
  });
}

if (aiEnabledEl) {
  aiEnabledEl.addEventListener('change', async () => {
    await window.clip.setSetting('aiEnabled', aiEnabledEl.checked);
    updateAiSettingsState();
  });
}

if (apiKeyEl) {
  apiKeyEl.addEventListener('change', async () => {
    await window.clip.setSetting('apiKey', apiKeyEl.value.trim());
  });
}

if (toggleApiKeyVisibilityEl) {
  toggleApiKeyVisibilityEl.addEventListener('click', () => {
    if (apiKeyEl.type === 'password') {
      apiKeyEl.type = 'text';
      toggleApiKeyVisibilityEl.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24"/><line x1="1" y1="1" x2="23" y2="23"/></svg>`;
    } else {
      apiKeyEl.type = 'password';
      toggleApiKeyVisibilityEl.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`;
    }
  });
}

if (historyLimitEl) {
  historyLimitEl.addEventListener('change', async () => {
    const value = Math.max(50, Math.min(2000, parseInt(historyLimitEl.value) || 500));
    historyLimitEl.value = value;
    await window.clip.setSetting('historyLimit', value);
  });
}

if (clearAllDataEl) {
  clearAllDataEl.addEventListener('click', async () => {
    if (confirm('Êtes-vous sûr de vouloir effacer tout l\'historique ? Cette action est irréversible.')) {
      await window.clip.clearAll();
      items = [];
      render();
      sound.playTab();
    }
  });
}

if (getApiKeyLinkEl) {
  getApiKeyLinkEl.addEventListener('click', (e) => {
    e.preventDefault();
    window.clip.openExternal('https://deepinfra.com/dash/api_keys');
  });
}

// Load settings on startup
loadSettings();