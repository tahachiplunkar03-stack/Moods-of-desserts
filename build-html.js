const fs = require('fs');
const path = require('path');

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
    // Auto-heal: Purge any corrupt cache that has the bad style tag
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

// 6. In-App Live Update Modal - Placed BEFORE main <script> tag
const updateModalHtml = `
<!-- In-App Live OTA Update Modal -->
<div id="upd-modal" class="fixed inset-0 z-[99] hidden place-items-center bg-espresso/85 px-5 backdrop-blur-md">
  <div class="glass relative max-h-[92vh] w-full max-w-sm rounded-3xl p-7 text-center pop border border-gold/30 shadow-2xl">
    <div class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gold/15 text-gold text-2xl">✨</div>
    <span class="gold mt-3 inline-block rounded-full px-3 py-0.5 text-[10px] font-bold">New Update Available</span>
    <h3 class="mt-2 font-serif text-2xl font-bold" id="upd-title">Update Available</h3>
    <p class="mt-1 text-xs text-gold font-medium" id="upd-ver">v1.0.6</p>
    <div class="mt-4 rounded-2xl bg-espresso/60 p-4 text-left border border-gold/10">
      <p class="text-[11px] uppercase tracking-wider text-cream/50 font-semibold">What's New:</p>
      <p class="mt-1 text-xs leading-relaxed text-cream/80" id="upd-notes">Fresh new items added to the menu & performance enhancements.</p>
    </div>
    <div class="mt-6 flex flex-col gap-2">
      <button id="upd-apply-btn" type="button" class="gold w-full rounded-full px-6 py-3.5 text-sm font-semibold transition active:scale-95 shadow-lg shadow-gold/20 flex items-center justify-center gap-2">
        <span>Update Now</span>
      </button>
      <button id="upd-later-btn" type="button" class="text-xs text-cream/50 py-2">Maybe later</button>
    </div>
  </div>
</div>
`;

const mainScriptMarker = '<script>\n// ---- Supabase:';
if (!html.includes('id="upd-modal"')) {
  if (html.includes(mainScriptMarker)) {
    html = html.replace(mainScriptMarker, updateModalHtml + '\n' + mainScriptMarker);
  } else {
    html = html.replace('</body>', updateModalHtml + '\n</body>');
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

// 8. Inject Live In-App OTA Update & Google & Profile Logic
const liveUpdateAndAuthLogic = `
// ---- Live In-App OTA Updates & Google Login ----
const CURRENT_VERSION = '1.0.6';
const CURRENT_BUILD = 7;
let pendingUpdate = null;
const GOOGLE_CLIENT_ID = '358742876615-YOUR_CLIENT_ID.apps.googleusercontent.com';
const LOCAL_ORDERS_KEY = 'mod_orders_cache';
const LOCAL_PROFILE_KEY = 'mod_profile_cache';
const REMOTE_VERSION_URL = 'https://raw.githubusercontent.com/tahachiplunkar03-stack/Moods-of-desserts/main/dist/version.json';
const REMOTE_HTML_URL = 'https://raw.githubusercontent.com/tahachiplunkar03-stack/Moods-of-desserts/main/dist/index.html';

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
      }
    }
  } catch (e) {}
}

async function checkForAppUpdates(manual = false) {
  if (manual) toast('Checking for updates… ⏳');
  let remote = null;

  // 1. Check live remote endpoints (GitHub raw + jsDelivr edge CDN)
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

  // 2. Fallback to Supabase app_updates table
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
    if (!pendingUpdate) pendingUpdate = { build_number: 7, version: '1.0.6' };
  }

  if (pendingUpdate.update_type === 'store' && pendingUpdate.download_url) {
    window.open(pendingUpdate.download_url, '_blank');
    const modal = document.getElementById('upd-modal');
    if (modal) { modal.classList.add('hidden'); modal.classList.remove('grid'); }
    return;
  }

  // Live OTA Hot-Code Push: Download from primary GitHub raw or jsDelivr global edge CDN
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
      localStorage.setItem('mod_live_ota_build', String(pendingUpdate.build_number || 7));
      localStorage.setItem('mod_live_ota_ver', pendingUpdate.version || '1.0.6');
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

// Global Delegated Click Listener for Navigation, Modals, Updates, and Actions
document.addEventListener('click', function(e) {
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
    toast(\`Welcome, \${user.user_metadata.name}!\\u2728\`);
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
        toast('Signed in with Google successfully! \\u2728');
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
        const modals = ['#upd-modal', '#trk', '#acct', '#paid'];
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

html = html.replace('const UPI_ID = ', liveUpdateAndAuthLogic + '\nconst UPI_ID = ');

// 9. Replace cust(), head(), sheet(), readForm(), and acct() with Universal Profile & Address System
const originalCustToAm = html.substring(
  html.indexOf('function cust() {'),
  html.indexOf('let AM = \'in\';')
);

const newCustToAm = `function cust() { // customer details added to WhatsApp order message
  loadProfileCache();
  const name = (U && U.name) || P.name || 'Customer';
  let t = \`Customer: \${name}\\n\`;
  if (P.phone) t += \`Phone: \${P.phone}\\n\`;
  t += P.mode === 'Pickup'
    ? 'Order type: Pickup from cafe (Burondi Naka, Dapoli)\\n'
    : (P.addr ? \`Order type: Delivery\\nAddress: \${P.addr}, \${P.area || ''} - \${P.pin || ''}\\n\` : '');
  return t + '\\n';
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
}

function sheet(open) {
  const o = $('#acct');
  if (o) {
    o.classList.toggle('hidden', !open);
    o.classList.toggle('grid', open);
  }
}

function readForm() {
  [['#fnm', 'name'], ['#fph', 'phone'], ['#fad', 'addr'], ['#far', 'area'], ['#fpn', 'pin']].forEach(([q, k]) => {
    const el = document.querySelector(q);
    if (el) P[k] = el.value.trim();
  });
}

function acct() {
  loadProfileCache();
  const b = $('#abody');
  if (!b) return;

  const activeVer = localStorage.getItem('mod_live_ota_ver') || CURRENT_VERSION;
  const f = (id, ph, v, x = '') => \`<input id="\${id}" placeholder="\${ph}" value="\${esc(v || '')}" class="fld" \${x}>\`;

  // Header (User profile card or Guest banner with Google Sign In)
  let headerHtml = '';
  if (U) {
    headerHtml = \`
      <div class="flex items-center gap-3 text-left pb-4 border-b border-gold/15">
        \${U.pic ? \`<img src="\${esc(U.pic)}" referrerpolicy="no-referrer" alt="" class="h-12 w-12 rounded-full border border-gold/40 shrink-0">\` : \`<div class="grid h-12 w-12 place-items-center rounded-full bg-gold/20 text-gold text-lg font-bold shrink-0">\${esc((U.name || 'C')[0])}</div>\`}
        <div class="min-w-0 flex-1">
          <p class="truncate font-semibold text-cream text-base">\${esc(U.name || 'Customer')}</p>
          <p class="truncate text-xs text-cream/60">\${esc(U.email || '')}</p>
          <span class="inline-block mt-1 text-[10px] text-green-400 bg-green-950/60 border border-green-500/30 px-2 py-0.5 rounded-full font-medium">✓ Google Account Connected</span>
        </div>
        <button id="aout" type="button" class="text-xs text-cream/60 hover:text-red-300 border border-cream/20 rounded-full px-3 py-1.5 transition shrink-0">Sign out</button>
      </div>
    \`;
  } else {
    headerHtml = \`
      <div class="rounded-2xl border border-gold/25 bg-espresso/50 p-4 text-left">
        <div class="flex items-center gap-3">
          <div class="grid h-10 w-10 place-items-center rounded-full bg-gold/15 text-gold text-xl shrink-0">👤</div>
          <div class="min-w-0 flex-1">
            <p class="font-semibold text-cream text-sm">Guest Profile</p>
            <p class="text-[11px] text-cream/60">Save details below for instant WhatsApp & UPI ordering</p>
          </div>
        </div>
        <div class="mt-3">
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
      </div>
    \`;
  }

  // Profile & Address details form
  b.innerHTML = \`
    <h3 class="font-serif text-2xl font-bold text-cream text-left mb-3">Account & Profile</h3>
    \${headerHtml}

    <div class="mt-5 text-left">
      <h4 class="font-serif text-sm font-semibold text-gold mb-2.5 flex items-center gap-1.5">
        <i data-lucide="map-pin" class="h-4 w-4"></i> Contact & Delivery Address
      </h4>
      <div class="mb-3 flex gap-2">
        \${['Delivery', 'Pickup'].map(m => \`
          <button type="button" data-mode="\${m}" class="flex-1 rounded-full px-4 py-2 text-xs font-semibold transition \${P.mode === m ? 'gold shadow-md' : 'glass text-cream/70'}">\${m}</button>
        \`).join('')}
      </div>
      <div class="grid gap-2 text-left">
        \${f('fnm', 'Your Name / Customer Name', P.name || (U ? U.name : ''))}
        \${f('fph', '10-digit Mobile Number', P.phone, 'type="tel" inputmode="numeric" maxlength="10"')}
        \${P.mode === 'Delivery' ? \`
          <textarea id="fad" rows="2" placeholder="House / Flat No., Building, Street" class="fld">\${esc(P.addr || '')}</textarea>
          <div class="grid grid-cols-2 gap-2">
            \${f('far', 'Area / Landmark', P.area)}
            \${f('fpn', 'Pincode (6 digits)', P.pin, 'type="tel" inputmode="numeric" maxlength="6"')}
          </div>
        \` : \`
          <div class="px-3 py-2.5 rounded-2xl bg-cream/5 text-xs text-cream/70 border border-gold/15">
            📍 Pickup Point: <strong>Moods of Desserts Cafe</strong>, Burondi Naka, Dapoli.
          </div>
        \`}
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

// 10. Update placed(method) to cache orders locally and save to database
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
  const snap = { ...cur }, mode = P.mode || 'Delivery', no = 'MOD' + Math.floor(1000 + Math.random() * 9000);
  ord = { id: no, t: snap.t, n: snap.n, mode, st: 0, items: snap.items ? snap.items.map(it => it.name + ' x' + it.qty).join(', ') : (snap.n + ' items'), date: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) };
  
  // Save order to local cache for instant tracking
  try {
    const list = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
    list.unshift(ord);
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(list.slice(0, 25)));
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

// 11. Update trk() to show live active tracking and full past orders history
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
          Craving something sweet? Explore handcrafted custom cakes, waffles, thick shakes & donuts from Moods of Desserts!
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
          <p class="font-serif text-2xl font-bold text-gold">\${inr(active.t || 0)}</p>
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
          <a data-wa="Hi Moods of Desserts! Checking on my order \${esc(active.id || '')}" target="_blank" rel="noopener" class="flex-1 rounded-full border border-gold/40 px-3 py-2 text-center text-xs font-semibold text-gold transition hover:bg-gold/10 flex items-center justify-center gap-1.5">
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

// 12. Update #abody click listener to handle mode toggle, Google login, and save profile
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
  if (t.id === 'gbtn' || t.closest('#gbtn')) { loginWithGoogle(); return; }
  if (t.id === 'btn-check-update' || t.closest('#btn-check-update')) { checkForAppUpdates(true); return; }
  if (t.dataset.mode) { readForm(); P.mode = t.dataset.mode; acct(); return; }
  if (t.id === 'asave' || t.closest('#asave')) {
    readForm();
    const bad = !/^\\d{10}$/.test(P.phone || '')
      ? 'Please enter a 10-digit mobile number.'
      : P.mode === 'Delivery' && (!P.addr || !/^\\d{6}$/.test(P.pin || ''))
      ? 'Please enter your address and a 6-digit pincode.'
      : '';
    const errEl = $('#aerr');
    if (bad) {
      if (errEl) errEl.textContent = bad;
      return;
    }
    if (errEl) errEl.textContent = '';
    
    // Save locally
    try {
      localStorage.setItem('mod_profile_data', JSON.stringify({
        name: P.name || '',
        phone: P.phone || '',
        mode: P.mode || 'Delivery',
        addr: P.addr || '',
        area: P.area || '',
        pin: P.pin || ''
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
            phone: P.phone,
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
    sheet(false);
    toast('Profile & address saved successfully! ✨');
    return;
  }`;

if (html.includes(oldAbodyClick)) {
  html = html.replace(oldAbodyClick, newAbodyClick);
}

// 13. Initialize with profile cache load and direct click bindings
const oldInit = `head();
tabs(); grid(); feat(); atelier(); bar(); route();
if (window.lucide) lucide.createIcons();`;

const newInit = `checkOAuthCallback();
loadProfileCache();
head();
tabs(); grid(); feat(); atelier(); bar(); route();
if (window.lucide) lucide.createIcons();

// Direct button listeners for Account, Orders, and Updates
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

// Automatic silent update check 1.5 seconds after startup
setTimeout(() => { checkForAppUpdates(false); }, 1500);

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

// Write to dist/index.html and index.html
const distDir = path.join(__dirname, 'dist');
if (!fs.existsSync(distDir)) fs.mkdirSync(distDir, { recursive: true });

fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');
fs.writeFileSync(path.join(__dirname, 'index.html'), html, 'utf8');

console.log('Successfully generated updated HTML with Profile, Address, Orders & Reliable Tabs!');
