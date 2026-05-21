const { app, BrowserWindow, ipcMain, clipboard, Tray, Menu, nativeImage, globalShortcut, screen, shell } = require('electron');
const ClipDatabase = require('./database');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const https = require('https');
const http = require('http');

// Disable GPU in headless environments
app.disableHardwareAcceleration();
app.commandLine.appendSwitch('disable-gpu');
app.commandLine.appendSwitch('disable-software-rasterizer');

// ═══════════════════════════════════════════════════════════════════════════════
// STORAGE (SQLite)
// ═══════════════════════════════════════════════════════════════════════════════
let db = null;

async function initDatabase() {
  const userDataPath = app.getPath('userData');
  const database = new ClipDatabase(userDataPath);
  db = await database.initialize();

  // Init default settings if not present
  if (!db.getSetting('historyLimit')) {
    db.setSetting('historyLimit', 500);
  }
  // API key must be configured by the user in settings
}

let mainWindow = null;
let tray = null;
let lastClipboardContent = '';
let clipboardInterval = null;

// ═══════════════════════════════════════════════════════════════════════════════
// CONTENT TYPES
// ═══════════════════════════════════════════════════════════════════════════════
const Type = {
  TEXT: 'text', URL: 'url', EMAIL: 'email', CODE: 'code', JSON: 'json',
  PHONE: 'phone', COLOR: 'color', COMMAND: 'command', OTP: 'otp', IMAGE: 'image'
};

// TTL par type (en ms) - Temporal Intelligence
const TTL = {
  [Type.OTP]: 2 * 60 * 1000,        // 2 minutes
  [Type.URL]: 7 * 24 * 60 * 60 * 1000,  // 7 jours
  [Type.CODE]: 30 * 24 * 60 * 60 * 1000, // 30 jours
  [Type.COMMAND]: 30 * 24 * 60 * 60 * 1000,
  [Type.COLOR]: 14 * 24 * 60 * 60 * 1000,
  [Type.EMAIL]: 14 * 24 * 60 * 60 * 1000,
  [Type.PHONE]: 14 * 24 * 60 * 60 * 1000,
  [Type.TEXT]: 3 * 24 * 60 * 60 * 1000,  // 3 jours
  [Type.JSON]: 7 * 24 * 60 * 60 * 1000,
  [Type.IMAGE]: 14 * 24 * 60 * 60 * 1000  // 14 jours
};

// ═══════════════════════════════════════════════════════════════════════════════
// COLOR INTELLIGENCE
// ═══════════════════════════════════════════════════════════════════════════════
const cssColorNames = {
  black: '#000000', silver: '#c0c0c0', gray: '#808080', white: '#ffffff',
  maroon: '#800000', red: '#ff0000', purple: '#800080', fuchsia: '#ff00ff',
  green: '#008000', lime: '#00ff00', olive: '#808000', yellow: '#ffff00',
  navy: '#000080', blue: '#0000ff', teal: '#008080', aqua: '#00ffff',
  orange: '#ffa500', aliceblue: '#f0f8ff', antiquewhite: '#faebd7', aquamarine: '#7fffd4',
  azure: '#f0ffff', beige: '#f5f5dc', bisque: '#ffe4c4', blanchedalmond: '#ffebcd',
  blueviolet: '#8a2be2', brown: '#a52a2a', burlywood: '#deb887', cadetblue: '#5f9ea0',
  chartreuse: '#7fff00', chocolate: '#d2691e', coral: '#ff7f50', cornflowerblue: '#6495ed',
  cornsilk: '#fff8dc', crimson: '#dc143c', darkblue: '#00008b', darkcyan: '#008b8b',
  darkgoldenrod: '#b8860b', darkgray: '#a9a9a9', darkgreen: '#006400', darkkhaki: '#bdb76b',
  darkmagenta: '#8b008b', darkolivegreen: '#556b2f', darkorange: '#ff8c00', darkorchid: '#9932cc',
  darkred: '#8b0000', darksalmon: '#e9967a', darkseagreen: '#8fbc8f', darkslateblue: '#483d8b',
  darkslategrey: '#2f4f4f', darkturquoise: '#00ced1', darkviolet: '#9400d3', deeppink: '#ff1493',
  deepskyblue: '#00bfff', dimgray: '#696969', dodgerblue: '#1e90ff', firebrick: '#b22222',
  floralwhite: '#fffaf0', forestgreen: '#228b22', gainsboro: '#dcdcdc', ghostwhite: '#f8f8ff',
  gold: '#ffd700', goldenrod: '#daa520', greenyellow: '#adff2f', honeydew: '#f0fff0',
  hotpink: '#ff69b4', indianred: '#cd5c5c', indigo: '#4b0082', ivory: '#fffff0',
  khaki: '#f0e68c', lavender: '#e6e6fa', lavenderblush: '#fff0f5', lawngreen: '#7cfc00',
  lemonchiffon: '#fffacd', lightblue: '#add8e6', lightcoral: '#f08080', lightcyan: '#e0ffff',
  lightgray: '#d3d3d3', lightgreen: '#90ee90', lightpink: '#ffb6c1', lightsalmon: '#ffa07a',
  lightseagreen: '#20b2aa', lightskyblue: '#87cefa', lightslategrey: '#778899', lightsteelblue: '#b0c4de',
  lightyellow: '#ffffe0', limegreen: '#32cd32', linen: '#faf0e6', mediumaquamarine: '#66cdaa',
  mediumblue: '#0000cd', mediumorchid: '#ba55d3', mediumpurple: '#9370db', mediumseagreen: '#3cb371',
  mediumslateblue: '#7b68ee', mediumspringgreen: '#00fa9a', mediumturquoise: '#48d1cc', mediumvioletred: '#c71585',
  midnightblue: '#191970', mintcream: '#f5fffa', mistyrose: '#ffe4e1', moccasin: '#ffe4b5',
  navajowhite: '#ffdead', oldlace: '#fdf5e6', olivedrab: '#6b8e23', orangered: '#ff4500',
  orchid: '#da70d6', palegoldenrod: '#eee8aa', palegreen: '#98fb98', paleturquoise: '#afeeee',
  palevioletred: '#db7093', papayawhip: '#ffefd5', peachpuff: '#ffdab9', peru: '#cd853f',
  pink: '#ffc0cb', plum: '#dda0dd', powderblue: '#b0e0e6', rosybrown: '#bc8f8f',
  royalblue: '#4169e1', saddlebrown: '#8b4513', salmon: '#fa8072', sandybrown: '#f4a460',
  seagreen: '#2e8b57', seashell: '#fff5ee', sienna: '#a0522d', snow: '#fffafa',
  springgreen: '#00ff7f', steelblue: '#4682b4', tan: '#d2b48c', thistle: '#d8bfd8',
  tomato: '#ff6347', turquoise: '#40e0d0', violet: '#ee82ee', wheat: '#f5deb3',
  whitesmoke: '#f5f5f5', yellowgreen: '#9acd32', rebeccapurple: '#663399'
};

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (result) return { r: parseInt(result[1], 16), g: parseInt(result[2], 16), b: parseInt(result[3], 16) };
  const short = /^#?([a-f\d])([a-f\d])([a-f\d])$/i.exec(hex);
  if (short) return { r: parseInt(short[1] + short[1], 16), g: parseInt(short[2] + short[2], 16), b: parseInt(short[3] + short[3], 16) };
  return null;
}

function rgbToHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  let h, s, l = (max + min) / 2;
  if (max === min) { h = s = 0; }
  else {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }
  return { h: Math.round(h * 360), s: Math.round(s * 100), l: Math.round(l * 100) };
}

function hslToRgb(h, s, l) {
  h /= 360; s /= 100; l /= 100;
  let r, g, b;
  if (s === 0) {
    r = g = b = l; // achromatic
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;
    r = hue2rgb(p, q, h + 1/3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1/3);
  }
  return { r: Math.round(r * 255), g: Math.round(g * 255), b: Math.round(b * 255) };
}

function getComplementaryColor(r, g, b) {
  const hsl = rgbToHsl(r, g, b);
  const hComp = (hsl.h + 180) % 360;
  const rgbComp = hslToRgb(hComp, hsl.s, hsl.l);
  const hexComp = '#' + ((1 << 24) + (rgbComp.r << 16) + (rgbComp.g << 8) + rgbComp.b).toString(16).slice(1).toUpperCase();
  return {
    hex: hexComp,
    rgb: `rgb(${rgbComp.r}, ${rgbComp.g}, ${rgbComp.b})`,
    hsl: `hsl(${hComp}, ${hsl.s}%, ${hsl.l}%)`
  };
}

function extractColorFromCSS(content) {
  const t = content.trim();
  
  // Hex pattern
  const hexMatch = t.match(/#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})\b/);
  if (hexMatch) return hexMatch[0];
  
  // rgb/rgba pattern
  const rgbMatch = t.match(/rgba?\s*\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*[\d.]+\s*)?\)/i);
  if (rgbMatch) return rgbMatch[0];
  
  // hsl/hsla pattern
  const hslMatch = t.match(/hsla?\s*\(\s*\d{1,3}\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%\s*(?:,\s*[\d.]+\s*)?\)/i);
  if (hslMatch) return hslMatch[0];
  
  // CSS names
  const words = t.match(/\b[a-zA-Z]+\b/g);
  if (words) {
    for (const word of words) {
      const lower = word.toLowerCase();
      if (cssColorNames[lower]) {
        return lower;
      }
    }
  }
  return null;
}

function detectColor(content) {
  const t = content.trim();
  let colorStr = null;
  
  if (/^#?([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(t)) {
    colorStr = t;
  }
  else if (/^rgba?\s*\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*(?:,\s*[\d.]+\s*)?\)$/i.test(t)) {
    colorStr = t;
  }
  else if (/^hsla?\s*\(\s*\d{1,3}\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%\s*(?:,\s*[\d.]+\s*)?\)$/i.test(t)) {
    colorStr = t;
  }
  else {
    colorStr = extractColorFromCSS(t);
  }
  
  if (!colorStr) return null;
  
  let r, g, b, a = 1;
  
  if (/^#?([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(colorStr)) {
    const rgb = hexToRgb(colorStr);
    if (!rgb) return null;
    r = rgb.r; g = rgb.g; b = rgb.b;
  }
  else if (colorStr.toLowerCase().startsWith('rgb')) {
    const match = colorStr.match(/rgba?\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*([\d.]+)\s*)?\)/i);
    if (!match) return null;
    r = parseInt(match[1]);
    g = parseInt(match[2]);
    b = parseInt(match[3]);
    if (match[4]) a = parseFloat(match[4]);
    if (r > 255 || g > 255 || b > 255) return null;
  }
  else if (colorStr.toLowerCase().startsWith('hsl')) {
    const match = colorStr.match(/hsla?\s*\(\s*(\d{1,3})\s*,\s*(\d{1,3})%\s*,\s*(\d{1,3})%\s*(?:,\s*([\d.]+)\s*)?\)/i);
    if (!match) return null;
    const h = parseInt(match[1]);
    const s = parseInt(match[2]);
    const l = parseInt(match[3]);
    if (match[4]) a = parseFloat(match[4]);
    if (h > 360 || s > 100 || l > 100) return null;
    const rgb = hslToRgb(h, s, l);
    r = rgb.r; g = rgb.g; b = rgb.b;
  }
  else {
    const hex = cssColorNames[colorStr.toLowerCase()];
    if (!hex) return null;
    const rgb = hexToRgb(hex);
    if (!rgb) return null;
    r = rgb.r; g = rgb.g; b = rgb.b;
  }
  
  const hexVal = '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1).toUpperCase();
  const hsl = rgbToHsl(r, g, b);
  const rgbVal = `rgb(${r}, ${g}, ${b})`;
  const hslVal = `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)`;
  
  const complementary = getComplementaryColor(r, g, b);
  
  return {
    hex: hexVal,
    rgb: rgbVal,
    hsl: hslVal,
    complementary: complementary,
    preview: hexVal,
    alpha: a,
    originalString: colorStr
  };
}

// ═══════════════════════════════════════════════════════════════════════════════
// URL INTELLIGENCE - Clean + Fetch Title
// ═══════════════════════════════════════════════════════════════════════════════
function decodeHTMLEntities(str) {
  if (!str) return str;
  return str
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function cleanUrl(url) {
  try {
    const u = new URL(url);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 
     'fbclid', 'gclid', 'gclsrc', 'dclid', 'clickid', 'msclkid', 'ref', 'source', 
     'mc_cid', 'mc_eid', '_ga', '_gl', 'si', 'feature', 'affiliate', 'ad_id', 
     'campaign_id', 'ns_source', 'ns_mchannel', 's_kwcid', 'yclid', 'twclid'].forEach(p => u.searchParams.delete(p));
    return u.toString();
  } catch { return url; }
}

function fetchUrlMetadata(url) {
  return new Promise((resolve) => {
    try {
      const urlObj = new URL(url);
      const protocol = urlObj.protocol === 'https:' ? https : http;
      const req = protocol.get(url, { timeout: 3000, headers: { 'User-Agent': 'Mozilla/5.0' } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          fetchUrlMetadata(res.headers.location).then(resolve);
          return;
        }
        let data = '';
        res.on('data', chunk => { data += chunk; if (data.length > 50000) res.destroy(); });
        res.on('end', () => {
          const titleMatch = data.match(/<title[^>]*>([^<]+)<\/title>/i);
          let title = titleMatch ? titleMatch[1].trim() : null;
          if (title) {
            title = decodeHTMLEntities(title).substring(0, 100);
          }
          const faviconMatch = data.match(/<link[^>]*rel=["'](?:shortcut )?icon["'][^>]*href=["']([^"']+)["']/i);
          let favicon = null;
          if (faviconMatch) {
            favicon = faviconMatch[1].startsWith('http') ? faviconMatch[1] : urlObj.origin + (faviconMatch[1].startsWith('/') ? '' : '/') + faviconMatch[1];
          } else {
            favicon = urlObj.origin + '/favicon.ico';
          }
          resolve({ title, favicon, domain: urlObj.hostname });
        });
      });
      req.on('error', () => resolve({ title: null, favicon: null, domain: urlObj.hostname }));
      req.on('timeout', () => { req.destroy(); resolve({ title: null, favicon: null, domain: urlObj.hostname }); });
    } catch { resolve({ title: null, favicon: null, domain: null }); }
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// CODE INTELLIGENCE - Detect Language
// ═══════════════════════════════════════════════════════════════════════════════
function detectCodeLanguage(content) {
  const patterns = [
    [/^(import|from)\s+[\w.]+|def\s+\w+\(|print\s*\(|class\s+\w+.*:$/m, 'python'],
    [/^(const|let|var)\s+\w+\s*=|=>\s*{|function\s+\w+\s*\(|console\.(log|error)/m, 'javascript'],
    [/^(interface|type)\s+\w+|:\s*(string|number|boolean|any)\b/m, 'typescript'],
    [/^(fn|let|mut|pub|use|impl|struct|enum)\s/m, 'rust'],
    [/^(func|package|import|go|defer|chan)\s/m, 'go'],
    [/^(public|private|class|void|int|String)\s.*{$/m, 'java'],
    [/^(<?php|namespace|use\s+[\w\\]+;|\$\w+\s*=)/m, 'php'],
    [/<\/?[a-z][\s\S]*>/i, 'html'],
    [/^[\w-]+\s*:\s*[^;]+;|^\.[\w-]+\s*{|^#[\w-]+\s*{/m, 'css'],
    [/^(SELECT|INSERT|UPDATE|DELETE|CREATE|DROP|ALTER)\s/im, 'sql'],
    [/^(docker|kubectl|helm)\s/m, 'docker'],
    [/^git\s+(clone|pull|push|commit|checkout|merge|rebase)/m, 'git'],
    [/^(npm|yarn|pnpm)\s+(install|run|start|build|test)/m, 'npm'],
    [/^(sudo|chmod|chown|ls|cd|cat|grep|awk|sed|curl|wget|ssh)\s/m, 'bash']
  ];
  for (const [pattern, lang] of patterns) {
    if (pattern.test(content)) return lang;
  }
  return 'text';
}

// ═══════════════════════════════════════════════════════════════════════════════
// COMMAND INTELLIGENCE
// ═══════════════════════════════════════════════════════════════════════════════
function analyzeCommand(content) {
  const dangerous = /rm\s+-rf|sudo\s+rm|dd\s+if=|mkfs\.|shutdown|reboot|:\(\)\{|>\s*\/dev\/sd|\|\s*(bash|sh|zsh)\b|chown\s+-R\s+\/|chmod\s+-R\s+\/|>\s*\/etc\//i.test(content);
  const lang = detectCodeLanguage(content);
  return { language: lang, isDangerous: dangerous };
}

// ═══════════════════════════════════════════════════════════════════════════════
// OTP DETECTION
// ═══════════════════════════════════════════════════════════════════════════════
function detectOTP(content) {
  const t = content.trim();
  if (/^\d{4,8}$/.test(t)) {
    const n = parseInt(t);
    if (n >= 1000 && n <= 99999999) return { code: t, expiresAt: Date.now() + TTL[Type.OTP] };
  }
  return null;
}

// ═══════════════════════════════════════════════════════════════════════════════
// IMAGE DETECTION FROM CLIPBOARD
// ═══════════════════════════════════════════════════════════════════════════════
function detectImage() {
  try {
    const image = clipboard.readImage();
    if (!image.isEmpty()) {
      const size = image.getSize();
      const dataUrl = image.toDataURL();
      return {
        width: size.width,
        height: size.height,
        dataUrl: dataUrl,
        preview: dataUrl.substring(0, 100) + '...'
      };
    }
  } catch (e) {
    // No image in clipboard
  }
  return null;
}

// ═══════════════════════════════════════════════════════════════════════════════
// MAIN CONTENT DETECTION
// ═══════════════════════════════════════════════════════════════════════════════
async function analyzeContent(content) {
  const t = content.trim();
  if (!t) return { type: Type.TEXT, data: {} };

  // Color
  const color = detectColor(t);
  if (color) return { type: Type.COLOR, data: color };

  // OTP
  const otp = detectOTP(t);
  if (otp) return { type: Type.OTP, data: otp };

  // URL
  if (/^(https?:\/\/|www\.)/i.test(t)) {
    const clean = cleanUrl(t);
    const meta = await fetchUrlMetadata(clean);
    return { type: Type.URL, data: { original: t, clean, ...meta } };
  }

  // Email
  if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(t)) {
    const domain = t.split('@')[1];
    return { type: Type.EMAIL, data: { email: t, domain } };
  }

  // Phone
  if (/^[\+]?[(]?[0-9]{1,4}[)]?[-\s\.]?[0-9]{1,4}[-\s\.]?[0-9]{1,9}$/.test(t) && t.replace(/\D/g, '').length >= 7) {
    const sanitized = sanitizePhoneNumber(t);
    const digits = sanitized.replace('+', '');
    return { type: Type.PHONE, data: { original: t, digits, formatted: sanitized } };
  }

  // JSON
  if (/^[\s]*[\[{]/.test(t)) {
    try { JSON.parse(t); return { type: Type.JSON, data: { valid: true, preview: t.substring(0, 50) } }; } catch { }
  }

  // Command
  if (/^(sudo|docker|git|npm|yarn|kubectl|curl|wget|ssh|chmod|chown|ls|cd|cat|grep|pip|python|node)\s/m.test(t)) {
    const cmd = analyzeCommand(t);
    return { type: Type.COMMAND, data: cmd };
  }

  // Code
  const lang = detectCodeLanguage(t);
  if (lang !== 'text' && t.length > 10) {
    return { type: Type.CODE, data: { language: lang, lines: t.split('\n').length } };
  }

  return { type: Type.TEXT, data: {} };
}

// ═══════════════════════════════════════════════════════════════════════════════
// SMART MEMORY - Track frequency
// ═══════════════════════════════════════════════════════════════════════════════
function updateFrequency(content) {
  const hash = content.substring(0, 100);
  return db.incrementFrequency(hash);
}

function getFrequency(content) {
  const hash = content.substring(0, 100);
  return db.incrementFrequency(hash) - 1;
}

// ═══════════════════════════════════════════════════════════════════════════════
// WINDOW
// ═══════════════════════════════════════════════════════════════════════════════
function createWindow() {
  mainWindow = new BrowserWindow({
    width: 420, height: 600, frame: false, transparent: true, resizable: false,
    alwaysOnTop: true, skipTaskbar: true, show: false,
    webPreferences: { nodeIntegration: false, contextIsolation: true, preload: path.join(__dirname, 'preload.js') }
  });
  mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  mainWindow.on('blur', () => { if (mainWindow && !mainWindow.webContents.isDevToolsOpened()) mainWindow.hide(); });
}

function showWindow() {
  if (!mainWindow) return;
  try {
    const cursor = screen.getCursorScreenPoint();
    const display = screen.getDisplayNearestPoint(cursor);
    const { x, y, width, height } = display.workArea;
    const wx = Math.max(x, Math.min(cursor.x - 210, x + width - 440));
    const wy = Math.max(y, Math.min(cursor.y - 50, y + height - 620));
    mainWindow.setPosition(wx, wy);
    mainWindow.show();
    mainWindow.focus();
    mainWindow.webContents.send('window-shown');
  } catch (e) {
    console.error('showWindow error:', e);
    mainWindow.show();
    mainWindow.focus();
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// TRAY
// ═══════════════════════════════════════════════════════════════════════════════
function createTray() {
  const iconPath = path.join(__dirname, '../assets/icon.png');
  let trayIcon = nativeImage.createFromPath(iconPath);

  // Resize for tray (16x16 on most systems, 22x22 on some Linux)
  trayIcon = trayIcon.resize({ width: 22, height: 22 });

  tray = new Tray(trayIcon);
  tray.setToolTip('ClipIntelli');
  tray.setContextMenu(Menu.buildFromTemplate([
    { label: 'Ouvrir (Alt+V)', click: showWindow },
    { type: 'separator' },
    { label: 'Quitter', click: () => { app.isQuitting = true; app.quit(); } }
  ]));
  tray.on('double-click', showWindow);
}

// ═══════════════════════════════════════════════════════════════════════════════
// CLIPBOARD MONITORING
// ═══════════════════════════════════════════════════════════════════════════════
let lastImageHash = '';

function detectSmartOTP(content) {
  const t = content.trim();
  if (/^\d{4,8}$/.test(t)) return null; // Already clean
  
  const hasTrigger = /code|verification|otp|secu|mdp|pass|identifiant|token/i.test(t);
  if (!hasTrigger) return null;
  
  // Look for 4 to 8 digit code
  const match = t.match(/\b\d{4,8}\b/) || t.match(/\b\d{2,4}(?:[-\s]\d{2,4})+\b/);
  if (match) {
    const clean = match[0].replace(/[-\s]/g, '');
    if (clean.length >= 4 && clean.length <= 8) {
      return { code: clean, original: content };
    }
  }
  return null;
}

function detectAndCleanEmail(content) {
  const t = content.trim();
  if (t.toLowerCase().startsWith('mailto:')) {
    return t.substring(7).trim();
  }
  const match = t.match(/([^\s@<>]+@[^\s@<>]+\.[^\s@<>]+)/i);
  if (match && match[0] !== t) {
    return match[0];
  }
  return null;
}

function sanitizePhoneNumber(phone) {
  let startsWithPlus = phone.trim().startsWith('+');
  let digits = phone.replace(/\D/g, '');
  
  if (digits.startsWith('0') && digits.length === 10) {
    digits = '33' + digits.substring(1);
    startsWithPlus = true;
  }
  else if (digits.startsWith('330') && digits.length === 12) {
    digits = '33' + digits.substring(3);
    startsWithPlus = true;
  }
  return (startsWithPlus ? '+' : '') + digits;
}

function detectAndCleanPhone(content) {
  const t = content.trim();
  if (/^[\+\d\s\-\(\).]{7,25}$/.test(t)) {
    const digits = t.replace(/\D/g, '');
    if (digits.length >= 7 && digits.length <= 15) {
      const sanitized = sanitizePhoneNumber(t);
      if (sanitized !== t) return sanitized;
    }
  }
  return null;
}

function isSmartPinCandidate(content, type, frequency) {
  if (frequency >= 5) return true;
  const t = content.trim();
  if (/bearer|api[-_]?key|secret[-_]?token|private[-_]?key|ssh-rsa|-----BEGIN/i.test(t)) {
    return true;
  }
  if (/^(postgres|mongodb|mysql|redis):\/\//i.test(t)) {
    return true;
  }
  return false;
}

function startClipboardMonitoring() {
  console.log('[ClipIntelli] Starting clipboard monitoring...');
  lastClipboardContent = clipboard.readText();
  console.log('[ClipIntelli] Initial clipboard:', lastClipboardContent ? lastClipboardContent.substring(0, 30) : 'empty');

  clipboardInterval = setInterval(async () => {
    try {
      // Check for image first
      const imageData = detectImage();
      const imageHash = imageData ? imageData.dataUrl.substring(0, 100) : '';
      
      if (imageData && imageHash !== lastImageHash) {
        console.log('[ClipIntelli] New image detected:', imageData.width + 'x' + imageData.height);
        lastImageHash = imageHash;

        const newItem = {
          id: uuidv4(),
          type: Type.IMAGE,
          data: { width: imageData.width, height: imageData.height, dataUrl: imageData.dataUrl },
          timestamp: Date.now(),
          expiresAt: Date.now() + TTL[Type.IMAGE],
          frequency: 1,
          pinned: false
        };

        db.addItem(newItem);
        console.log('[ClipIntelli] Saved image, total items:', db.getCount());
        if (mainWindow) mainWindow.webContents.send('new-item', newItem);
        return;
      }

      // Check for text
      let current = clipboard.readText();
      if (current && current !== lastClipboardContent && current.trim().length > 0) {
        let cleanedText = current;
        let wasCleaned = false;
        let otpData = null;

        // 1. URL tracking removal
        if (/^(https?:\/\/|www\.)/i.test(current.trim())) {
          const cleaned = cleanUrl(current.trim());
          if (cleaned !== current) {
            cleanedText = cleaned;
            wasCleaned = true;
          }
        }
        // 2. OTP Extraction
        else {
          const otp = detectSmartOTP(current);
          if (otp) {
            cleanedText = otp.code;
            otpData = otp;
            wasCleaned = true;
          } else {
            // 3. Email Extraction
            const email = detectAndCleanEmail(current);
            if (email) {
              cleanedText = email;
              wasCleaned = true;
            } else {
              // 4. Phone Extraction
              const phone = detectAndCleanPhone(current);
              if (phone) {
                cleanedText = phone;
                wasCleaned = true;
              }
            }
          }
        }

        if (wasCleaned) {
          console.log('[ClipIntelli] Auto-cleaning clipboard:', current.substring(0, 30), '->', cleanedText);
          clipboard.writeText(cleanedText);
          current = cleanedText;
        }

        lastClipboardContent = current;

        const analysis = await analyzeContent(current);
        const frequency = updateFrequency(current);
        const ttl = TTL[analysis.type] || TTL[Type.TEXT];

        if (analysis.type === Type.OTP && otpData) {
          analysis.data.originalText = otpData.original;
        }

        const newItem = {
          id: uuidv4(),
          content: current,
          type: analysis.type,
          data: analysis.data,
          timestamp: Date.now(),
          expiresAt: Date.now() + ttl,
          frequency,
          pinned: isSmartPinCandidate(current, analysis.type, frequency)
        };

        db.addItem(newItem);
        console.log('[ClipIntelli] Saved item, total items:', db.getCount());

        if (mainWindow) mainWindow.webContents.send('new-item', newItem);
      }
    } catch (e) {
      console.error('[ClipIntelli] Error:', e);
    }
  }, 400);

  // Cleanup expired items
  setInterval(() => {
    const cleaned = db.cleanExpired();
    if (cleaned > 0) {
      console.log('[ClipIntelli] Cleaned', cleaned, 'expired items');
      if (mainWindow) mainWindow.webContents.send('items-updated');
    }
  }, 30000);
}

// ═══════════════════════════════════════════════════════════════════════════════
// IPC HANDLERS
// ═══════════════════════════════════════════════════════════════════════════════
function setupIPC() {
  console.log('[IPC] Setting up handlers...');
  
  ipcMain.handle('get-items', () => {
    const historyLimit = db.getSetting('historyLimit', 500);
    const items = db.getItems(historyLimit);
    console.log('[IPC] get-items:', items.length, 'items');
    return items;
  });

  ipcMain.handle('get-frequent', () => {
    return db.getFrequent(30);
  });

  ipcMain.handle('get-temporary', () => {
    return db.getByType(Type.OTP);
  });

  ipcMain.handle('delete', (_, id) => {
    return db.deleteItem(id);
  });

  ipcMain.handle('pin', (_, id) => {
    return db.togglePin(id);
  });

  ipcMain.handle('copy', (_, text) => {
    clipboard.writeText(text);
    lastClipboardContent = text;
    return true;
  });

  ipcMain.handle('open-url', (_, url) => { shell.openExternal(url); return true; });
  ipcMain.handle('open-whatsapp', (_, phone) => { shell.openExternal(`https://wa.me/${phone.replace(/\D/g, '')}`); return true; });
  ipcMain.handle('open-email', (_, email) => { shell.openExternal(`mailto:${email}`); return true; });
  ipcMain.handle('open-external', (_, url) => { shell.openExternal(url); return true; });
  ipcMain.handle('hide', () => { if (mainWindow) mainWindow.hide(); return true; });
  ipcMain.handle('clear-all', () => { db.clearAll(); return true; });

  // Settings handlers
  ipcMain.handle('get-setting', (_, key) => {
    return db.getSetting(key);
  });

  ipcMain.handle('set-setting', (_, key, value) => {
    db.setSetting(key, value);
    return true;
  });

  ipcMain.handle('save-image', (_, dataUrl, filename) => {
    const fs = require('fs');
    const { dialog } = require('electron');
    const path = require('path');
    const base64Data = dataUrl.replace(/^data:image\/\w+;base64,/, '');
    const defaultPath = path.join(require('os').homedir(), 'Downloads', filename || `clip-${Date.now()}.png`);
    
    fs.writeFileSync(defaultPath, Buffer.from(base64Data, 'base64'));
    shell.showItemInFolder(defaultPath);
    return defaultPath;
  });

  ipcMain.handle('copy-image', (_, dataUrl) => {
    const { nativeImage } = require('electron');
    const img = nativeImage.createFromDataURL(dataUrl);
    clipboard.writeImage(img);
    return true;
  });

  ipcMain.handle('explain-command', async (event, id) => {
    const item = db.getItem(id);
    if (!item) {
      throw new Error('Élément introuvable');
    }
    if (item.data && item.data.explanation) {
      return item.data.explanation;
    }

    // Check if AI is enabled
    const aiEnabled = db.getSetting('aiEnabled', true);
    if (!aiEnabled) {
      throw new Error('IA désactivée. Activez-la dans les paramètres.');
    }

    const apiKey = db.getSetting('apiKey', '');
    if (!apiKey) {
      throw new Error('Clé API manquante. Configurez-la dans les paramètres.');
    }

    try {
      const { createDeepInfra } = require('@ai-sdk/deepinfra');
      const { streamText } = require('ai');

      const deepinfra = createDeepInfra({ apiKey });

      const result = streamText({
        model: deepinfra('meta-llama/Llama-3.3-70B-Instruct-Turbo'),
        prompt: `Explique en une seule phrase très courte (maximum 150 caractères, en français) ce que fait précisément cette commande terminal :\n\n${item.content}`,
        maxTokens: 150,
      });

      let fullText = '';
      for await (const delta of result.textStream) {
        fullText += delta;
        event.sender.send('explain-stream', { id, text: fullText });
      }

      const newData = { ...item.data, explanation: fullText.trim() };
      db.updateItem(id, { data: newData });

      return fullText.trim();
    } catch (err) {
      console.error('[ClipIntelli] explain-command error:', err);
      throw new Error('Erreur IA: ' + (err.message || 'Vérifiez votre connexion ou clé API'));
    }
  });
}

// ═══════════════════════════════════════════════════════════════════════════════
// APP LIFECYCLE
// ═══════════════════════════════════════════════════════════════════════════════
app.whenReady().then(async () => {
  await initDatabase();
  createWindow();
  createTray();
  setupIPC();
  startClipboardMonitoring();
  globalShortcut.register('Alt+V', showWindow);
});

app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });
app.on('activate', () => { if (!mainWindow) createWindow(); });
app.on('before-quit', () => {
  app.isQuitting = true;
  if (clipboardInterval) clearInterval(clipboardInterval);
  globalShortcut.unregisterAll();
  if (db) db.close();
});