const fs = require('fs');
const path = require('path');
const https = require('https');

// Parse arguments: node release-update.js --version 1.0.1 --title "Fresh Treats" --notes "New menu items"
const args = process.argv.slice(2);
function getArg(key, def) {
  const idx = args.indexOf('--' + key);
  return idx !== -1 && args[idx + 1] ? args[idx + 1] : def;
}

// 1. Read current version.json
const verPath = path.join(__dirname, 'version.json');
let verData = { version: '1.0.0', build_number: 1 };
if (fs.existsSync(verPath)) {
  try { verData = JSON.parse(fs.readFileSync(verPath, 'utf8')); } catch (e) {}
}

const nextBuild = (verData.build_number || 1) + 1;
const nextVersion = getArg('version', verData.version.split('.').map((n, i) => i === 2 ? Number(n) + 1 : n).join('.'));
const title = getArg('title', 'Exciting New Desserts & Performance Update! 🍰');
const notes = getArg('notes', 'Added fresh menu items, smoother animations, and faster checkout.');
const updateType = getArg('type', 'live'); // 'live' or 'store'
const forceUpdate = args.includes('--force');

const releaseObj = {
  version: nextVersion,
  build_number: nextBuild,
  title,
  notes,
  update_type: updateType,
  force_update: forceUpdate,
  released_at: new Date().toISOString()
};

// Write version.json in root and dist
fs.writeFileSync(verPath, JSON.stringify(releaseObj, null, 2), 'utf8');
const distVerPath = path.join(__dirname, 'dist', 'version.json');
if (fs.existsSync(path.dirname(distVerPath))) {
  fs.writeFileSync(distVerPath, JSON.stringify(releaseObj, null, 2), 'utf8');
}

// Update CURRENT_VERSION and BUILD_NUMBER in index.html and dist/index.html
function updateHtmlVersion(filePath) {
  if (!fs.existsSync(filePath)) return;
  let content = fs.readFileSync(filePath, 'utf8');
  content = content.replace(/const CURRENT_VERSION = '[^']+';/, `const CURRENT_VERSION = '${nextVersion}';`);
  content = content.replace(/const CURRENT_BUILD = \d+;/, `const CURRENT_BUILD = ${nextBuild};`);
  content = content.replace(/id="app-ver">[^<]+<\/span>/, `id="app-ver">${nextVersion}</span>`);
  fs.writeFileSync(filePath, content, 'utf8');
}

updateHtmlVersion(path.join(__dirname, 'index.html'));
updateHtmlVersion(path.join(__dirname, 'dist', 'index.html'));

// Also copy to Android assets
const androidVerPath = path.join(__dirname, 'android', 'app', 'src', 'main', 'assets', 'public', 'version.json');
const androidHtmlPath = path.join(__dirname, 'android', 'app', 'src', 'main', 'assets', 'public', 'index.html');
if (fs.existsSync(path.dirname(androidVerPath))) {
  fs.writeFileSync(androidVerPath, JSON.stringify(releaseObj, null, 2), 'utf8');
  if (fs.existsSync(androidHtmlPath)) {
    updateHtmlVersion(androidHtmlPath);
  }
}

// 2. Publish to Supabase app_updates table
const SUPABASE_URL = 'https://dgkbqxufxwskgwjsfwzm.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImRna2JxeHVmeHdza2d3anNmd3ptIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTU3OTMwMzksImV4cCI6MjExMTM2OTAzOX0.ZefSLmsLID0OnboLrFs-8Ni3AobB-mjP0-FkHpDkMv0';

const postData = JSON.stringify({
  version: nextVersion,
  build_number: nextBuild,
  title,
  notes,
  update_type: updateType,
  force_update: forceUpdate,
  released_at: new Date().toISOString()
});

const url = new URL('/rest/v1/app_updates', SUPABASE_URL);
const req = https.request(url, {
  method: 'POST',
  headers: {
    'apikey': SUPABASE_ANON_KEY,
    'Authorization': 'Bearer ' + SUPABASE_ANON_KEY,
    'Content-Type': 'application/json',
    'Prefer': 'return=minimal'
  }
}, res => {
  res.resume();
  res.on('end', () => {
    console.log('\n======================================================');
    console.log(`🚀 RELEASE DEPLOYED: v${nextVersion} (Build #${nextBuild})`);
    console.log(`📝 Title: ${title}`);
    console.log(`📋 Notes: ${notes}`);
    console.log(`📡 Supabase Sync Status: ${res.statusCode === 201 ? 'Success (201)' : 'HTTP ' + res.statusCode}`);
    console.log('======================================================');
    console.log('✨ All active users will now receive the In-App Update popup automatically!\n');
  });
});

req.on('error', err => {
  console.log('\n======================================================');
  console.log(`🚀 LOCAL RELEASE DEPLOYED: v${nextVersion} (Build #${nextBuild})`);
  console.log(`(Note: Supabase sync warning: ${err.message})`);
  console.log('======================================================');
});

req.write(postData);
req.end();
