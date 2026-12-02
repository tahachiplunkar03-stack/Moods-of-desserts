const fs = require('fs');
const path = require('path');

// 0. Ensure Android Launcher Icons & Assets are completely updated
try {
  require('./update-logo.js');
} catch (e) {
  console.warn('update-logo warning:', e);
}

const srcPath = path.join(__dirname, 'moods-app-full.html');
let html = fs.readFileSync(srcPath, 'utf8');

// 1. Mobile Full Screen Viewport Meta Tag
html = html.replace(
  /<meta name="viewport"[^>]*>/,
  '<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">'
);

// 2. Add Google Identity Services script into head
if (!html.includes('accounts.google.com/gsi/client')) {
  html = html.replace(
    '<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>',
    '<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>\n<script src="https://accounts.google.com/gsi/client" async defer></script>'
  );
}

// 3. OTA Instant Bootloader in <head>
const otaBootloader = `
<script>
(function() {
  try {
    var o = localStorage.getItem('mod_live_ota_html');
    var b = parseInt(localStorage.getItem('mod_live_ota_build') || '0', 10);
    // Auto-heal: Purge corrupt cache
    if (o && o.indexOf('<style' + '>body{display:none') !== -1) {
      localStorage.removeItem('mod_live_ota_html');
      localStorage.removeItem('mod_live_ota_build');
      localStorage.removeItem('mod_live_ota_ver');
      o = null;
    }
    if (o && b > 1 && !window.__is_ota_active) {
      window.__is_ota_active = true;
      document.open();
      document.write(o);
      document.close();
    }
  } catch (e) {
    console.warn('OTA bootloader error:', e);
  }
})();
</script>`;

if (!html.includes('__is_ota_active')) {
  html = html.replace('<head>', '<head>' + otaBootloader);
}

// 4. Mobile Screen Reset CSS: 100% width, height, safe areas, no horizontal overflow
const mobileResetCss = `
*, *::before, *::after { box-sizing: border-box; }
html {
  width: 100%;
  height: 100%;
  margin: 0;
  padding: 0;
  overflow-x: hidden;
  scroll-behavior: smooth;
  scroll-padding-top: 104px;
  -webkit-text-size-adjust: 100%;
}
body {
  width: 100%;
  max-width: 100vw;
  min-height: 100vh;
  min-height: 100dvh;
  min-height: -webkit-fill-available;
  margin: 0;
  padding: 0;
  overflow-x: hidden;
  position: relative;
  background: radial-gradient(70% 35% at 85% 0%,rgba(232,128,79,.10),transparent),#2A0E25;
  background-color: #2A0E25;
}`;

html = html.replace(/html\{scroll-behavior:smooth;scroll-padding-top:104px\}\s*body\{position:relative;background:radial-gradient\(70% 35% at 85% 0%,rgba\(232,128,79,\.10\),transparent\),#2A0E25\}/, mobileResetCss);

// 5. Ensure Hero Section completely fills mobile screen height
html = html.replace('min-h-[85vh]', 'min-h-[95vh] md:min-h-[85vh]');

// 6. In-App Live Update Modal AND Admin Dashboard Modal - Placed BEFORE main <script> tag
const injectedModalsHtml = `
<!-- In-App Live OTA Update Modal -->
<div id="upd-modal" class="fixed inset-0 z-[99] hidden place-items-center bg-espresso/85 px-5 backdrop-blur-md">
  <div class="glass relative max-h-[92vh] w-full max-w-sm rounded-3xl p-7 text-center pop border border-gold/30 shadow-2xl">
    <div class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gold/15 text-gold text-2xl">✨</div>
    <span class="gold mt-3 inline-block rounded-full px-3 py-0.5 text-[10px] font-bold">New Update Available</span>
    <h3 class="mt-2 font-serif text-2xl font-bold" id="upd-title">Update Available</h3>
    <p class="mt-1 text-xs text-gold font-medium" id="upd-ver">v1.0.7</p>
    <div class="mt-4 rounded-2xl bg-espresso/60 p-4 text-left border border-gold/10">
      <p class="text-[11px] uppercase tracking-wider text-cream/50 font-semibold">What's New:</p>
      <p class="mt-1 text-xs leading-relaxed text-cream/80" id="upd-notes">Brand new adaptive app logo, Admin Dashboard, per-km delivery charges & multi-method login.</p>
    </div>
    <div class="mt-6 flex flex-col gap-2">
      <button id="upd-apply-btn" type="button" class="gold w-full rounded-full px-6 py-3.5 text-sm font-semibold transition active:scale-95 shadow-lg shadow-gold/20 flex items-center justify-center gap-2">
        <span>Update Now</span>
      </button>
      <button id="upd-later-btn" type="button" class="text-xs text-cream/50 py-2">Maybe later</button>
    </div>
  </div>
</div>

<!-- Admin Dashboard Modal -->
<div id="admin-modal" class="fixed inset-0 z-[98] hidden place-items-center bg-espresso/90 px-4 py-6 backdrop-blur-md overflow-y-auto">
  <div class="glass relative max-h-[92vh] w-full max-w-lg rounded-3xl p-6 text-left pop border border-gold/40 shadow-2xl overflow-y-auto">
    <!-- Header -->
    <div class="flex items-center justify-between pb-4 border-b border-gold/20">
      <div class="flex items-center gap-2.5">
        <span class="text-2xl">👑</span>
        <div>
          <h3 class="font-serif text-xl font-bold text-cream">MOD Admin Portal</h3>
          <p class="text-[11px] text-gold font-medium">Burondi Naka Store & Orders Manager</p>
        </div>
      </div>
      <button id="admin-close-btn" type="button" class="grid h-8 w-8 place-items-center rounded-full bg-cream/10 text-cream/70 hover:text-white transition active:scale-95 text-sm font-bold">✕</button>
    </div>

    <!-- Admin Navigation Tabs -->
    <div class="mt-4 flex gap-1 rounded-2xl bg-espresso/60 p-1 border border-gold/15">
      <button type="button" data-atab="orders" id="admin-tab-orders" class="flex-1 rounded-xl py-2 text-[11px] font-semibold transition gold shadow">📦 Orders</button>
      <button type="button" data-atab="prices" id="admin-tab-prices" class="flex-1 rounded-xl py-2 text-[11px] font-semibold transition text-cream/70 hover:text-white">💰 Item Prices</button>
      <button type="button" data-atab="store" id="admin-tab-store" class="flex-1 rounded-xl py-2 text-[11px] font-semibold transition text-cream/70 hover:text-white">⚙️ Delivery & Store</button>
    </div>

    <!-- Tab 1: Orders Panel -->
    <div id="admin-panel-orders" class="mt-4">
      <div class="flex items-center justify-between mb-3">
        <span class="text-xs font-semibold text-cream/80" id="admin-orders-count">Recent Orders</span>
        <button type="button" id="admin-refresh-orders" class="text-[11px] text-gold hover:underline flex items-center gap-1 font-semibold">🔄 Refresh List</button>
      </div>
      <div id="admin-orders-list" class="space-y-3 max-h-[58vh] overflow-y-auto pr-1">
        <!-- Rendered dynamically -->
      </div>
    </div>

    <!-- Tab 2: Menu Item Prices Editor -->
    <div id="admin-panel-prices" class="mt-4 hidden space-y-3">
      <div class="flex flex-col gap-2">
        <input id="adm-price-search" type="search" placeholder="Search item name (e.g. Waffle, Pizza, Brownie)…" class="fld text-xs">
        <div class="flex items-center gap-2">
          <select id="adm-price-cat" class="fld text-xs flex-1"></select>
          <button type="button" id="adm-reset-all-prices" class="rounded-xl border border-red-400/35 px-3 py-2 text-[11px] font-semibold text-red-300 hover:bg-red-500/10 transition shrink-0">Reset All</button>
        </div>
      </div>
      <p class="text-[11px] text-cream/60" id="adm-prices-count">Menu Items</p>
      <div id="admin-prices-list" class="space-y-2 max-h-[48vh] overflow-y-auto pr-1">
        <!-- Rendered dynamically -->
      </div>
    </div>

    <!-- Tab 3: Store Status & Delivery Controls -->
    <div id="admin-panel-store" class="mt-4 hidden space-y-4">
      <div class="rounded-2xl border border-gold/20 bg-espresso/40 p-4 space-y-4">
        <div>
          <h4 class="font-serif text-sm font-semibold text-gold mb-2">Delivery Charge Settings</h4>
          <div class="rounded-xl bg-espresso/80 border border-gold/15 p-3 space-y-2.5">
            <div class="grid grid-cols-2 gap-2">
              <div>
                <label for="adm-del-charge" class="block text-[10px] text-cream/60 mb-1">Delivery Charge (₹)</label>
                <input id="adm-del-charge" type="number" min="0" step="1" placeholder="0 for Free" class="fld text-xs">
              </div>
              <div>
                <label for="adm-del-free-above" class="block text-[10px] text-cream/60 mb-1">Free Above ₹ (0 = Never)</label>
                <input id="adm-del-free-above" type="number" min="0" step="1" placeholder="e.g. 499" class="fld text-xs">
              </div>
            </div>
            <p id="adm-del-preview" class="text-[11px] text-gold/90"></p>
            <button type="button" id="adm-save-delivery" class="gold w-full rounded-full py-2 text-xs font-semibold shadow transition active:scale-95">
              Save Delivery Charge
            </button>
          </div>
        </div>

        <div class="pt-3 border-t border-gold/15">
          <h4 class="font-serif text-sm font-semibold text-gold mb-2">Cafe Status</h4>
          <div class="flex items-center justify-between p-3 rounded-xl bg-espresso/80 border border-gold/15">
            <div>
              <p class="text-xs font-semibold text-cream" id="adm-store-status-text">Store is Open</p>
              <p class="text-[10px] text-cream/50">Accepting orders on WhatsApp & UPI</p>
            </div>
            <button type="button" id="adm-toggle-store" class="rounded-full px-4 py-1.5 text-xs font-bold transition bg-green-500/20 text-green-400 border border-green-500/40">OPEN</button>
          </div>
        </div>

        <div class="pt-3 border-t border-gold/15">
          <p class="text-[11px] text-cream/60">Authorized Admin Numbers:</p>
          <div class="mt-1 flex flex-wrap gap-1.5 text-[11px] font-mono text-gold">
            <span class="rounded-lg bg-gold/10 px-2 py-0.5 border border-gold/20">+91 8149167088</span>
            <span class="rounded-lg bg-gold/10 px-2 py-0.5 border border-gold/20">+91 9579464602</span>
          </div>
        </div>

        <div class="pt-1">
          <button type="button" id="adm-exit-admin" class="text-xs text-red-300/80 hover:text-red-300 py-1 transition">
            Exit Admin Session
          </button>
        </div>
      </div>
    </div>
  </div>
</div>
`;

const mainScriptMarker = '<script>\n// ---- Supabase:';
if (!html.includes('id="admin-modal"')) {
  if (html.includes(mainScriptMarker)) {
    html = html.replace(mainScriptMarker, injectedModalsHtml + '\n' + mainScriptMarker);
  } else {
    html = html.replace('</body>', injectedModalsHtml + '\n</body>');
  }
}

// 7. Update bottom nav Orders & Account buttons for 100% reliable tap handling
const oldBottomNavButtons = `  <button id="tord" class="grid place-items-center gap-0.5 py-2"><i data-lucide="receipt" class="h-5 w-5"></i>Orders</button>
  <button id="tacc" class="grid place-items-center gap-0.5 py-2"><i data-lucide="user" class="h-5 w-5"></i>Account</button>`;

const newBottomNavButtons = `  <button type="button" id="tord" aria-label="Orders" class="grid place-items-center gap-0.5 py-2 cursor-pointer select-none transition active:scale-95 text-cream/70 hover:text-gold"><i data-lucide="receipt" class="h-5 w-5"></i><span>Orders</span></button>
  <button type="button" id="tacc" aria-label="Account" class="grid place-items-center gap-0.5 py-2 cursor-pointer select-none transition active:scale-95 text-cream/70 hover:text-gold"><i data-lucide="user" class="h-5 w-5"></i><span>Account</span></button>`;

if (html.includes(oldBottomNavButtons)) {
  html = html.replace(oldBottomNavButtons, newBottomNavButtons);
}

// 8. Inject Live In-App OTA Update, Multi-Auth, Per-KM Delivery & Admin Logic
const liveUpdateAndAdminLogic = `
// ---- Live In-App OTA Updates, Per-KM Delivery, Multi-Auth & Admin Logic ----
const CURRENT_VERSION = '1.0.10';
const CURRENT_BUILD = 11;
let pendingUpdate = null;
const GOOGLE_CLIENT_ID = '358742876615-YOUR_CLIENT_ID.apps.googleusercontent.com';
const LOCAL_ORDERS_KEY = 'mod_orders_cache';
const LOCAL_PROFILE_KEY = 'mod_profile_cache';
const REMOTE_VERSION_URL = 'https://raw.githubusercontent.com/tahachiplunkar03-stack/Moods-of-desserts/main/dist/version.json';
const REMOTE_HTML_URL = 'https://raw.githubusercontent.com/tahachiplunkar03-stack/Moods-of-desserts/main/dist/index.html';

// Admin Authorized Phone Numbers
const ADMIN_NUMBERS = ['8149167088', '9579464602'];

function cleanPhone(p) {
  return (p || '').toString().replace(/\\D/g, '').slice(-10);
}

function checkIsAdmin(phone) {
  const p = cleanPhone(phone || (P && P.phone) || (U && U.phone));
  if (ADMIN_NUMBERS.includes(p)) {
    try { localStorage.setItem('mod_is_admin', 'true'); } catch (e) {}
    return true;
  }
  try {
    return localStorage.getItem('mod_is_admin') === 'true';
  } catch (e) {
    return false;
  }
}

// Profile Cache Helper
function loadProfileCache() {
  try {
    const raw = localStorage.getItem('mod_profile_data');
    if (raw) {
      const d = JSON.parse(raw);
      if (d) {
        if (d.name) P.name = d.name;
        if (d.phone) P.phone = d.phone;
        if (d.mode) P.mode = d.mode;
        if (d.addr) P.addr = d.addr;
        if (d.area) P.area = d.area;
        if (d.pin) P.pin = d.pin;
        if (d.note) P.note = d.note;
      }
    }
    if (!P.mode) P.mode = 'Delivery';
    if (checkIsAdmin(P.phone)) {
      try { localStorage.setItem('mod_is_admin', 'true'); } catch (e) {}
    }
  } catch (e) {}
}

async function checkForAppUpdates(manual = false) {
  if (manual) toast('Checking for updates… ⏳');
  let remote = null;

  const versionUrls = [
    REMOTE_VERSION_URL + '?t=' + Date.now(),
    'https://cdn.jsdelivr.net/gh/tahachiplunkar03-stack/Moods-of-desserts@main/dist/version.json?t=' + Date.now()
  ];

  for (const vu of versionUrls) {
    try {
      const res = await fetch(vu, { cache: 'no-store' });
      if (res.ok) {
        remote = await res.json();
        if (remote && remote.build_number) break;
      }
    } catch (e) {
      console.warn('Version check error on:', vu, e);
    }
  }

  if (!remote && SB_ON) {
    try {
      const r = await sbf('/rest/v1/app_updates?select=*&order=build_number.desc&limit=1');
      if (r.data && r.data[0]) remote = r.data[0];
    } catch (e) {}
  }

  const activeBuild = parseInt(localStorage.getItem('mod_live_ota_build') || CURRENT_BUILD.toString(), 10);
  const activeVer = localStorage.getItem('mod_live_ota_ver') || CURRENT_VERSION;
  const appVerEl = document.getElementById('app-ver');
  if (appVerEl) appVerEl.textContent = activeVer;

  if (remote && remote.build_number > activeBuild) {
    pendingUpdate = remote;
    const ut = document.getElementById('upd-title'); if (ut) ut.textContent = remote.title || 'Update Available!';
    const uv = document.getElementById('upd-ver'); if (uv) uv.textContent = 'v' + remote.version;
    const un = document.getElementById('upd-notes'); if (un) un.textContent = remote.notes || 'Exciting new treats and performance improvements are ready!';
    const btn = document.getElementById('upd-apply-btn');
    if (btn) {
      btn.disabled = false;
      btn.innerHTML = '<span>Update Now</span>';
      btn.classList.remove('opacity-75', 'cursor-not-allowed');
    }
    const modal = document.getElementById('upd-modal');
    if (modal) {
      modal.classList.remove('hidden');
      modal.classList.add('grid');
    }
    if (window.lucide) lucide.createIcons();
  } else if (manual) {
    toast(\`You're on the latest version v\${activeVer} ✨\`);
  }
}

async function applyAppUpdate() {
  const btn = document.getElementById('upd-apply-btn');
  if (btn) {
    btn.disabled = true;
    btn.innerHTML = '<span class="inline-block animate-spin mr-2">⏳</span> Downloading…';
    btn.classList.add('opacity-75', 'cursor-not-allowed');
  }
  toast('Downloading & applying update… 🚀');

  if (!pendingUpdate) {
    try {
      const vRes = await fetch(REMOTE_VERSION_URL + '?t=' + Date.now(), { cache: 'no-store' });
      if (vRes.ok) pendingUpdate = await vRes.json();
    } catch (e) {}
    if (!pendingUpdate) pendingUpdate = { build_number: 8, version: '1.0.7' };
  }

  if (pendingUpdate.update_type === 'store' && pendingUpdate.download_url) {
    window.open(pendingUpdate.download_url, '_blank');
    const modal = document.getElementById('upd-modal');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('grid'); }
    return;
  }

  const endpoints = [
    REMOTE_HTML_URL + '?t=' + Date.now(),
    'https://cdn.jsdelivr.net/gh/tahachiplunkar03-stack/Moods-of-desserts@main/dist/index.html?t=' + Date.now()
  ];

  let newHtml = null;
  for (const url of endpoints) {
    try {
      const res = await fetch(url, { cache: 'no-store' });
      if (res.ok) {
        const text = await res.text();
        if (text && text.length > 50000 && text.includes('Moods of Desserts')) {
          newHtml = text;
          break;
        }
      }
    } catch (err) {
      console.warn('Endpoint fetch failed:', url, err);
    }
  }

  if (newHtml) {
    try {
      localStorage.setItem('mod_live_ota_html', newHtml);
      localStorage.setItem('mod_live_ota_build', String(pendingUpdate.build_number || 8));
      localStorage.setItem('mod_live_ota_ver', pendingUpdate.version || '1.0.7');
      if (btn) btn.innerHTML = '✨ Restarting…';
      toast('Update downloaded! Restarting app… ✨');
      setTimeout(() => {
        window.location.reload(true);
      }, 700);
      return;
    } catch (storageErr) {
      console.error('Storage error:', storageErr);
    }
  }

  toast('Update download could not complete. Retrying…');
  if (btn) {
    btn.disabled = false;
    btn.innerHTML = '<span>Retry Update</span>';
    btn.classList.remove('opacity-75', 'cursor-not-allowed');
  }
}

function openAccountSheet() {
  loadProfileCache();
  acct();
  sheet(true);
}

function openOrdersSheet() {
  trk();
  const o = document.getElementById('trk');
  if (o) {
    o.classList.remove('hidden');
    o.classList.add('grid');
  }
}

// Delivery Charge & Menu Item Price Management
const DELIVERY_CFG_KEY = 'mod_delivery_config';
const ITEM_PRICES_KEY = 'mod_item_prices';
let DEFAULT_ITEM_PRICES = null;

function getDeliverySettings() {
  try {
    const raw = localStorage.getItem(DELIVERY_CFG_KEY);
    if (raw) {
      const d = JSON.parse(raw);
      return {
        charge: Math.max(0, Math.round(Number(d.charge) || 0)),
        freeAbove: Math.max(0, Math.round(Number(d.freeAbove) || 0))
      };
    }
  } catch (e) {}
  return { charge: 0, freeAbove: 0 };
}

function saveDeliverySettings(charge, freeAbove) {
  const cfg = {
    charge: Math.max(0, Math.round(Number(charge) || 0)),
    freeAbove: Math.max(0, Math.round(Number(freeAbove) || 0))
  };
  try { localStorage.setItem(DELIVERY_CFG_KEY, JSON.stringify(cfg)); } catch (e) {}
  renderAdminDeliverySettings();
  bar();
  if (typeof acct === 'function') acct();
  return cfg;
}

function calcDeliveryFee(subtotal) {
  if (P.mode === 'Pickup' || !subtotal || subtotal <= 0) return 0;
  const cfg = getDeliverySettings();
  if (cfg.freeAbove > 0 && subtotal >= cfg.freeAbove) return 0;
  return cfg.charge;
}

function captureDefaultPrices() {
  if (DEFAULT_ITEM_PRICES || typeof ITEMS === 'undefined') return;
  DEFAULT_ITEM_PRICES = {};
  ITEMS.forEach(item => {
    item.v.forEach((variant, vi) => {
      DEFAULT_ITEM_PRICES[item.id + '-' + vi] = variant.p;
    });
  });
}

function getSavedItemPrices() {
  try {
    const raw = localStorage.getItem(ITEM_PRICES_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (e) {
    return {};
  }
}

function applyPriceMapToCatalog(priceMap) {
  captureDefaultPrices();
  if (typeof ITEMS === 'undefined' || typeof SKUS === 'undefined') return;
  const skuByKey = new Map(SKUS.map(s => [s.k, s]));
  ITEMS.forEach(item => {
    item.v.forEach((variant, vi) => {
      const k = item.id + '-' + vi;
      const base = DEFAULT_ITEM_PRICES ? DEFAULT_ITEM_PRICES[k] : variant.p;
      const next = (priceMap && Number(priceMap[k]) > 0) ? Math.round(Number(priceMap[k])) : base;
      variant.p = next;
      const sku = skuByKey.get(k);
      if (sku) sku.p = next;
    });
  });
}

function initPriceOverrides() {
  applyPriceMapToCatalog(getSavedItemPrices());
}

function refreshCatalogAndCart() {
  if (typeof grid === 'function') grid();
  if (typeof feat === 'function') feat();
  if (typeof bar === 'function') bar();
}

function setItemPrice(skuKey, newPrice) {
  const num = Math.round(Number(newPrice));
  if (!Number.isFinite(num) || num <= 0) return false;
  captureDefaultPrices();
  const map = getSavedItemPrices();
  if (DEFAULT_ITEM_PRICES && num === DEFAULT_ITEM_PRICES[skuKey]) {
    delete map[skuKey];
  } else {
    map[skuKey] = num;
  }
  try { localStorage.setItem(ITEM_PRICES_KEY, JSON.stringify(map)); } catch (e) {}
  applyPriceMapToCatalog(map);
  refreshCatalogAndCart();
  return true;
}

function resetItemPrice(skuKey) {
  const map = getSavedItemPrices();
  delete map[skuKey];
  try { localStorage.setItem(ITEM_PRICES_KEY, JSON.stringify(map)); } catch (e) {}
  applyPriceMapToCatalog(map);
  refreshCatalogAndCart();
}

function resetAllItemPrices() {
  try { localStorage.removeItem(ITEM_PRICES_KEY); } catch (e) {}
  applyPriceMapToCatalog({});
  refreshCatalogAndCart();
}

function renderAdminDeliverySettings() {
  const cfg = getDeliverySettings();
  const chEl = document.getElementById('adm-del-charge');
  const faEl = document.getElementById('adm-del-free-above');
  const prevEl = document.getElementById('adm-del-preview');
  if (chEl) chEl.value = String(cfg.charge);
  if (faEl) faEl.value = String(cfg.freeAbove);
  if (prevEl) {
    if (cfg.charge <= 0) {
      prevEl.textContent = 'Current: FREE Home Delivery on all orders ✨';
    } else if (cfg.freeAbove > 0) {
      prevEl.textContent = \`Current: \${inr(cfg.charge)} delivery charge (FREE on orders ₹\${cfg.freeAbove}+)\`;
    } else {
      prevEl.textContent = \`Current: Flat \${inr(cfg.charge)} delivery charge on Home Delivery\`;
    }
  }
}

function renderAdminPrices() {
  const listEl = document.getElementById('admin-prices-list');
  const countEl = document.getElementById('adm-prices-count');
  const searchEl = document.getElementById('adm-price-search');
  const catEl = document.getElementById('adm-price-cat');
  if (!listEl || typeof ITEMS === 'undefined') return;

  captureDefaultPrices();
  if (catEl && catEl.options.length === 0) {
    const cats = [...new Set(ITEMS.map(x => x.c))];
    catEl.innerHTML = '<option value="ALL">All Categories</option>' +
      cats.map(c => \`<option value="\${esc(c)}">\${esc(c)}</option>\`).join('');
  }

  const q = (searchEl && searchEl.value ? searchEl.value : '').trim().toLowerCase();
  const selCat = catEl && catEl.value ? catEl.value : 'ALL';
  const savedMap = getSavedItemPrices();

  const rows = [];
  ITEMS.forEach(item => {
    if (selCat !== 'ALL' && item.c !== selCat) return;
    item.v.forEach((variant, vi) => {
      const k = item.id + '-' + vi;
      const haystack = (item.n + ' ' + item.c + ' ' + (variant.l || '')).toLowerCase();
      if (q && !haystack.includes(q)) return;
      const base = DEFAULT_ITEM_PRICES ? DEFAULT_ITEM_PRICES[k] : variant.p;
      rows.push({
        k,
        name: item.n,
        cat: item.c,
        label: variant.l || '',
        price: variant.p,
        base,
        modified: Object.prototype.hasOwnProperty.call(savedMap, k)
      });
    });
  });

  const limit = (!q && selCat === 'ALL') ? 60 : rows.length;
  const visible = rows.slice(0, limit);
  const editedCount = Object.keys(savedMap).length;
  if (countEl) {
    countEl.textContent = \`Showing \${visible.length} of \${rows.length} items\${editedCount ? ' · ' + editedCount + ' edited' : ''}\${rows.length > limit ? ' (search or filter category for more)' : ''}\`;
  }

  if (visible.length === 0) {
    listEl.innerHTML = '<p class="text-xs text-cream/50 text-center py-6 glass rounded-2xl">No matching items found.</p>';
    return;
  }

  listEl.innerHTML = visible.map(r => \`
    <div class="glass rounded-xl p-2.5 border \${r.modified ? 'border-gold/50 bg-gold/5' : 'border-gold/15'} flex items-center justify-between gap-2">
      <div class="min-w-0 flex-1">
        <p class="text-xs font-semibold text-cream truncate">\${esc(r.name)}\${r.label ? \` <span class="text-gold">(\${esc(r.label)})</span>\` : ''}</p>
        <p class="text-[10px] text-cream/50 truncate">\${esc(r.cat)}\${r.modified ? \` · Default: \${inr(r.base)}\` : ''}</p>
      </div>
      <div class="flex items-center gap-1.5 shrink-0">
        <span class="text-xs text-gold font-bold">₹</span>
        <input type="number" min="1" step="1" data-price-input="\${r.k}" value="\${r.price}" class="w-16 rounded-lg border border-gold/30 bg-espresso px-2 py-1 text-xs text-cream text-right focus:outline-none focus:border-gold">
        <button type="button" data-save-price="\${r.k}" class="gold rounded-lg px-2.5 py-1 text-[11px] font-bold shadow transition active:scale-95">Save</button>
        \${r.modified ? \`<button type="button" data-reset-price="\${r.k}" title="Reset to default" class="rounded-lg border border-cream/25 px-2 py-1 text-[10px] text-cream/70 hover:text-white">↺</button>\` : ''}
      </div>
    </div>
  \`).join('');
}

// Admin Modal Functions
async function openAdminModal() {
  const modal = document.getElementById('admin-modal');
  if (!modal) return;
  modal.classList.remove('hidden');
  modal.classList.add('grid');
  
  // Set default tab to Orders
  switchAdminTab('orders');
  await renderAdminOrders();
  renderAdminDeliverySettings();
  
  const isOpen = localStorage.getItem('mod_store_open') !== 'false';
  updateStoreStatusUI(isOpen);
}

function closeAdminModal() {
  const modal = document.getElementById('admin-modal');
  if (modal) {
    modal.classList.add('hidden');
    modal.classList.remove('grid');
  }
}

function switchAdminTab(tabName) {
  ['orders', 'prices', 'store'].forEach(t => {
    const btn = document.getElementById('admin-tab-' + t);
    const panel = document.getElementById('admin-panel-' + t);
    if (btn) {
      if (t === tabName) {
        btn.className = 'flex-1 rounded-xl py-2 text-[11px] font-semibold transition gold shadow';
      } else {
        btn.className = 'flex-1 rounded-xl py-2 text-[11px] font-semibold transition text-cream/70 hover:text-white';
      }
    }
    if (panel) {
      panel.classList.toggle('hidden', t !== tabName);
    }
  });
  if (tabName === 'prices') renderAdminPrices();
  if (tabName === 'store') renderAdminDeliverySettings();
}

function updateStoreStatusUI(isOpen) {
  const btn = document.getElementById('adm-toggle-store');
  const txt = document.getElementById('adm-store-status-text');
  if (btn) {
    btn.textContent = isOpen ? 'OPEN' : 'CLOSED';
    btn.className = isOpen
      ? 'rounded-full px-4 py-1.5 text-xs font-bold transition bg-green-500/20 text-green-400 border border-green-500/40'
      : 'rounded-full px-4 py-1.5 text-xs font-bold transition bg-red-500/20 text-red-400 border border-red-500/40';
  }
  if (txt) {
    txt.textContent = isOpen ? 'Store is Open' : 'Store is Closed (Offline)';
  }
}

async function renderAdminOrders() {
  const listEl = document.getElementById('admin-orders-list');
  const countEl = document.getElementById('admin-orders-count');
  if (!listEl) return;

  listEl.innerHTML = '<p class="text-xs text-cream/50 py-4 text-center">Loading live orders… ⏳</p>';

  let orders = [];
  try {
    orders = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
  } catch (e) {}

  if (SB_ON) {
    try {
      const res = await sbf('/rest/v1/orders?select=*&order=created_at.desc&limit=35');
      if (res.data && res.data.length > 0) {
        orders = res.data.map(d => ({
          id: d.order_no || ('MOD' + Math.floor(1000 + Math.random() * 9000)),
          t: Number(d.total || 0),
          customer_name: d.customer_name || 'Customer',
          phone: d.phone,
          mode: d.mode || 'Delivery',
          address: d.address,
          dist: d.dist || 2,
          deliveryFee: d.delivery_fee || 0,
          items: typeof d.items === 'string' ? d.items : Array.isArray(d.items) ? d.items.map(i => i.name + ' x' + i.qty).join(', ') : 'Dessert Items',
          st: d.status === 'completed' ? 3 : d.status === 'out_for_delivery' || d.status === 'ready' ? 2 : d.status === 'preparing' ? 1 : 0,
          statusName: d.status || 'placed',
          date: d.created_at ? new Date(d.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }) : 'Recent'
        }));
      }
    } catch (e) {
      console.warn('Admin orders load error:', e);
    }
  }

  if (countEl) countEl.textContent = \`Recent Orders (\${orders.length})\`;

  if (orders.length === 0) {
    listEl.innerHTML = \`
      <div class="text-center py-8 glass rounded-2xl border border-gold/15">
        <p class="text-2xl mb-1">🍰</p>
        <p class="font-serif text-sm font-semibold text-cream">No orders yet</p>
        <p class="text-[11px] text-cream/50 mt-1">Orders placed by customers will appear here instantly.</p>
      </div>
    \`;
    return;
  }

  const statusMap = {
    0: { label: 'Placed', cls: 'bg-amber-500/20 text-amber-300 border-amber-500/30' },
    1: { label: 'Preparing', cls: 'bg-blue-500/20 text-blue-300 border-blue-500/30' },
    2: { label: 'Out for Delivery / Ready', cls: 'bg-purple-500/20 text-purple-300 border-purple-500/30' },
    3: { label: 'Completed', cls: 'bg-green-500/20 text-green-300 border-green-500/30' },
    4: { label: 'Cancelled', cls: 'bg-red-500/20 text-red-300 border-red-500/30' }
  };

  listEl.innerHTML = orders.map(o => {
    const stInfo = statusMap[o.st] || statusMap[0];
    const customerPhone = cleanPhone(o.phone);
    const waText = encodeURIComponent(\`🍰 *MOODS OF DESSERTS DAPOLI* 🍨\\n_Burondi Naka, Dapoli · +91 9579464602_\\n━━━━━━━━━━━━━━━━━━━━━━━\\nHi \${o.customer_name || 'Customer'}! Regarding your order *#\${o.id}*:\\n\\n👨‍🍳 *Update:* Your delicious treats are currently being prepared fresh in our kitchen!\\n🕒 *Est. Delivery / Pickup:* ~20-30 mins\\n\\nFor any queries or adjustments, feel free to reply directly here. Thank you for choosing Moods of Desserts! 🍨✨\`);
    
    return \`
      <div class="glass rounded-2xl p-4 border border-gold/20 text-xs text-cream/80 space-y-2.5">
        <div class="flex items-center justify-between">
          <div>
            <div class="flex items-center gap-2">
              <span class="font-serif font-bold text-cream text-sm">\${esc(o.id)}</span>
              <span class="text-[10px] px-2 py-0.5 rounded-full border \${stInfo.cls} font-medium">\${stInfo.label}</span>
            </div>
            <p class="text-[11px] text-cream/50 mt-0.5">\${o.date || 'Recent'} · \${o.mode || 'Delivery'}</p>
          </div>
          <p class="font-serif font-bold text-gold text-base">\${inr(o.t || 0)}</p>
        </div>

        <div class="rounded-xl bg-espresso/60 p-2.5 border border-gold/10 space-y-1">
          <p class="font-semibold text-cream">\${esc(o.customer_name || 'Customer')}</p>
          \${customerPhone ? \`
            <div class="flex items-center gap-3 pt-1">
              <a href="tel:\${customerPhone}" class="text-gold flex items-center gap-1 font-semibold hover:underline">
                <span>📞</span> \${customerPhone}
              </a>
              <a href="https://wa.me/91\${customerPhone}?text=\${waText}" target="_blank" rel="noopener" class="text-green-400 flex items-center gap-1 font-semibold hover:underline">
                <span>💬</span> WhatsApp
              </a>
            </div>
          \` : '<p class="text-[10px] text-cream/40">No phone provided</p>'}
          \${o.address ? \`<p class="text-[11px] text-cream/70 pt-1 border-t border-gold/10">📍 \${esc(o.address)}</p>\` : ''}
        </div>

        <div class="pt-1">
          <p class="text-[10px] uppercase tracking-wider text-cream/50 font-semibold mb-0.5">Items:</p>
          <p class="text-xs text-cream/90">\${esc(o.items || '')}</p>
        </div>

        <!-- Quick Status Update Buttons -->
        <div class="pt-2 border-t border-gold/15 flex flex-wrap gap-1.5">
          <button type="button" data-act-st="preparing" data-ord="\${o.id}" class="rounded-lg px-2.5 py-1 text-[10px] font-semibold transition \${o.st === 1 ? 'gold' : 'glass text-cream/70 hover:text-white'}">
            👨‍🍳 Preparing
          </button>
          <button type="button" data-act-st="out_for_delivery" data-ord="\${o.id}" class="rounded-lg px-2.5 py-1 text-[10px] font-semibold transition \${o.st === 2 ? 'gold' : 'glass text-cream/70 hover:text-white'}">
            🚴 \${o.mode === 'Pickup' ? 'Ready for Pickup' : 'Out for Delivery'}
          </button>
          <button type="button" data-act-st="completed" data-ord="\${o.id}" class="rounded-lg px-2.5 py-1 text-[10px] font-semibold transition \${o.st === 3 ? 'gold' : 'glass text-cream/70 hover:text-white'}">
            ✅ Delivered
          </button>
          <button type="button" data-act-st="cancelled" data-ord="\${o.id}" class="rounded-lg px-2.5 py-1 text-[10px] font-semibold text-red-300 hover:text-red-200 glass">
            ✕ Cancel
          </button>
        </div>
      </div>
    \`;
  }).join('');
}

async function updateOrderStatus(orderNo, newStatus) {
  toast(\`Updating order \${orderNo} to \${newStatus}… ⏳\`);
  
  const statusNumMap = { placed: 0, preparing: 1, ready: 2, out_for_delivery: 2, completed: 3, cancelled: 4 };
  const stNum = statusNumMap[newStatus] ?? 0;

  // 1. Update in local cache
  try {
    const list = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
    const idx = list.findIndex(o => o.id === orderNo);
    if (idx !== -1) {
      list[idx].st = stNum;
      list[idx].statusName = newStatus;
      if (newStatus === 'cancelled') list[idx].cancelled = true;
      localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(list));
    }
  } catch (e) {}

  // 2. Update in Supabase
  if (SB_ON) {
    try {
      await sbf(\`/rest/v1/orders?order_no=eq.\${orderNo}\`, {
        method: 'PATCH',
        headers: { Prefer: 'return=minimal' },
        body: { status: newStatus, updated_at: new Date().toISOString() }
      });
    } catch (e) {
      console.warn('Supabase status patch failed:', e);
    }
  }

  toast(\`Order \${orderNo} is now \${newStatus}! ✨\`);
  renderAdminOrders();
}

// Global Delegated Click Listener for Navigation, Modals, Updates, and Actions
document.addEventListener('click', function(e) {
  // Admin Navigation / Modal Open
  const adminTarget = e.target.closest('#admin-nav-btn, #btn-open-admin');
  if (adminTarget) {
    e.preventDefault();
    openAdminModal();
    return;
  }

  // Admin Modal Close
  if (e.target.closest('#admin-close-btn') || e.target.id === 'admin-modal') {
    closeAdminModal();
    return;
  }

  // Admin Modal Tabs
  const atabBtn = e.target.closest('[data-atab]');
  if (atabBtn) {
    switchAdminTab(atabBtn.dataset.atab);
    return;
  }

  // Admin Refresh Orders
  if (e.target.closest('#admin-refresh-orders')) {
    renderAdminOrders();
    return;
  }

  // Admin Update Order Status
  const stBtn = e.target.closest('[data-act-st]');
  if (stBtn) {
    const ordId = stBtn.dataset.ord;
    const nextSt = stBtn.dataset.actSt;
    if (ordId && nextSt) {
      updateOrderStatus(ordId, nextSt);
    }
    return;
  }


  // Admin Save Delivery Charge
  if (e.target.closest('#adm-save-delivery')) {
    const chVal = document.getElementById('adm-del-charge')?.value;
    const faVal = document.getElementById('adm-del-free-above')?.value;
    const cfg = saveDeliverySettings(chVal, faVal);
    toast(cfg.charge > 0 ? \`Delivery charge updated to \${inr(cfg.charge)}! 🚴\` : 'Home Delivery set to FREE! ✨');
    return;
  }

  // Admin Save Single Item Price
  const savePriceBtn = e.target.closest('[data-save-price]');
  if (savePriceBtn) {
    const k = savePriceBtn.dataset.savePrice;
    const inp = document.querySelector(\`[data-price-input="\${k}"]\`);
    const val = inp ? Number(inp.value) : 0;
    if (!Number.isFinite(val) || val <= 0) {
      toast('Enter a valid price above ₹0.');
      return;
    }
    if (setItemPrice(k, val)) {
      renderAdminPrices();
      toast(\`Item price updated to \${inr(Math.round(val))}! 💰\`);
    }
    return;
  }

  // Admin Reset Single Item Price
  const resetPriceBtn = e.target.closest('[data-reset-price]');
  if (resetPriceBtn) {
    const k = resetPriceBtn.dataset.resetPrice;
    resetItemPrice(k);
    renderAdminPrices();
    toast('Item price reset to default. ↺');
    return;
  }

  // Admin Reset All Item Prices
  if (e.target.closest('#adm-reset-all-prices')) {
    resetAllItemPrices();
    renderAdminPrices();
    toast('All item prices reset to default! ✨');
    return;
  }

  // Admin Toggle Store Open / Closed
  if (e.target.closest('#adm-toggle-store')) {
    const cur = localStorage.getItem('mod_store_open') !== 'false';
    const next = !cur;
    try { localStorage.setItem('mod_store_open', next ? 'true' : 'false'); } catch (err) {}
    updateStoreStatusUI(next);
    toast(next ? 'Store is now OPEN for orders! 🟢' : 'Store is now CLOSED (Offline) 🔴');
    return;
  }

  // Admin Exit Session
  if (e.target.closest('#adm-exit-admin')) {
    try { localStorage.removeItem('mod_is_admin'); } catch (err) {}
    closeAdminModal();
    head();
    acct();
    toast('Exited Admin session.');
    return;
  }

  // Account Open
  const accTarget = e.target.closest('#tacc, #abtn, [data-tab="account"]');
  if (accTarget) {
    e.preventDefault();
    openAccountSheet();
    return;
  }

  // Orders Open
  const ordTarget = e.target.closest('#tord, [data-tab="orders"]');
  if (ordTarget) {
    e.preventDefault();
    openOrdersSheet();
    return;
  }

  // Explore Menu inside Orders Empty State
  const expBtn = e.target.closest('#btn-explore-menu');
  if (expBtn) {
    const o = document.getElementById('trk');
    if (o) { o.classList.add('hidden'); o.classList.remove('grid'); }
    location.hash = '#/menu';
    return;
  }

  // Close Account Modal
  if (e.target.closest('#aclose') || e.target.id === 'acct') {
    sheet(false);
    return;
  }

  // Close Orders Modal
  if (e.target.closest('#tclose') || e.target.id === 'trk') {
    const o = document.getElementById('trk');
    if (o) { o.classList.add('hidden'); o.classList.remove('grid'); }
    return;
  }

  // Update Modal Buttons
  const targetApply = e.target.closest('#upd-apply-btn');
  if (targetApply) {
    applyAppUpdate();
    return;
  }
  const targetLater = e.target.closest('#upd-later-btn');
  if (targetLater) {
    const m = document.getElementById('upd-modal');
    if (m) {
      m.classList.add('hidden');
      m.classList.remove('grid');
    }
    return;
  }

  // Check update button in Account tab
  const targetCheck = e.target.closest('#btn-check-update');
  if (targetCheck) {
    checkForAppUpdates(true);
    return;
  }
});

// Google Login Handler
async function loginWithGoogle() {
  const err = m => { const x = $('#aerr'); if (x) x.textContent = m; };
  err('Connecting with Google…');

  if (SB_ON) {
    try {
      const redirectUrl = window.location.origin + window.location.pathname;
      const oauthUrl = \`\${SUPABASE_URL}/auth/v1/authorize?provider=google&redirect_to=\${encodeURIComponent(redirectUrl)}\`;
      window.location.href = oauthUrl;
      return;
    } catch (e) {
      console.warn('OAuth redirect failed:', e);
    }
  }

  if (window.google && google.accounts && google.accounts.id) {
    try {
      google.accounts.id.prompt();
      return;
    } catch (e) {}
  }

  err('Google Sign-in initialized. If testing locally, please connect your Google OAuth client ID.');
}

window.handleGoogleCredentialResponse = async function(response) {
  if (!response || !response.credential) return;
  try {
    const jwt = response.credential;
    const payload = JSON.parse(atob(jwt.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
    const user = {
      id: payload.sub,
      email: payload.email,
      user_metadata: {
        name: payload.name || payload.given_name || (payload.email ? payload.email.split('@')[0] : 'Customer'),
        avatar_url: payload.picture || ''
      }
    };
    setSession({ access_token: jwt, refresh_token: null, expires_in: 86400, user });
    await authChanged();
    await sbf('/rest/v1/profiles?on_conflict=id', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: { id: user.id, name: user.user_metadata.name, updated_at: new Date().toISOString() }
    });
    sheet(false);
    toast(\`Welcome, \${user.user_metadata.name}! ✨\`);
  } catch (e) {
    console.error('GIS token decode error:', e);
  }
};

function checkOAuthCallback() {
  const hash = window.location.hash;
  if (hash && hash.includes('access_token')) {
    try {
      const raw = hash.replace(/^#\\/?/, '').replace(/^#/, '');
      const params = new URLSearchParams(raw);
      const access_token = params.get('access_token');
      const refresh_token = params.get('refresh_token');
      const expires_in = parseInt(params.get('expires_in') || '3600', 10);
      if (access_token) {
        let user = null;
        try {
          const payload = JSON.parse(atob(access_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
          user = {
            id: payload.sub,
            email: payload.email,
            user_metadata: payload.user_metadata || {
              name: payload.name || payload.full_name || (payload.email ? payload.email.split('@')[0] : 'Customer'),
              avatar_url: payload.picture || payload.avatar_url || ''
            }
          };
        } catch (e) {
          console.error('Failed to parse JWT payload', e);
        }
        setSession({ access_token, refresh_token, expires_in, user });
        history.replaceState(null, '', location.pathname + location.search);
        toast('Signed in with Google successfully! ✨');
        authChanged();
        return true;
      }
    } catch (e) {
      console.error('OAuth hash parse error', e);
    }
  }
  return false;
}

// Capacitor Android native integration
if (window.Capacitor) {
  try {
    const { StatusBar, App } = window.Capacitor.Plugins || {};
    if (StatusBar) {
      StatusBar.setBackgroundColor({ color: '#2A0E25' }).catch(() => {});
      StatusBar.setStyle({ style: 'DARK' }).catch(() => {});
      StatusBar.setOverlaysWebView({ overlay: false }).catch(() => {});
    }
    if (App) {
      App.addListener('backButton', ({ canGoBack }) => {
        const modals = ['#admin-modal', '#upd-modal', '#trk', '#acct', '#paid'];
        const openModal = modals.find(m => {
          const el = $(m);
          return el && !el.classList.contains('hidden');
        });
        if (openModal) {
          $(openModal).classList.add('hidden');
          $(openModal).classList.remove('grid');
        } else if (location.hash && location.hash !== '#/' && location.hash !== '#/home') {
          location.hash = '#/';
        } else if (canGoBack) {
          window.history.back();
        } else {
          App.exitApp();
        }
      });
    }
  } catch (e) {
    console.warn('Capacitor plugin init:', e);
  }
}
`;

html = html.replace('const UPI_ID = ', liveUpdateAndAdminLogic + '\nconst UPI_ID = ');

// 9. Replace cust(), head(), sheet(), readForm(), and acct() with Universal Profile, Per-KM Delivery & Multi-Login System
const originalCustToAm = html.substring(
  html.indexOf('function cust() {'),
  html.indexOf('let AM = \'in\';')
);

const newCustToAm = `function buildWhatsAppOrderMessage(method = 'whatsapp') {
  loadProfileCache();
  const name = (U && U.name) || P.name || 'Customer';
  const phone = P.phone ? cleanPhone(P.phone) : '';
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
  
  if (!cur.id) {
    cur.id = 'MOD' + Math.floor(1000 + Math.random() * 9000);
  }
  const orderId = cur.id;

  const isPickup = P.mode === 'Pickup';
  let modeBlock = '';
  if (isPickup) {
    modeBlock = '• *Order Type:* 🏪 *Self Pickup from Cafe*\\n• *Pickup Address:* Moods of Desserts Cafe, Burondi Naka, Dapoli';
  } else {
    const addrParts = [P.addr, P.area, P.pin ? ('PIN ' + P.pin) : ''].filter(Boolean);
    const addr = addrParts.length > 0 ? addrParts.join(', ') : 'Dapoli';
    modeBlock = \`• *Order Type:* 🚴 *Home Delivery*\\n• *Delivery Address:* \${addr}\`;
  }

  // Items formatted as numbered receipt lines with clean arrows
  const itemsText = (cur.items || []).map((x, i) => {
    return \`\${i + 1}. *\${x.name}* × \${x.qty}  ➔  \${inr(x.price * x.qty)}\`;
  }).join('\\n');

  const isUpi = method === 'upi';
  const headerTitle = isUpi ? '✅ *PAYMENT CONFIRMED (UPI)*' : '🛍️ *NEW ORDER PLACED*';
  const paymentMode = isUpi ? 'UPI Online Transfer ✅' : 'Cash on Delivery / Pay on Delivery';
  const screenshotNote = isUpi ? '\\n📸 _Payment screenshot attached below._\\n' : '';
  const noteBlock = P.note ? \`\\n• *Special Instructions:* \${P.note}\` : '';

  const subtotal = typeof cur.subtotal === 'number' ? cur.subtotal : (cur.t || 0);
  const delFee = isPickup ? 0 : (typeof cur.deliveryFee === 'number' ? cur.deliveryFee : calcDeliveryFee(subtotal));
  const cfg = getDeliverySettings();
  const delLine = isPickup
    ? '₹0 (Cafe Pickup)'
    : delFee > 0
    ? inr(delFee)
    : (cfg.freeAbove > 0 && subtotal >= cfg.freeAbove ? \`FREE (Orders ₹\${cfg.freeAbove}+)\` : 'FREE / Included');

  return \`🍰 *MOODS OF DESSERTS* 🍨
_Burondi Naka, Dapoli · Handcrafted Desserts & Cafe_
━━━━━━━━━━━━━━━━━━━━━━━
\${headerTitle}
🧾 *Order ID:* #\${orderId}
📅 *Date & Time:* \${dateStr}, \${timeStr}
💳 *Payment Mode:* \${paymentMode}

👤 *CUSTOMER DETAILS:*
• *Customer Name:* \${name}
\${phone ? \`• *Contact Number:* +91 \${phone}\\n\` : ''}\${modeBlock}\${noteBlock}

📋 *ITEMS ORDERED (\${cur.n || 0} items):*
━━━━━━━━━━━━━━━━━━━━━━━
\${itemsText}
━━━━━━━━━━━━━━━━━━━━━━━

💰 *BILL SUMMARY:*
• *Total Items:* \${cur.n || 0}
• *Items Subtotal:* \${inr(subtotal)}
• *Delivery Charges:* \${delLine}
━━━━━━━━━━━━━━━━━━━━━━━
✨ *AMOUNT PAYABLE: \${inr(cur.t || 0)}* ✨
━━━━━━━━━━━━━━━━━━━━━━━\${screenshotNote}
📍 *Cafe Location:* Moods of Desserts, Burondi Naka, Dapoli
🕒 *Estimated Time:* ~20-30 mins

💬 _Please confirm my order and let me know the preparation/delivery time. Thank you!_ 🙏\`;
}

function cust() { // customer details added to WhatsApp order message
  return buildWhatsAppOrderMessage('whatsapp');
}

function head() {
  const b = $('#abtn');
  if (b) {
    b.innerHTML = U && U.pic
      ? \`<img src="\${esc(U.pic)}" referrerpolicy="no-referrer" alt="" class="h-full w-full object-cover">\`
      : U
      ? \`<span class="text-sm font-semibold text-gold">\${esc(U.name.charAt(0).toUpperCase())}</span>\`
      : '<i data-lucide="user" class="h-4 w-4 text-gold"></i>';
    if (!U && window.lucide) lucide.createIcons();
  }

  // Header Admin Shortcut Button
  const parent = b ? b.parentElement : null;
  if (parent) {
    let admBtn = document.getElementById('admin-nav-btn');
    if (checkIsAdmin()) {
      if (!admBtn) {
        admBtn = document.createElement('button');
        admBtn.id = 'admin-nav-btn';
        admBtn.type = 'button';
        admBtn.setAttribute('aria-label', 'MOD Admin Portal');
        admBtn.title = 'MOD Admin Portal';
        admBtn.className = 'grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gold/20 text-gold border border-gold/40 shadow-sm transition active:scale-95 text-base cursor-pointer';
        admBtn.innerHTML = '👑';
        parent.insertBefore(admBtn, b);
      }
    } else if (admBtn) {
      admBtn.remove();
    }
  }
}

function sheet(open) {
  const o = $('#acct');
  if (o) {
    o.classList.toggle('hidden', !open);
    o.classList.toggle('grid', open);
  }
}

function readForm() {
  [['#fnm', 'name'], ['#fph', 'phone'], ['#fad', 'addr'], ['#far', 'area'], ['#fpn', 'pin'], ['#fnot', 'note']].forEach(([q, k]) => {
    const el = document.querySelector(q);
    if (el) P[k] = el.value.trim();
  });
  if (checkIsAdmin(P.phone)) {
    try { localStorage.setItem('mod_is_admin', 'true'); } catch (e) {}
  }
}

let LOGIN_TAB = 'phone'; // 'phone' | 'email'

function acct() {
  loadProfileCache();
  const b = $('#abody');
  if (!b) return;

  const activeVer = localStorage.getItem('mod_live_ota_ver') || CURRENT_VERSION;
  const isAdmin = checkIsAdmin();
  const delCfg = getDeliverySettings();
  const f = (id, ph, v, x = '') => \`<input id="\${id}" placeholder="\${ph}" value="\${esc(v || '')}" class="fld" \${x}>\`;

  // Header: User Profile Card (if signed in) or Multi-Method Login Card
  let headerHtml = '';
  if (U) {
    headerHtml = \`
      <div class="flex items-center gap-3 text-left pb-4 border-b border-gold/15">
        \${U.pic ? \`<img src="\${esc(U.pic)}" referrerpolicy="no-referrer" alt="" class="h-12 w-12 rounded-full border border-gold/40 shrink-0">\` : \`<div class="grid h-12 w-12 place-items-center rounded-full bg-gold/20 text-gold text-lg font-bold shrink-0">\${esc((U.name || 'C')[0])}</div>\`}
        <div class="min-w-0 flex-1">
          <p class="truncate font-semibold text-cream text-base">\${esc(U.name || 'Customer')}</p>
          <p class="truncate text-xs text-cream/60">\${esc(U.email || U.phone || '')}</p>
          <div class="flex flex-wrap gap-1.5 mt-1">
            \${isAdmin ? '<span class="inline-block text-[10px] text-amber-300 bg-amber-950/70 border border-amber-500/40 px-2 py-0.5 rounded-full font-bold">👑 Verified Admin</span>' : '<span class="inline-block text-[10px] text-green-400 bg-green-950/60 border border-green-500/30 px-2 py-0.5 rounded-full font-medium">✓ Logged In</span>'}
          </div>
        </div>
        <button id="aout" type="button" class="text-xs text-cream/60 hover:text-red-300 border border-cream/20 rounded-full px-3 py-1.5 transition shrink-0">Sign out</button>
      </div>

      \${isAdmin ? \`
        <div class="mt-4 p-3.5 rounded-2xl bg-gold/10 border border-gold/30 text-left">
          <div class="flex items-center justify-between">
            <div>
              <p class="font-serif font-bold text-gold text-sm">👑 Administrator Access Active</p>
              <p class="text-[11px] text-cream/70">Manage orders, item prices & delivery charge</p>
            </div>
            <button type="button" id="btn-open-admin" class="gold rounded-full px-3.5 py-1.5 text-xs font-bold shadow transition active:scale-95 flex items-center gap-1 shrink-0">
              <span>Open Portal</span> →
            </button>
          </div>
        </div>
      \` : ''}
    \`;
  } else {
    headerHtml = \`
      <div class="rounded-2xl border border-gold/25 bg-espresso/50 p-4 text-left space-y-3">
        <!-- Login Method Tabs -->
        <div class="flex gap-1 rounded-xl bg-espresso/80 p-1 border border-gold/15">
          <button type="button" id="tab-login-phone" class="flex-1 rounded-lg py-1.5 text-xs font-semibold transition \${LOGIN_TAB === 'phone' ? 'gold shadow-sm' : 'text-cream/70 hover:text-white'}">📱 Mobile / Admin</button>
          <button type="button" id="tab-login-email" class="flex-1 rounded-lg py-1.5 text-xs font-semibold transition \${LOGIN_TAB === 'email' ? 'gold shadow-sm' : 'text-cream/70 hover:text-white'}">✉️ Email</button>
        </div>

        \${LOGIN_TAB === 'phone' ? \`
          <!-- Mobile & Admin Login Form -->
          <div class="space-y-2">
            \${f('lph', '10-digit Mobile Number', P.phone || '', 'type="tel" inputmode="numeric" maxlength="10"')}
            \${f('lnm_ph', 'Your Name (Optional)', P.name || '')}
            <button type="button" id="btn-mobile-login" class="gold w-full rounded-full py-2.5 text-xs font-semibold transition active:scale-95 shadow">
              Continue with Mobile Number
            </button>
            <p class="text-[10px] text-center text-cream/50">Admin numbers (8149167088 & 9579464602) gain instant store management access.</p>
          </div>
        \` : \`
          <!-- Email Login Form -->
          <div class="space-y-2">
            \${f('lem', 'Email address', '', 'type="email"')}
            \${f('lpw', 'Password (min. 6 characters)', '', 'type="password"')}
            <button type="button" id="btn-email-login" class="gold w-full rounded-full py-2.5 text-xs font-semibold transition active:scale-95 shadow">
              Sign In with Email
            </button>
          </div>
        \`}

        <!-- Divider -->
        <div class="flex items-center gap-2 py-1">
          <div class="h-px bg-gold/15 flex-1"></div>
          <span class="text-[10px] text-cream/40 uppercase">Or</span>
          <div class="h-px bg-gold/15 flex-1"></div>
        </div>

        <!-- Google Login Button -->
        <button type="button" id="gbtn" class="flex items-center justify-center gap-2.5 w-full rounded-full border border-gold/40 bg-white text-zinc-900 font-semibold px-4 py-2.5 text-xs shadow-md transition active:scale-95 hover:bg-zinc-100">
          <svg class="h-4 w-4" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          <span>Sign in with Google</span>
        </button>
      </div>
    \`;
  }

  // Profile & Delivery Address
  b.innerHTML = \`
    <h3 class="font-serif text-2xl font-bold text-cream text-left mb-3">Account & Profile</h3>
    \${headerHtml}

    <div class="mt-5 text-left">
      <h4 class="font-serif text-sm font-semibold text-gold mb-2.5 flex items-center gap-1.5">
        <i data-lucide="map-pin" class="h-4 w-4"></i> Contact & Delivery Details
      </h4>
      <div class="mb-3 flex gap-2">
        \${['Delivery', 'Pickup'].map(m => \`
          <button type="button" data-mode="\${m}" class="flex-1 rounded-full px-4 py-2 text-xs font-semibold transition \${P.mode === m ? 'gold shadow-md' : 'glass text-cream/70'}">\${m}</button>
        \`).join('')}
      </div>
      <div class="grid gap-2 text-left">
        \${f('fnm', 'Customer Name', P.name || (U ? U.name : ''))}
        \${f('fph', '10-digit Contact Phone Number', P.phone || '', 'type="tel" inputmode="numeric" maxlength="10"')}
        
        \${P.mode === 'Delivery' ? \`
          <textarea id="fad" rows="2" placeholder="House / Flat No., Street, Landmark" class="fld">\${esc(P.addr || '')}</textarea>
          <div class="grid grid-cols-2 gap-2">
            \${f('far', 'Area / Locality', P.area || '')}
            \${f('fpn', 'Pincode (6 digits)', P.pin || '', 'type="tel" inputmode="numeric" maxlength="6"')}
          </div>
          <div class="px-3 py-2 rounded-xl bg-cream/5 text-[11px] text-cream/75 border border-gold/15">
            \${delCfg.charge > 0
              ? \`🚴 Home Delivery Charge: <strong class="text-gold">\${inr(delCfg.charge)}</strong>\${delCfg.freeAbove > 0 ? \` · <span class="text-green-400">FREE above \${inr(delCfg.freeAbove)}</span>\` : ''}\`
              : '🚴 Home Delivery: <span class="text-green-400 font-semibold">FREE</span>'}
          </div>
        \` : \`
          <div class="px-3 py-3 rounded-2xl bg-cream/5 text-xs text-cream/80 border border-gold/15">
            📍 Pickup Location: <strong>Moods of Desserts Cafe</strong>, Burondi Naka, Dapoli.<br>
            <span class="text-green-400 font-semibold mt-1 inline-block">✓ Self-pickup from cafe counter</span>
          </div>
        \`}
        \${f('fnot', 'Special Instructions (e.g. Less sweet, extra toppings, call on arrival)', P.note || '')}
      </div>
      <p id="aerr" class="mt-2 min-h-[1rem] text-xs text-gold font-medium"></p>
      <button type="button" id="asave" class="gold mt-2 w-full rounded-full px-6 py-3.5 text-sm font-semibold transition active:scale-95 shadow-lg shadow-gold/20 flex items-center justify-center gap-2">
        <span>Save Profile & Address</span>
      </button>
    </div>

    <!-- App Version & Live Update Card -->
    <div class="mt-5 flex items-center justify-between rounded-2xl border border-gold/25 bg-cream/5 px-4 py-3 text-left">
      <div>
        <p class="text-xs font-semibold text-cream">App Version</p>
        <p class="text-[11px] text-cream/60">v<span id="app-ver">\${activeVer}</span> · <span class="text-green-400">Up to date ✨</span></p>
      </div>
      <button type="button" id="btn-check-update" class="rounded-full border border-gold/40 px-3.5 py-1.5 text-xs font-semibold text-gold transition active:scale-95 hover:bg-gold/10 flex items-center gap-1.5 shadow-sm">
        <i data-lucide="refresh-cw" class="h-3.5 w-3.5"></i> Check update
      </button>
    </div>

    \${U ? \`<div class="mt-4 text-center"><button id="adel" type="button" class="text-xs text-red-300/60 hover:text-red-300 transition">Delete account & data</button></div>\` : ''}
  \`;

  if (window.lucide) lucide.createIcons();
}
`;

if (html.includes(originalCustToAm)) {
  html = html.replace(originalCustToAm, newCustToAm);
}

// 10. Update bar() and pay() for Orders & WhatsApp Formatting
const newBar = `function bar() {
  loadProfileCache();
  const sel = SKUS.filter(x => cart[x.k]);
  const n = sel.reduce((a, x) => a + cart[x.k], 0);
  const subtotal = sel.reduce((a, x) => a + cart[x.k] * x.p, 0);
  const deliveryFee = calcDeliveryFee(subtotal);
  const t = subtotal + deliveryFee;

  const cbar = $('#cbar');
  if (cbar) cbar.classList.toggle('off', !n);
  
  const cn = $('#cn');
  if (cn) {
    let modeText = P.mode === 'Pickup' ? 'Pickup' : (deliveryFee > 0 ? \`Delivery (+\${inr(deliveryFee)})\` : 'Delivery');
    cn.textContent = \`\${n} \${n === 1 ? 'item' : 'items'} · \${modeText}\`;
  }
  
  tween(t);

  if (!cur.id || !n) {
    cur.id = 'MOD' + Math.floor(1000 + Math.random() * 9000);
  }

  const lines = sel.map((x, i) => \`\${i + 1}. \${x.n} × \${cart[x.k]} = \${inr(x.p * cart[x.k])}\`);
  
  cur = {
    id: cur.id,
    n,
    subtotal,
    deliveryFee,
    t,
    mode: P.mode || 'Delivery',
    lines,
    items: sel.map(x => ({ sku: x.k, name: x.n, price: x.p, qty: cart[x.k] }))
  };

  const msg = buildWhatsAppOrderMessage('whatsapp');
  const cbtn = $('#cbtn');
  if (cbtn) cbtn.href = waLink(msg);
}`;

const barStart = html.indexOf('function bar() {');
const barEnd = html.indexOf("document.addEventListener('click', e => {", barStart);
if (barStart !== -1 && barEnd !== -1) {
  html = html.substring(0, barStart) + newBar + '\n\n  ' + html.substring(barEnd);
}

// 11. Update pay() for UPI checkout with Upgraded WhatsApp Confirmation
const newPay = `function pay() {
  if (!cur.t) return;
  const link = \`upi://pay?pa=\${UPI_ID}&pn=\${encodeURIComponent(UPI_NAME)}&am=\${cur.t.toFixed(2)}&cu=INR&tn=\${encodeURIComponent('Order ' + (cur.id || 'MOD') + ' at Moods of Desserts')}\`;
  $('#uamt').textContent = inr(cur.t);
  $('#uid').textContent = UPI_ID;
  $('#uopen').href = link;
  $('#uqr').innerHTML = '';
  if (window.QRCode) new QRCode($('#uqr'), { text: link, width: 170, height: 170, colorDark: '#2A0E25', colorLight: '#F5EFE6' });
  
  const upiMsg = buildWhatsAppOrderMessage('upi');
  $('#pwa').href = waLink(upiMsg);
  const o = $('#paid'); if (o) { o.classList.remove('hidden'); o.classList.add('grid'); }
}`;

const payStart = html.indexOf('function pay() {');
const payEnd = html.indexOf('const esc = t =>', payStart);
if (payStart !== -1 && payEnd !== -1) {
  html = html.substring(0, payStart) + newPay + '\n\n  ' + html.substring(payEnd);
}

// 12. Update placed(method) to cache orders locally and save to database
const oldPlaced = `async function placed(method) { // save the order in Supabase; WhatsApp / UPI continue as before
  if (!cur || !cur.n) return;
  const snap = { ...cur }, mode = P.mode || 'Delivery', no = 'MOD' + Math.floor(1000 + Math.random() * 9000);
  ord = { id: no, t: snap.t, n: snap.n, mode, st: 0 };
  setTimeout(trk, 600);
  if (!SB_ON) return;
  await fresh();
  const row = { order_no: no, user_id: U ? U.id : null, customer_name: U ? U.name : null, phone: P.phone || null, mode, address: mode === 'Delivery' && P.addr ? \`\${P.addr}, \${P.area || ''} - \${P.pin || ''}\` : null, items: snap.items, item_count: snap.n, total: snap.t, payment_method: method === 'upi' ? 'upi' : 'whatsapp' };
  const r = await sbf('/rest/v1/orders', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: row });
  if (r.error) console.error('Order save failed', r.error);
}`;

const newPlaced = `async function placed(method) { // save the order in Supabase; WhatsApp / UPI continue as before
  if (!cur || !cur.n) return;
  loadProfileCache();
  const snap = { ...cur }, mode = P.mode || 'Delivery', no = cur.id || ('MOD' + Math.floor(1000 + Math.random() * 9000));
  ord = {
    id: no,
    t: snap.t,
    n: snap.n,
    mode,
    st: 0,
    customer_name: (U && U.name) || P.name || 'Customer',
    phone: P.phone || null,
    address: mode === 'Delivery' && P.addr ? \`\${P.addr}, \${P.area || ''} - \${P.pin || ''}\` : null,
    items: snap.items ? snap.items.map(it => it.name + ' x' + it.qty).join(', ') : (snap.n + ' items'),
    date: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
  };
  
  // Save order to local cache for instant tracking
  try {
    const list = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
    list.unshift(ord);
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(list.slice(0, 30)));
  } catch (e) {}

  setTimeout(openOrdersSheet, 600);
  if (!SB_ON) return;
  await fresh();
  const row = {
    order_no: no,
    user_id: U ? U.id : null,
    customer_name: (U && U.name) || P.name || 'Customer',
    phone: P.phone || null,
    mode,
    address: mode === 'Delivery' && P.addr ? \`\${P.addr}, \${P.area || ''} - \${P.pin || ''}\` : null,
    items: snap.items,
    item_count: snap.n,
    total: snap.t,
    payment_method: method === 'upi' ? 'upi' : 'whatsapp',
    status: 'placed'
  };
  const r = await sbf('/rest/v1/orders', { method: 'POST', headers: { Prefer: 'return=minimal' }, body: row });
  if (r.error) console.error('Order save to Supabase failed', r.error);
}`;

if (html.includes(oldPlaced)) {
  html = html.replace(oldPlaced, newPlaced);
}

// 12b. Guard lastOrder against unauthenticated or local-phone-only users
html = html.replace(
  'async function lastOrder() { // newest order of the signed-in customer, with the status the cafe set\n  if (!SB_ON || !U) return ord;\n  await fresh();\n  const r = await sbf(`/rest/v1/orders?user_id=eq.${U.id}',
  'async function lastOrder() { // newest order of the signed-in customer, with the status the cafe set\n  if (!SB_ON || !U || !U.id || !SB.s || !SB.s.access_token) return ord;\n  await fresh();\n  if (!U || !U.id) return ord;\n  const r = await sbf(`/rest/v1/orders?user_id=eq.${U.id}'
);

// 13. Update trk() to show live active tracking, past order history & delivery charge breakdown
const oldTrk = `async function trk() {
  const o = $('#trk'), b = $('#tbody');
  o.classList.remove('hidden'); o.classList.add('grid');
  ord = await lastOrder();
  if (!ord) { b.innerHTML = '<h3 class="font-serif text-2xl">No orders yet</h3><p class="mt-2 text-sm text-cream/60">Add something tasty from the menu and send your order.</p>'; return; }
  if (ord.cancelled) { b.innerHTML = \`<h3 class="font-serif text-2xl">Order \${esc(ord.id)}</h3><p class="mt-2 text-sm text-cream/60">This order was cancelled. Please contact the cafe on WhatsApp.</p>\`; return; }
  const S = ord.mode === 'Pickup' ? ['Order placed', 'Preparing your order', 'Ready for pickup', 'Picked up'] : ['Order placed', 'Preparing your order', 'Out for delivery', 'Delivered'];
  const st = ord.st || 0;
  b.innerHTML = \`<h3 class="font-serif text-2xl">Order \${esc(ord.id)}</h3><p class="font-serif text-3xl text-gold">\${inr(ord.t)}</p><p class="mt-1 text-xs text-cream/60">\${st < 3 ? 'The cafe will update this as your order progresses' : 'Enjoy your treats!'} · \${ord.n} items</p><div class="mt-4 grid gap-3 text-left">\${S.map((x, i) => \`<p class="flex items-center gap-3 text-sm \${i <= st ? 'text-cream' : 'text-cream/30'}"><span class="grid h-6 w-6 place-items-center rounded-full text-xs \${i <= st ? 'gold' : 'glass'}">\${i <= st ? '✓' : i + 1}</span>\${x}</p>\`).join('')}</div>\${U ? '' : '<p class="mt-4 text-xs text-gold">Sign in to see live order status.</p>'}<p class="mt-4 text-xs text-cream/50">The café confirms your order on WhatsApp.</p>\`;
  clearTimeout(ot); if (U && st < 3 && !$('#trk').classList.contains('hidden')) ot = setTimeout(trk, 8000);
}`;

const newTrk = `async function trk() {
  const o = document.getElementById('trk');
  const b = document.getElementById('tbody');
  if (!b) return;
  if (o) { o.classList.remove('hidden'); o.classList.add('grid'); }

  let cachedOrders = [];
  try { cachedOrders = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]'); } catch (e) {}

  ord = await lastOrder();
  const active = ord || cachedOrders[0];

  if (!active && cachedOrders.length === 0) {
    b.innerHTML = \`
      <div class="text-center py-4">
        <div class="mx-auto grid h-16 w-16 place-items-center rounded-full bg-gold/15 text-3xl mb-3">🍰</div>
        <h3 class="font-serif text-2xl font-bold text-cream">No Orders Yet</h3>
        <p class="mt-2 text-xs leading-relaxed text-cream/70 max-w-xs mx-auto">
          Craving something sweet? Explore handcrafted custom cakes, waffles, thick shakes & donuts from Moods of Desserts Dapoli!
        </p>
        <button type="button" id="btn-explore-menu" class="gold mt-5 rounded-full px-6 py-3 text-xs font-semibold shadow-lg shadow-gold/20 transition active:scale-95 inline-flex items-center gap-2">
          <span>Explore Delicious Menu</span>
          <span>→</span>
        </button>
      </div>
    \`;
    if (window.lucide) lucide.createIcons();
    return;
  }

  const S = (active && active.mode === 'Pickup')
    ? ['Order placed', 'Preparing your treats', 'Ready for pickup', 'Picked up']
    : ['Order placed', 'Preparing your treats', 'Out for delivery', 'Delivered'];
  const st = (active && typeof active.st === 'number') ? active.st : 0;

  let activeSection = '';
  if (active) {
    activeSection = \`
      <div class="rounded-2xl border border-gold/30 bg-espresso/60 p-4 text-left">
        <div class="flex items-center justify-between">
          <div>
            <span class="gold inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold">Active Order</span>
            <h3 class="mt-1 font-serif text-xl font-bold text-cream">\${esc(active.id || 'Order')}</h3>
            <p class="text-[11px] text-cream/60">\${active.date || 'Recent'} · \${active.n || 1} items</p>
          </div>
          <div class="text-right">
            <p class="font-serif text-2xl font-bold text-gold">\${inr(active.t || 0)}</p>
          </div>
        </div>

        <div class="mt-4 grid gap-2.5">
          \${S.map((x, i) => \`
            <div class="flex items-center gap-3 text-xs \${i <= st ? 'text-cream font-medium' : 'text-cream/35'}">
              <span class="grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold \${i <= st ? 'gold' : 'glass'}">\${i <= st ? '✓' : i + 1}</span>
              <span>\${x}</span>
            </div>
          \`).join('')}
        </div>

        \${active.items ? \`
          <div class="mt-4 pt-3 border-t border-gold/15 text-xs text-cream/80">
            <p class="text-[10px] uppercase tracking-wider text-cream/50 font-semibold mb-1">Items:</p>
            <p class="line-clamp-2">\${esc(active.items)}</p>
          </div>
        \` : ''}

        <div class="mt-4 pt-3 border-t border-gold/15 flex gap-2">
          <a data-wa="🍰 *ORDER STATUS ENQUIRY* 🍨%0A*Moods of Desserts, Burondi Naka, Dapoli*%0A━━━━━━━━━━━━━━━━━━━━━━━%0AHi! I'm checking on the live status of my order:%0A%0A🧾 *Order ID:* #\${esc(active.id || '')}%0A👤 *Customer:* \${esc(active.customer_name || 'Customer')}%0A💰 *Grand Total:* \${inr(active.t || 0)}%0A%0ACould you please give me an update on preparation and delivery time? Thank you! 🙏" target="_blank" rel="noopener" class="flex-1 rounded-full border border-gold/40 px-3 py-2 text-center text-xs font-semibold text-gold transition hover:bg-gold/10 flex items-center justify-center gap-1.5">
            <i data-lucide="message-circle" class="h-3.5 w-3.5"></i> WhatsApp Help
          </a>
        </div>
      </div>
    \`;
  }

  let historyHtml = '';
  const previousList = cachedOrders.filter(o => !active || o.id !== active.id);
  if (previousList.length > 0) {
    historyHtml = \`
      <div class="mt-5 border-t border-gold/20 pt-4 text-left">
        <h4 class="font-serif text-sm font-semibold text-gold mb-3 flex items-center gap-1.5">
          <i data-lucide="clock" class="h-4 w-4"></i> Order History
        </h4>
        <div class="space-y-2.5 max-h-48 overflow-y-auto pr-1">
          \${previousList.slice(0, 10).map(o => \`
            <div class="glass rounded-2xl p-3 text-xs flex justify-between items-center border border-gold/15">
              <div>
                <p class="font-semibold text-cream">\${esc(o.id)}</p>
                <p class="text-[11px] text-cream/60">\${o.date || ''} · \${o.n || 1} items</p>
                <p class="text-[10px] text-cream/40 truncate max-w-[180px]">\${esc(o.items || '')}</p>
              </div>
              <div class="text-right">
                <p class="font-serif font-bold text-gold text-sm">\${inr(o.t || 0)}</p>
                <span class="inline-block text-[10px] text-cream/50 bg-cream/5 px-2 py-0.5 rounded-full mt-1">\${o.mode || 'Delivery'}</span>
              </div>
            </div>
          \`).join('')}
        </div>
      </div>
    \`;
  }

  b.innerHTML = \`
    <div class="text-center mb-4">
      <h3 class="font-serif text-2xl font-bold">Your Orders</h3>
      <p class="text-xs text-cream/60">Live progress & past order history</p>
    </div>
    \${activeSection}
    \${historyHtml}
  \`;

  if (window.lucide) lucide.createIcons();
  clearTimeout(ot);
  if (U && st < 3 && o && !o.classList.contains('hidden')) ot = setTimeout(trk, 8000);
}`;

if (html.includes(oldTrk)) {
  html = html.replace(oldTrk, newTrk);
}

// 14. Update #abody click listener to handle mode toggle, distance select, phone login, email login, and save profile
const oldAbodyClick = `$('#abody').addEventListener('click', async e => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.dataset.am) { AM = t.dataset.am; acct(); }
  else if (t.dataset.mode) { readForm(); P.mode = t.dataset.mode; acct(); }
  else if (t.id === 'asave') {
    readForm();
    const bad = !/^\\d{10}$/.test(P.phone || '') ? 'Enter a 10-digit mobile number.' : P.mode === 'Delivery' && (!P.addr || !/^\\d{6}$/.test(P.pin || '')) ? 'Enter your address and a 6-digit pincode.' : '';
    if (bad) { $('#aerr').textContent = bad; return; }
    t.disabled = true; await fresh();
    const r = await sbf('/rest/v1/profiles?on_conflict=id', { method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' }, body: { id: U.id, name: U.name, phone: P.phone, mode: P.mode, addr: P.addr || null, area: P.area || null, pin: P.pin || null, updated_at: new Date().toISOString() } });
    t.disabled = false;
    if (r.error) { $('#aerr').textContent = 'Could not save: ' + r.error; return; }
    bar(); sheet(false); toast('Saved. These details will be added to your orders.');
  }`;

const newAbodyClick = `$('#abody').addEventListener('click', async e => {
  const t = e.target.closest('button');
  if (!t) return;

  // Google Login
  if (t.id === 'gbtn' || t.closest('#gbtn')) { loginWithGoogle(); return; }

  // Check App Updates
  if (t.id === 'btn-check-update' || t.closest('#btn-check-update')) { checkForAppUpdates(true); return; }

  // Toggle Login Tabs (Phone vs Email)
  if (t.id === 'tab-login-phone') { LOGIN_TAB = 'phone'; acct(); return; }
  if (t.id === 'tab-login-email') { LOGIN_TAB = 'email'; acct(); return; }

  // Mobile / Admin Login Handler
  if (t.id === 'btn-mobile-login') {
    const phInput = document.getElementById('lph');
    const nmInput = document.getElementById('lnm_ph');
    const phVal = cleanPhone(phInput?.value);
    const nmVal = nmInput?.value.trim() || '';

    if (!/^\\d{10}$/.test(phVal)) {
      const errEl = $('#aerr');
      if (errEl) errEl.textContent = 'Please enter a valid 10-digit mobile number.';
      return;
    }

    P.phone = phVal;
    if (nmVal) P.name = nmVal;

    // Check if phone matches Admin Numbers
    const isAdmin = checkIsAdmin(phVal);
    if (isAdmin) {
      localStorage.setItem('mod_is_admin', 'true');
      U = {
        id: 'admin-' + phVal,
        name: nmVal || 'MOD Admin',
        phone: phVal,
        email: phVal + '@moodsofdesserts.in'
      };
      toast('👑 Welcome MOD Admin! Full management access granted. ✨');
    } else {
      U = {
        id: 'cust-' + phVal,
        name: nmVal || 'Customer',
        phone: phVal,
        email: phVal + '@mod.app'
      };
      toast(\`Welcome, \${U.name}! ✨\`);
    }

    try {
      localStorage.setItem('mod_profile_data', JSON.stringify({
        name: P.name || U.name,
        phone: P.phone,
        mode: P.mode || 'Delivery',
        addr: P.addr || '',
        area: P.area || '',
        pin: P.pin || '',
        note: P.note || ''
      }));
    } catch (e) {}

    head();
    acct();
    bar();
    return;
  }

  // Email Login Handler
  if (t.id === 'btn-email-login') {
    const em = $('#lem')?.value.trim().toLowerCase();
    const pw = $('#lpw')?.value;
    const errEl = $('#aerr');
    
    if (!em || !/^\\S+@\\S+\\.\\S+$/.test(em)) {
      if (errEl) errEl.textContent = 'Please enter a valid email address.';
      return;
    }
    if (!pw || pw.length < 6) {
      if (errEl) errEl.textContent = 'Password must be at least 6 characters.';
      return;
    }

    if (errEl) errEl.textContent = 'Signing in… ⏳';
    t.disabled = true;

    if (SB_ON) {
      const r = await sbf('/auth/v1/token?grant_type=password', { method: 'POST', body: { email: em, password: pw } });
      t.disabled = false;
      if (r.error) {
        // If not found, try signing up
        const rUp = await sbf('/auth/v1/signup', { method: 'POST', body: { email: em, password: pw, data: { name: em.split('@')[0] } } });
        if (rUp.error) {
          if (errEl) errEl.textContent = r.error;
          return;
        }
        if (rUp.data && rUp.data.access_token) {
          setSession(rUp.data);
          authChanged();
          toast('Account created and signed in! ✨');
          return;
        }
        if (errEl) errEl.textContent = 'Check your email inbox to verify your account.';
        return;
      }
      setSession(r.data);
      authChanged();
      toast('Signed in successfully! ✨');
      return;
    } else {
      // Local demo sign in
      t.disabled = false;
      U = { id: 'user-' + Date.now(), name: em.split('@')[0], email: em };
      head();
      acct();
      toast(\`Signed in as \${U.name}! ✨\`);
      return;
    }
  }

  // Delivery / Pickup Mode Toggle
  if (t.dataset.mode) {
    readForm();
    P.mode = t.dataset.mode;
    acct();
    bar();
    return;
  }

  // Save Profile & Address Button
  if (t.id === 'asave' || t.closest('#asave')) {
    readForm();
    const cleanPh = cleanPhone(P.phone);
    const bad = !/^\\d{10}$/.test(cleanPh)
      ? 'Please enter a valid 10-digit mobile number.'
      : P.mode === 'Delivery' && (!P.addr || !/^\\d{6}$/.test(P.pin || ''))
      ? 'Please enter your address and a 6-digit pincode.'
      : '';
    const errEl = $('#aerr');
    if (bad) {
      if (errEl) errEl.textContent = bad;
      return;
    }
    if (errEl) errEl.textContent = '';
    
    // Check if phone matches Admin Numbers
    if (checkIsAdmin(cleanPh)) {
      try { localStorage.setItem('mod_is_admin', 'true'); } catch (e) {}
    }

    // Save locally
    try {
      localStorage.setItem('mod_profile_data', JSON.stringify({
        name: P.name || '',
        phone: cleanPh,
        mode: P.mode || 'Delivery',
        addr: P.addr || '',
        area: P.area || '',
        pin: P.pin || '',
        note: P.note || ''
      }));
    } catch (e) {}

    // Save in Supabase if logged in
    if (U && SB_ON) {
      try {
        await sbf('/rest/v1/profiles?on_conflict=id', {
          method: 'POST',
          headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: {
            id: U.id,
            name: P.name || U.name,
            phone: cleanPh,
            mode: P.mode,
            addr: P.addr || null,
            area: P.area || null,
            pin: P.pin || null,
            updated_at: new Date().toISOString()
          }
        });
      } catch (e) {
        console.warn('Profile sync failed:', e);
      }
    }

    bar();
    head();
    sheet(false);
    toast('Profile & address saved successfully! ✨');
    return;
  }

  // Sign out
  if (t.id === 'aout') {
    if (SB_ON) await sbf('/auth/v1/logout', { method: 'POST' });
    setSession(null);
    U = null;
    try { localStorage.removeItem('mod_is_admin'); } catch (e) {}
    authChanged();
    toast('Signed out successfully.');
    return;
  }
`;

if (html.includes(oldAbodyClick)) {
  html = html.replace(oldAbodyClick, newAbodyClick);
}

// 15. Initialize with profile cache load, distance bindings, and direct click bindings
const oldInit = `head();
tabs(); grid(); feat(); atelier(); bar(); route();
if (window.lucide) lucide.createIcons();`;

const newInit = `checkOAuthCallback();
loadProfileCache();
initPriceOverrides();
head();
tabs(); grid(); feat(); atelier(); bar(); route();
if (window.lucide) lucide.createIcons();

// Direct button listeners for Account, Orders, Admin Price Search, and Updates
const _admSearch = document.getElementById('adm-price-search');
if (_admSearch) _admSearch.addEventListener('input', renderAdminPrices);
const _admCat = document.getElementById('adm-price-cat');
if (_admCat) _admCat.addEventListener('change', renderAdminPrices);

const _abtn = document.getElementById('abtn');
if (_abtn) _abtn.onclick = openAccountSheet;
const _tacc = document.getElementById('tacc');
if (_tacc) _tacc.onclick = openAccountSheet;
const _tord = document.getElementById('tord');
if (_tord) _tord.onclick = openOrdersSheet;

const _applyBtn = document.getElementById('upd-apply-btn');
if (_applyBtn) _applyBtn.onclick = applyAppUpdate;
const _laterBtn = document.getElementById('upd-later-btn');
if (_laterBtn) _laterBtn.onclick = () => {
  const m = document.getElementById('upd-modal');
  if (m) {
    m.classList.add('hidden');
    m.classList.remove('grid');
  }
};

// Automatic silent update check 1.5s after startup & on foreground resume (throttled)
let _lastUpdCheck = Date.now();
setTimeout(() => { checkForAppUpdates(false); }, 1500);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && Date.now() - _lastUpdCheck > 60000) {
    _lastUpdCheck = Date.now();
    checkForAppUpdates(false);
  }
});

// Failsafe: Ensure intro curtain always vanishes cleanly
setTimeout(() => {
  const intro = document.getElementById('intro');
  if (intro) {
    intro.style.opacity = '0';
    intro.style.pointerEvents = 'none';
    setTimeout(() => { if (intro) intro.style.display = 'none'; }, 500);
  }
}, 2200);`;

if (html.includes(oldInit)) {
  html = html.replace(oldInit, newInit);
}

// 16. Upgrade General Order & Custom Cake WhatsApp Links
html = html.replace(
  /data-wa="Hi Moods of Desserts! I(?:’|')d like to place an order\."/g,
  'data-wa="🍰 *MOODS OF DESSERTS, DAPOLI* 🍨%0A_Burondi Naka, Dapoli · Handcrafted Desserts & Cafe_%0A━━━━━━━━━━━━━━━━━━━━━━━%0AHi Team Moods of Desserts! I would like to explore today\'s specials and place an order. Could you please share the available menu? Thank you! 🙏"'
);

const cakeWaStart = html.indexOf('inquire about a custom cake');
if (cakeWaStart !== -1) {
  const dataWaStart = html.lastIndexOf('data-wa="', cakeWaStart);
  const dataWaEnd = html.indexOf('"', dataWaStart + 9);
  if (dataWaStart !== -1 && dataWaEnd !== -1) {
    const upgradedCakeWa = 'data-wa="🎂 *CUSTOM CAKE INQUIRY: MOODS OF DESSERTS* 🍰%0A_Burondi Naka, Dapoli · +91 9579464602_%0A━━━━━━━━━━━━━━━━━━━━━━━%0AHi Team Moods of Desserts! I would like to order a handcrafted custom cake:%0A%0A🎉 *Occasion:* %0A🍫 *Preferred Flavour:* %0A⚖️ *Weight / Size:* (0.5 Kg / 1 Kg / 2 Kg)%0A📅 *Required Date & Time:* %0A📍 *Order Type:* Pickup (Burondi Naka) / Delivery (Dapoli)%0A✍️ *Name / Message on Cake:* %0A📸 *Reference Photo:* (Attaching image below)%0A%0APlease share pricing and availability. Thank you! 🙏"';
    html = html.substring(0, dataWaStart) + upgradedCakeWa + html.substring(dataWaEnd + 1);
  }
}

// Write to dist/index.html and index.html
const distDir = path.join(__dirname, 'dist');
if (!fs.existsSync(distDir)) fs.mkdirSync(distDir, { recursive: true });

fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');
fs.writeFileSync(path.join(__dirname, 'index.html'), html, 'utf8');

console.log('✅ Successfully generated updated HTML with Official Logo, Admin Dashboard, Per-KM Delivery & Multi-Login!');
