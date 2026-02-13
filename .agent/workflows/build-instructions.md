# Smart Parking Build Instructions 🚀

This guide provides all the necessary commands to create a native Android build for your application. **Note: A native build is required to test the Home Screen Widget and see the new App Icon on your phone.**

## Prerequisites
1. **Install EAS CLI**:
   ```powershell
   npm install -g eas-cli
   ```
2. **Login to Expo**:
   ```powershell
   eas login
   ```
3. **Ensure Project is Configured**:
   ```powershell
   eas build:configure
   ```

## 🛠️ Step 1: Generate Native Code (Prebuild)
Since we have custom native modules (the Widget), you MUST generate the native `android` folder first.
```powershell
# This will sync your app.json and native Kotlin/XML files
npx expo prebuild
```

## 📱 Step 2: Create a Development Build
To test the widget and see the new icon on your device launcher, create a development client:
```powershell
eas build -p android --profile development
```
*Wait for the build to complete. EAS will provide a download link or a QR code to install the APK on your device.*

## 🚀 Step 3: Create a Production Release (APK)
Once you are ready for a final release:
```powershell
eas build -p android --profile production
```

## 💻 Running Locally (On Emulator/Device)
If you want to build and run directly from your computer:
```powershell
npx expo run:android
```

---

> [!IMPORTANT]
> **Why is the icon not changing in Expo Go?**
> Expo Go caches icons for "Recently" opened apps. To see the new icon immediately, you must create a **Development Build** (Step 2 above). This will install a standalone version of your app on your phone with the correct icon and full widget support!
