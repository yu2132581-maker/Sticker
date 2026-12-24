# Building and releasing Sticker

[简体中文](PUBLISH.md) · **English**

Run the commands below from the repository root in PowerShell 7 on Windows. Both native builds read the five preview scenes from `docs/scenes`.

## Build

- **Windows** uses the compiler bundled with .NET Framework 4.x. Run `./windows/build.ps1` to produce `windows/build/Sticker.exe`. The executable is unsigned.
- **Android** requires JDK 17, Android SDK Platform 35, and Build Tools 35.0.0. Set `JAVA_HOME` and `ANDROID_HOME` and run `./android/build.ps1`. The script aligns the APK, verifies its signature, and writes `android/build/Sticker.apk`.
- **Web** uses static files. Run `python -m http.server 8000 --directory docs --bind 127.0.0.1` and visit `http://127.0.0.1:8000/?lang=en`. Use `?lang=zh` for Chinese. Bump the cache version in `docs/sw.js` whenever you update cached files.

## Android signing

The first build creates a signing key and password file under `android/private` by default. To update an existing installation, use the original key with `./android/build.ps1 -KeyStore 'FULL_PATH_TO_KEYSTORE'`. Keep the matching `.pass` file beside it. Back both up privately. Losing the signing key can prevent future updates. Increment `versionCode` and update `versionName` in the manifest for each release.

## Release

1. Update the Windows and Android versions and the web cache version.
2. Rebuild the native apps and standalone HTML file. Check the APK signature and file checksums.
3. Keep keys, passwords, personal settings, and build caches out of the repository. Tag the tested commit.
4. Attach the apps, standalone HTML, bundle, and `SHA256SUMS.txt` to the GitHub release. Mark builds awaiting device testing as prereleases.
5. Publish GitHub Pages from `/docs` on `main`. Verify both languages, preview images, and offline use.
