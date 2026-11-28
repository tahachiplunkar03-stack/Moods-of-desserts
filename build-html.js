const fs = require('fs');
const path = require('path');

const srcPath = path.join(__dirname, 'moods-app-full.html');
let html = fs.readFileSync(srcPath, 'utf8');

// 1. Add Google Identity Services script into head
if (!html.includes('accounts.google.com/gsi/client')) {
  html = html.replace(
    '<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>',
    '<script src="https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js"></script>\n<script src="https://accounts.google.com/gsi/client" async defer></script>'
  );
}

// 2. Add Update Modal HTML before </body>
const updateModalHtml = `
<!-- In-App Live OTA Update Modal -->
<div id="upd-modal" class="fixed inset-0 z-[99] hidden place-items-center bg-espresso/85 px-5 backdrop-blur-md">
  <div class="glass relative max-h-[92vh] w-full max-w-sm rounded-3xl p-7 text-center pop border border-gold/30">
    <div class="mx-auto grid h-14 w-14 place-items-center rounded-full bg-gold/15 text-gold text-2xl">✨</div>
    <span class="gold mt-3 inline-block rounded-full px-3 py-0.5 text-[10px] font-bold">New Update Available</span>
    <h3 class="mt-2 font-serif text-2xl font-bold" id="upd-title">Update Available</h3>
    <p class="mt-1 text-xs text-gold font-medium" id="upd-ver">v1.0.1</p>
    <div class="mt-4 rounded-2xl bg-espresso/60 p-4 text-left border border-gold/10">
      <p class="text-[11px] uppercase tracking-wider text-cream/50 font-semibold">What's New:</p>
      <p class="mt-1 text-xs leading-relaxed text-cream/80" id="upd-notes">Fresh new items added to the menu & performance enhancements.</p>
    </div>
    <div class="mt-6 flex flex-col gap-2">
      <button id="upd-apply-btn" class="gold w-full rounded-full px-6 py-3.5 text-sm font-semibold transition active:scale-95 shadow-lg shadow-gold/20">Update Now</button>
      <button id="upd-later-btn" class="text-xs text-cream/50 py-2">Maybe later</button>
    </div>
  </div>
</div>
`;

if (!html.includes('id="upd-modal"')) {
  html = html.replace('</body>', updateModalHtml + '\n</body>');
}

// 3. Add Google Button & Version Check UI in acct()
const versionCheckCard = `
    <div class="mt-5 flex items-center justify-between rounded-2xl border border-gold/20 bg-cream/5 px-4 py-3 text-left">
      <div>
        <p class="text-xs font-semibold text-cream">App Version</p>
        <p class="text-[11px] text-cream/50">v<span id="app-ver">\${CURRENT_VERSION}</span> · <span id="app-status">Up to date</span></p>
      </div>
      <button type="button" id="btn-check-update" class="rounded-full border border-gold/40 px-3.5 py-1.5 text-xs font-semibold text-gold transition active:scale-95 hover:bg-gold/10 flex items-center gap-1.5">
        <i data-lucide="refresh-cw" class="h-3 w-3"></i> Check update
      </button>
    </div>`;

const oldAcctGuest = `b.innerHTML = \`<h3 class="font-serif text-2xl">\${up ? 'Create account' : 'Sign in'}</h3><p class="mt-2 text-sm leading-relaxed text-cream/70">\${up ? 'Create an account to save your address and order faster.' : 'Sign in to use your saved address.'}</p>
      <form id="aform" class="mt-5 grid gap-2 text-left" novalidate>\${up ? '<input id="lnm" placeholder="Your name" autocomplete="name" class="fld">' : ''}<input id="lem" type="email" placeholder="Email" autocomplete="email" class="fld"><input id="lpw" type="password" placeholder="Password (min 6 characters)" autocomplete="\${up ? 'new-password' : 'current-password'}" class="fld"><p id="aerr" class="min-h-[1rem] text-xs text-gold"></p><button class="gold w-full rounded-full px-6 py-3.5 text-sm font-semibold transition active:scale-95">\${up ? 'Create account' : 'Sign in'}</button></form>
      <button data-am="\${up ? 'in' : 'up'}" class="mt-4 text-sm text-cream/70">\${up ? 'Already have an account? Sign in' : 'New here? Create an account'}</button>\`;`;

const newAcctGuest = `b.innerHTML = \`<h3 class="font-serif text-2xl">\${up ? 'Create account' : 'Sign in'}</h3><p class="mt-2 text-sm leading-relaxed text-cream/70">\${up ? 'Sign in to save your address and track orders in real time.' : 'Welcome back! Sign in to use your saved address.'}</p>
      <div class="mt-5">
        <button type="button" id="gbtn" class="flex items-center justify-center gap-3 w-full rounded-full border border-gold/40 bg-white text-zinc-900 font-semibold px-6 py-3.5 text-sm shadow-md transition active:scale-95 hover:bg-zinc-100">
          <svg class="h-5 w-5" viewBox="0 0 24 24">
            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
          </svg>
          <span>Continue with Google</span>
        </button>
        <div class="my-4 flex items-center gap-3">
          <div class="h-px flex-1 bg-gold/20"></div>
          <span class="text-xs text-cream/40 uppercase tracking-wider">or with email</span>
          <div class="h-px flex-1 bg-gold/20"></div>
        </div>
      </div>
      <form id="aform" class="grid gap-2 text-left" novalidate>\${up ? '<input id="lnm" placeholder="Your name" autocomplete="name" class="fld">' : ''}<input id="lem" type="email" placeholder="Email" autocomplete="email" class="fld"><input id="lpw" type="password" placeholder="Password (min 6 characters)" autocomplete="\${up ? 'new-password' : 'current-password'}" class="fld"><p id="aerr" class="min-h-[1rem] text-xs text-gold"></p><button class="gold w-full rounded-full px-6 py-3.5 text-sm font-semibold transition active:scale-95">\${up ? 'Create account' : 'Sign in'}</button></form>
      <button data-am="\${up ? 'in' : 'up'}" class="mt-4 text-sm text-cream/70">\${up ? 'Already have an account? Sign in' : 'New here? Create an account'}</button>
      ${versionCheckCard}\`;
      if (window.lucide) lucide.createIcons();`;

if (html.includes(oldAcctGuest)) {
  html = html.replace(oldAcctGuest, newAcctGuest);
}

// In acct() for logged-in user, also add versionCheckCard
const oldAcctUserEnd = `<button id="aout" class="mt-3 text-sm text-cream/60">Sign out</button> <button id="adel" class="ml-5 mt-3 text-sm text-red-300/80">Delete account</button>\`;`;
const newAcctUserEnd = `<button id="aout" class="mt-3 text-sm text-cream/60">Sign out</button> <button id="adel" class="ml-5 mt-3 text-sm text-red-300/80">Delete account</button>
    ${versionCheckCard}\`;
    if (window.lucide) lucide.createIcons();`;

if (html.includes(oldAcctUserEnd)) {
  html = html.replace(oldAcctUserEnd, newAcctUserEnd);
}

// 4. Inject Google OAuth & In-App Update Logic
const updateAndAuthLogic = `
// ---- Live In-App OTA Updates & Google Login ----
const CURRENT_VERSION = '1.0.0';
const CURRENT_BUILD = 1;
let pendingUpdate = null;
const GOOGLE_CLIENT_ID = '358742876615-YOUR_CLIENT_ID.apps.googleusercontent.com';
const LOCAL_ORDERS_KEY = 'mod_orders_cache';
const LOCAL_PROFILE_KEY = 'mod_profile_cache';

async function checkForAppUpdates(manual = false) {
  if (manual) toast('Checking for updates… ⏳');
  let remote = null;

  // 1. Check Supabase app_updates table
  if (SB_ON) {
    try {
      const r = await sbf('/rest/v1/app_updates?select=*&order=build_number.desc&limit=1');
      if (r.data && r.data[0]) remote = r.data[0];
    } catch (e) {}
  }

  // 2. Check version.json fallback
  if (!remote) {
    try {
      const res = await fetch('version.json?t=' + Date.now());
      if (res.ok) remote = await res.json();
    } catch (e) {}
  }

  if (remote && remote.build_number > CURRENT_BUILD) {
    pendingUpdate = remote;
    $('#upd-title').textContent = remote.title || 'Update Available!';
    $('#upd-ver').textContent = 'v' + remote.version;
    $('#upd-notes').textContent = remote.notes || 'Exciting new treats and performance improvements are ready!';
    const modal = $('#upd-modal');
    modal.classList.remove('hidden');
    modal.classList.add('grid');
    if (window.lucide) lucide.createIcons();
  } else if (manual) {
    toast(\`You're on the latest version v\${CURRENT_VERSION} ✨\`);
  }
}

function applyAppUpdate() {
  if (!pendingUpdate) return;
  toast('Updating app… 🚀');
  const modal = $('#upd-modal');
  modal.classList.add('hidden');
  modal.classList.remove('grid');

  if (pendingUpdate.update_type === 'store' && pendingUpdate.download_url) {
    window.open(pendingUpdate.download_url, '_blank');
    return;
  }

  // Live OTA update: wipe browser cache & reload fresh assets
  if ('caches' in window) {
    caches.keys().then(names => names.forEach(name => caches.delete(name)));
  }
  setTimeout(() => {
    window.location.reload(true);
  }, 500);
}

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

// Inject before const UPI_ID
html = html.replace('const UPI_ID = ', updateAndAuthLogic + '\nconst UPI_ID = ');

// 5. Update loadUser to cache profile
const oldLoadUser = `async function loadUser(user) { // build U and P from the session + profiles row
  if (!user) { U = null; P = { mode: 'Delivery' }; return; }
  const md = user.user_metadata || {};
  U = { id: user.id, name: md.name || md.full_name || user.email.split('@')[0], email: user.email, pic: md.avatar_url || '' };
  const r = await sbf(\`/rest/v1/profiles?id=eq.\${user.id}&select=phone,mode,addr,area,pin\`);
  const d = r.data && r.data[0];
  P = d ? { mode: d.mode || 'Delivery', phone: d.phone || '', addr: d.addr || '', area: d.area || '', pin: d.pin || '' } : { mode: 'Delivery' };
}`;

const newLoadUser = `async function loadUser(user) { // build U and P from the session + profiles row
  if (!user) { U = null; P = { mode: 'Delivery' }; return; }
  const md = user.user_metadata || {};
  U = { id: user.id, name: md.name || md.full_name || (user.email ? user.email.split('@')[0] : 'Customer'), email: user.email || '', pic: md.avatar_url || md.picture || '' };
  let d = null;
  if (SB_ON) {
    const r = await sbf(\`/rest/v1/profiles?id=eq.\${user.id}&select=phone,mode,addr,area,pin\`);
    d = r.data && r.data[0];
  }
  if (!d) {
    try { d = JSON.parse(localStorage.getItem(LOCAL_PROFILE_KEY + '_' + user.id)); } catch (e) {}
  }
  P = d ? { mode: d.mode || 'Delivery', phone: d.phone || '', addr: d.addr || '', area: d.area || '', pin: d.pin || '' } : { mode: 'Delivery' };
}`;

if (html.includes(oldLoadUser)) {
  html = html.replace(oldLoadUser, newLoadUser);
}

// 6. Update asave to cache profile in localStorage
const oldAsave = `bar(); sheet(false); toast('Saved. These details will be added to your orders.');`;
const newAsave = `try { localStorage.setItem(LOCAL_PROFILE_KEY + '_' + U.id, JSON.stringify(P)); } catch (e) {}
    bar(); sheet(false); toast('Saved to database. These details will be added to your orders.');`;
if (html.includes(oldAsave)) {
  html = html.replace(oldAsave, newAsave);
}

// 7. Update placed(method) to cache orders locally and save to database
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
  const snap = { ...cur }, mode = P.mode || 'Delivery', no = 'MOD' + Math.floor(1000 + Math.random() * 9000);
  ord = { id: no, t: snap.t, n: snap.n, mode, st: 0, items: snap.items, date: new Date().toLocaleDateString('en-IN', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) };
  
  // Save order to local cache for instant tracking
  try {
    const list = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]');
    list.unshift(ord);
    localStorage.setItem(LOCAL_ORDERS_KEY, JSON.stringify(list.slice(0, 25)));
  } catch (e) {}

  setTimeout(trk, 600);
  if (!SB_ON) return;
  await fresh();
  const row = {
    order_no: no,
    user_id: U ? U.id : null,
    customer_name: U ? U.name : 'Guest Customer',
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

// 8. Update lastOrder and trk() to display active order tracker + previous order history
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
  const o = $('#trk'), b = $('#tbody');
  o.classList.remove('hidden'); o.classList.add('grid');
  ord = await lastOrder();
  
  let cachedOrders = [];
  try { cachedOrders = JSON.parse(localStorage.getItem(LOCAL_ORDERS_KEY) || '[]'); } catch (e) {}
  
  const active = ord || cachedOrders[0];
  if (!active) {
    b.innerHTML = '<h3 class="font-serif text-2xl">No orders yet</h3><p class="mt-2 text-sm text-cream/60">Add something tasty from the menu and send your order.</p>';
    return;
  }
  if (active.cancelled) {
    b.innerHTML = \`<h3 class="font-serif text-2xl">Order \${esc(active.id)}</h3><p class="mt-2 text-sm text-cream/60">This order was cancelled. Please contact the cafe on WhatsApp.</p>\`;
    return;
  }
  const S = (active.mode === 'Pickup')
    ? ['Order placed', 'Preparing your order', 'Ready for pickup', 'Picked up']
    : ['Order placed', 'Preparing your order', 'Out for delivery', 'Delivered'];
  const st = active.st || 0;
  
  let historyHtml = '';
  if (cachedOrders.length > 1) {
    historyHtml = \`
      <div class="mt-6 border-t border-gold/15 pt-4 text-left">
        <h4 class="font-serif text-sm font-semibold text-gold mb-2">Previous Orders</h4>
        <div class="space-y-2 max-h-36 overflow-y-auto pr-1">
          \${cachedOrders.slice(1, 5).map(o => \`
            <div class="glass rounded-xl p-2.5 text-xs flex justify-between items-center">
              <div>
                <p class="font-semibold text-cream">\${esc(o.id)}</p>
                <p class="text-cream/50">\${o.date || ''} · \${o.n} items</p>
              </div>
              <p class="font-serif font-bold text-gold">\${inr(o.t)}</p>
            </div>
          \`).join('')}
        </div>
      </div>
    \`;
  }

  b.innerHTML = \`
    <h3 class="font-serif text-2xl">Order \${esc(active.id)}</h3>
    <p class="font-serif text-3xl text-gold">\${inr(active.t)}</p>
    <p class="mt-1 text-xs text-cream/60">\${st < 3 ? 'Live order progress' : 'Delivered & enjoyed!'} · \${active.n} items</p>
    <div class="mt-4 grid gap-3 text-left">
      \${S.map((x, i) => \`<p class="flex items-center gap-3 text-sm \${i <= st ? 'text-cream' : 'text-cream/30'}"><span class="grid h-6 w-6 place-items-center rounded-full text-xs \${i <= st ? 'gold' : 'glass'}">\${i <= st ? '✓' : i + 1}</span>\${x}</p>\`).join('')}
    </div>
    \${U ? '' : '<p class="mt-4 text-xs text-gold">Sign in with Google to sync your saved address & orders.</p>'}
    <p class="mt-3 text-xs text-cream/50">The café confirms your order on WhatsApp.</p>
    \${historyHtml}
  \`;
  clearTimeout(ot);
  if (U && st < 3 && !$('#trk').classList.contains('hidden')) ot = setTimeout(trk, 8000);
}`;

if (html.includes(oldTrk)) {
  html = html.replace(oldTrk, newTrk);
}

// 9. Add event listeners for #gbtn, #btn-check-update, #upd-apply-btn, #upd-later-btn
const oldAbodyClick = `$('#abody').addEventListener('click', async e => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.dataset.am) { AM = t.dataset.am; acct(); }`;

const newAbodyClick = `$('#abody').addEventListener('click', async e => {
  const t = e.target.closest('button');
  if (!t) return;
  if (t.id === 'gbtn') { loginWithGoogle(); return; }
  if (t.id === 'btn-check-update') { checkForAppUpdates(true); return; }
  if (t.dataset.am) { AM = t.dataset.am; acct(); }`;

if (html.includes(oldAbodyClick)) {
  html = html.replace(oldAbodyClick, newAbodyClick);
}

// 10. Listen to Update modal buttons and auto-check on startup
const oldInit = `head();
tabs(); grid(); feat(); atelier(); bar(); route();
if (window.lucide) lucide.createIcons();`;

const newInit = `checkOAuthCallback();
head();
tabs(); grid(); feat(); atelier(); bar(); route();
if (window.lucide) lucide.createIcons();

// Update modal listeners
$('#upd-apply-btn').onclick = applyAppUpdate;
$('#upd-later-btn').onclick = () => {
  const m = $('#upd-modal');
  m.classList.add('hidden');
  m.classList.remove('grid');
};

// Automatic silent update check 2 seconds after startup
setTimeout(() => { checkForAppUpdates(false); }, 2000);`;

if (html.includes(oldInit)) {
  html = html.replace(oldInit, newInit);
}

// Write to dist/index.html and index.html
const distDir = path.join(__dirname, 'dist');
if (!fs.existsSync(distDir)) fs.mkdirSync(distDir, { recursive: true });

fs.writeFileSync(path.join(distDir, 'index.html'), html, 'utf8');
fs.writeFileSync(path.join(__dirname, 'index.html'), html, 'utf8');

// Copy privacy and delete account pages to dist as well
fs.copyFileSync(path.join(__dirname, 'privacy.html'), path.join(distDir, 'privacy.html'));
fs.copyFileSync(path.join(__dirname, 'delete-account.html'), path.join(distDir, 'delete-account.html'));

console.log('Successfully generated dist/index.html and root index.html with In-App OTA Updates, Google Sign-in & Database persistence!');
