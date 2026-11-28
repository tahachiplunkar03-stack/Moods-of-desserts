const fs = require('fs');
const path = require('path');

const uploadedLogo = 'C:/Users/chipl/.gemini/antigravity/brain/810f2c93-84f9-41a0-ab42-edd425a82212/.user_uploaded/media_1795887195774_0eac7a03.png';

if (!fs.existsSync(uploadedLogo)) {
  console.error('Uploaded logo not found at:', uploadedLogo);
  process.exit(1);
}

const logoBuffer = fs.readFileSync(uploadedLogo);
const logoBase64 = 'data:image/png;base64,' + logoBuffer.toString('base64');

// 1. Copy to root, dist, and android assets
fs.writeFileSync(path.join(__dirname, 'logo.png'), logoBuffer);
fs.writeFileSync(path.join(__dirname, 'dist', 'logo.png'), logoBuffer);

const androidAssetsDir = path.join(__dirname, 'android', 'app', 'src', 'main', 'assets', 'public');
if (fs.existsSync(androidAssetsDir)) {
  fs.writeFileSync(path.join(androidAssetsDir, 'logo.png'), logoBuffer);
}

// 2. Update index.html and dist/index.html to use the new logo
function updateLogoInHtml(filePath) {
  if (!fs.existsSync(filePath)) return;
  let html = fs.readFileSync(filePath, 'utf8');

  // Replace base64 favicon or link
  html = html.replace(/<link rel="icon" type="image\/png" href="[^"]*">/, '<link rel="icon" type="image/png" href="logo.png">');
  html = html.replace(/<link rel="apple-touch-icon" href="[^"]*">/, '<link rel="apple-touch-icon" href="logo.png">');

  // Replace :root{--logo:url(...)} with new logo
  html = html.replace(/:root\{--logo:url\([^)]*\)\}/, `:root{--logo:url('logo.png')}`);

  fs.writeFileSync(filePath, html, 'utf8');
}

updateLogoInHtml(path.join(__dirname, 'index.html'));
updateLogoInHtml(path.join(__dirname, 'dist', 'index.html'));
if (fs.existsSync(path.join(androidAssetsDir, 'index.html'))) {
  updateLogoInHtml(path.join(androidAssetsDir, 'index.html'));
}

// Also update moods-app-full.html so original source reflects new logo
updateLogoInHtml(path.join(__dirname, 'moods-app-full.html'));

// 3. Update Android splash & launcher icons
const resDir = path.join(__dirname, 'android', 'app', 'src', 'main', 'res');
const splashTargets = [
  'drawable/splash.png',
  'drawable-port-hdpi/splash.png',
  'drawable-port-mdpi/splash.png',
  'drawable-port-xhdpi/splash.png',
  'drawable-port-xxhdpi/splash.png',
  'drawable-port-xxxhdpi/splash.png',
  'drawable-land-hdpi/splash.png',
  'drawable-land-mdpi/splash.png',
  'drawable-land-xhdpi/splash.png',
  'drawable-land-xxhdpi/splash.png',
  'drawable-land-xxxhdpi/splash.png'
];

splashTargets.forEach(rel => {
  const targetPath = path.join(resDir, rel);
  if (fs.existsSync(path.dirname(targetPath))) {
    fs.writeFileSync(targetPath, logoBuffer);
  }
});

const launcherTargets = [
  'mipmap-mdpi/ic_launcher.png',
  'mipmap-mdpi/ic_launcher_round.png',
  'mipmap-hdpi/ic_launcher.png',
  'mipmap-hdpi/ic_launcher_round.png',
  'mipmap-xhdpi/ic_launcher.png',
  'mipmap-xhdpi/ic_launcher_round.png',
  'mipmap-xxhdpi/ic_launcher.png',
  'mipmap-xxhdpi/ic_launcher_round.png',
  'mipmap-xxxhdpi/ic_launcher.png',
  'mipmap-xxxhdpi/ic_launcher_round.png'
];

launcherTargets.forEach(rel => {
  const targetPath = path.join(resDir, rel);
  if (fs.existsSync(path.dirname(targetPath))) {
    fs.writeFileSync(targetPath, logoBuffer);
  }
});

console.log('✅ Logo updated successfully across all HTML, dist, and Android resources!');
