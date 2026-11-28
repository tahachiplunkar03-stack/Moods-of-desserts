# 🍰 Moods of Desserts - Play Store Deployment & Database Guide

Ye project **Moods of Desserts (Dapoli)** cafe ka luxury Android app hai. Isme sabhi animations (3D Chocolate Donut, 3D Interactive Cake Builder, 3D Scroll-built Sundae, Gold Dust, Photo ripple shaders, Fly-to-cart particle burst), Google Login, and Database order/profile saving fully integrated hain.

---

## 📁 Project Structure

```
d:\mod\
├── android\                    # Android Studio Native Project (Ready to build APK/AAB)
│   ├── app\
│   │   ├── src\main\
│   │   │   ├── assets\public\  # Packaged local web app
│   │   │   ├── AndroidManifest.xml # Network, WhatsApp & UPI package queries
│   │   │   └── res\            # Icons, styles, colors
│   │   └── build.gradle        # Target SDK 36 (Android 15)
├── dist\                       # Production web files
│   ├── index.html              # Main App with Google Login & 3D animations
│   ├── privacy.html            # Google Play Store required Privacy Policy
│   └── delete-account.html     # Google Play Store required Account Deletion page
├── moods-app-full.html          # Original source file (backed up)
├── index.html                  # Root upgraded file
├── capacitor.config.json       # Capacitor configuration
├── supabase_schema.sql         # SQL script to setup database tables
├── build-html.js               # Build script for HTML sync
└── generate-keystore.bat       # Script to generate signing key for Play Store
```

---

## 1. 🗄️ Database Setup (Supabase)

App me orders aur profiles save karne ke liye **Supabase** use ho raha hai (`https://dgkbqxufxwskgwjsfwzm.supabase.co`).

### Tables Setup karne ke Steps:
1. [Supabase Dashboard](https://supabase.com/dashboard) me login karein.
2. Apna project select karein -> **SQL Editor** par click karein.
3. Project folder me mojud `supabase_schema.sql` file ka code copy karein aur paste karke **Run** dabayein.
4. Isse 2 tables create ho jayengi:
   - `profiles`: Customer ka Name, Phone, Delivery/Pickup mode, Address, Pincode save karta hai.
   - `orders`: Order number (`MODxxxx`), Items, Total, Payment method (UPI/WhatsApp), Status, and Timestamp save karta hai.
   - `delete_my_account`: Account deletion function for Play Store compliance.

---

## 2. 🔑 Google Sign-In Enable Karna

App me **"Continue with Google"** button already add ho chuka hai. Isko live activate karne ke liye:

1. **Google Cloud Console** (https://console.cloud.google.com) par jayein:
   - Ek project banayein: `Moods of Desserts`
   - **APIs & Services** > **OAuth consent screen** me jayein -> User Type: **External** select karein.
   - App Name: `Moods of Desserts`, Support email enter karein.
   - **Credentials** > **Create Credentials** > **OAuth client ID** select karein.
   - Application type: **Web application**.
   - Authorized redirect URIs me ye daalein:
     `https://dgkbqxufxwskgwjsfwzm.supabase.co/auth/v1/callback`
   - Copy karein: **Client ID** aur **Client Secret**.

2. **Supabase Dashboard me Google Enable karein**:
   - Supabase me **Authentication** > **Providers** > **Google** par click karein.
   - Toggle **Enable Google provider** ko ON karein.
   - Google Cloud se mila hua **Client ID** aur **Client Secret** paste karein aur **Save** karein.

Ab jab bhi koi user app me **Continue with Google** click karega, uska account Google se verify hoke profile Supabase database aur local cache dono me save ho jayega!

---

## 3. 🚀 Play Store par Deploy (Build AAB / APK)

Google Play Store par upload karne ke liye **Android App Bundle (.aab)** chahiye hota hai.

### Steps:
1. **Android Studio** open karein (agar install nahi hai toh [Android Studio Download](https://developer.android.com/studio) se install karein).
2. Android Studio me **Open an Existing Project** select karein aur `D:\mod\android` folder ko select karein.
3. Gradle sync complete hone dein (1-2 minutes).
4. Top menu me jayein:
   - **Build** > **Generate Signed Bundle / APK...**
   - **Android App Bundle** select karke **Next** dabayein.
   - **Key store path**: `Create new...` par click karke keystore banayein (ya `generate-keystore.bat` use karein).
   - Key alias aur password set karein.
   - Build variant: **release** select karein.
   - **Create** par click karein!
5. Kuch der me aapka `.aab` file `android/app/release/app-release.aab` me ready ho jayega.

---

## 4. 📲 Google Play Console me Upload Karna

1. [Google Play Console](https://play.google.com/console) par jayein (One-time $25 developer account).
2. **Create App** par click karein:
   - App name: `Moods of Desserts`
   - Default language: `English (India)`
   - App or Game: `App`
   - Free or Paid: `Free`
3. **App Content & Policies**:
   - **Privacy Policy**: `privacy.html` ka URL daalein (isko kisi bhi free host jaise GitHub Pages, Vercel, ya Netlify par host kar sakte hain).
   - **Account Deletion**: `delete-account.html` ka URL enter karein.
   - **Target Audience**: 13+ (Food & Drink).
4. **Production / Internal Testing**:
   - **Create New Release** par click karein.
   - Apna `app-release.aab` drag and drop karke upload karein.
   - Release name daalein (e.g. `1.0.0`).
   - Review and rollout to production!

---

## 🌟 Included Highlights & Animations Preserved
- 🍩 **3D Chocolate Donut** (Three.js real-time rotation, lighting & sprinkles)
- 🎂 **3D Couture Cake Builder** (Tier changes by weight 0.5kg/1kg/2kg, real-time flavor textures & occasion toppers)
- 🍨 **3D Scroll Sundae** (Interactive scroll-dropping crystal glass, brownie, scoops, chocolate drizzle & gold foil)
- ✨ **Shaders & Gold Dust Particles** (WebGL mouse-hover warp, ripple tap on images & golden particle drifting)
- 🛒 **Cart & Particle Burst** (Fly-to-cart golden orb animation)
- 💳 **UPI QR & Deep Link** (Direct opening in Google Pay, PhonePe, Paytm, BHIM)
- 💬 **WhatsApp Order Sync** (Detailed formatted order message)
- 📦 **Live Orders Tracking Modal** (Track active order status + past order history)
