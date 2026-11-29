const fs = require('fs');
const path = require('path');

let logoPath = path.join(__dirname, 'logo.png');
const uploadedLogo = 'C:/Users/chipl/.gemini/antigravity/brain/810f2c93-84f9-41a0-ab42-edd425a82212/.user_uploaded/media_1795887195774_0eac7a03.png';

if (fs.existsSync(uploadedLogo)) {
  logoPath = uploadedLogo;
} else if (!fs.existsSync(logoPath)) {
  console.error('No logo found at', logoPath, 'or', uploadedLogo);
  process.exit(1);
}

console.log('Using logo from:', logoPath);
const logoBuffer = fs.readFileSync(logoPath);

// 1. Copy to root, dist, and android assets
fs.writeFileSync(path.join(__dirname, 'logo.png'), logoBuffer);
fs.writeFileSync(path.join(__dirname, 'dist', 'logo.png'), logoBuffer);

const androidAssetsDir = path.join(__dirname, 'android', 'app', 'src', 'main', 'assets', 'public');
if (fs.existsSync(androidAssetsDir)) {
  fs.writeFileSync(path.join(androidAssetsDir, 'logo.png'), logoBuffer);
}

// 2. Update Android Adaptive Background Color (#2A0E25)
const resDir = path.join(__dirname, 'android', 'app', 'src', 'main', 'res');

const valuesBgFile = path.join(resDir, 'values', 'ic_launcher_background.xml');
if (fs.existsSync(valuesBgFile)) {
  fs.writeFileSync(valuesBgFile, `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#2A0E25</color>
</resources>
`, 'utf8');
}

const drawableBgFile = path.join(resDir, 'drawable', 'ic_launcher_background.xml');
if (fs.existsSync(drawableBgFile)) {
  fs.writeFileSync(drawableBgFile, `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportHeight="108"
    android:viewportWidth="108">
    <path
        android:fillColor="#2A0E25"
        android:pathData="M0,0h108v108h-108z" />
</vector>
`, 'utf8');
}

// 3. Remove old vector foreground that shows default Capacitor droid
const oldVectorForeground = path.join(resDir, 'drawable-v24', 'ic_launcher_foreground.xml');
if (fs.existsSync(oldVectorForeground)) {
  fs.unlinkSync(oldVectorForeground);
  console.log('Removed obsolete drawable-v24/ic_launcher_foreground.xml');
}

// 4. Update Android Splash Drawables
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

// 5. Update Android App Icons (both legacy and adaptive foreground/round)
const densities = ['mdpi', 'hdpi', 'xhdpi', 'xxhdpi', 'xxxhdpi'];
densities.forEach(density => {
  const mipmapDir = path.join(resDir, `mipmap-${density}`);
  if (fs.existsSync(mipmapDir)) {
    fs.writeFileSync(path.join(mipmapDir, 'ic_launcher.png'), logoBuffer);
    fs.writeFileSync(path.join(mipmapDir, 'ic_launcher_round.png'), logoBuffer);
    fs.writeFileSync(path.join(mipmapDir, 'ic_launcher_foreground.png'), logoBuffer);
  }
});

// 6. Ensure mipmap-anydpi-v26 references mipmap ic_launcher_foreground
const anydpiLauncher = path.join(resDir, 'mipmap-anydpi-v26', 'ic_launcher.xml');
if (fs.existsSync(anydpiLauncher)) {
  fs.writeFileSync(anydpiLauncher, `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`, 'utf8');
}

const anydpiRound = path.join(resDir, 'mipmap-anydpi-v26', 'ic_launcher_round.xml');
if (fs.existsSync(anydpiRound)) {
  fs.writeFileSync(anydpiRound, `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background"/>
    <foreground android:drawable="@mipmap/ic_launcher_foreground"/>
</adaptive-icon>
`, 'utf8');
}

console.log('✅ Android Launcher Icons & Adaptive Icons completely updated with Official MOD Logo!');
