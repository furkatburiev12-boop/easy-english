# Easy English app-update channel (22.5+)

The native app checks the signed manifest at releases/download/app-updates/app.json and app.sig, then checks the lessons channel if there is no newer APK. The manifest is signed with the same private key already used to sign Easy English's lesson manifest. The client limits URLs to this repository's versioned APK releases, checks version, package name, SHA-256, file size, and APK signing certificate. Installation is always initiated and confirmed by the user.

For each subsequent APK release:
1. Preserve the package ID, original APK signing key, updater Java methods, provider, manifest permission, and AndroidX dependency.
2. Increment the Android versionCode and versionName; use the corresponding app-<versionName> release and Easy-English-<versionName>.apk asset.
3. Verify the APK's signing certificate and version, then run app-update-manifest.py with APK path, versionCode, versionName and manifest output directory.
4. Sign app.json with the original private key using openssl dgst -sha256 -sign (as in the 22.5 workflow), verify the signature, and publish the APK before replacing app-updates/app.sig and app-updates/app.json. Download both again and compare with the verified originals. Never publish an older version after a newer one.
5. Publish compatible signed lessons separately. Content-only releases do not need to modify app-updates.

The installed English speech model is stored in app-private storage separate from the APK. Keep the model identifier and digest unchanged unless a new model is intentionally needed. Test the in-app install flow with a newer signed APK on a physical Android phone; CI compilation and manifest verification alone cannot confirm device-specific installer behavior.
