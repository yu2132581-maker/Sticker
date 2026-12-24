# Building and releasing Sticker

[简体中文](PUBLISH.md) · **English**

Run the commands below from the repository root in PowerShell 7 on Windows. Both native builds read the five preview scenes from `docs/scenes`.

## Build

### Windows

For the portable app alone, run `./windows/build.ps1`. It uses the compiler bundled with .NET Framework 4.x and writes `windows/build/Sticker.exe`.

For both the app and installer, use Inno Setup 6 (tested with 6.7.3) and run `./windows/build-installer.ps1`. For a custom compiler location, add `-IsccPath 'C:\Tools\Inno Setup 6\ISCC.exe'`. The script rebuilds the app and creates `Sticker-Setup.exe` in the same output directory. Both files are unsigned.

The first installer build downloads and verifies the [Simplified Chinese translation](https://github.com/jrsoftware/issrc/blob/6ef32198ef1f7b7b375cd4b6b90896c2a58eb4c2/Files/Languages/ChineseSimplified.isl) from Inno Setup. For offline builds, save the original file as `windows/build/ChineseSimplified.isl` in advance.

The installer reads its version from the app built from `Sticker.cs`. Keep the same `AppId` in `Sticker.iss` for upgrades. Test desktop and Start menu shortcuts, reinstalling, keeping settings after uninstall, and pressing Esc in another app while the sticker is visible.

### Android and web

- **Android** requires JDK 17, Android SDK Platform 35, and Build Tools 35.0.0. Set `JAVA_HOME` and `ANDROID_HOME` and run `./android/build.ps1`. The script aligns the APK, verifies its signature, and writes `android/build/Sticker.apk`.
- **Web** uses static files. Run `python -m http.server 8000 --directory docs --bind 127.0.0.1` and visit `http://127.0.0.1:8000/?lang=en`. Use `?lang=zh` for Chinese. Bump the cache version in `docs/sw.js` whenever you update cached files.

## Android signing

The first build creates a signing key and password file under `android/private` by default. To update an existing installation, use the original key with `./android/build.ps1 -KeyStore 'FULL_PATH_TO_KEYSTORE'`. Keep the matching `.pass` file beside it. Back both up privately. Losing the signing key can prevent future updates. Increment `versionCode` and update `versionName` in the manifest for each release.

## Release

1. Bump the app or web cache versions for the platforms in this release.
2. Rebuild the affected platforms. Check signing status and file checksums.
3. Keep keys, passwords, personal settings, and build caches out of the repository. Tag the tested commit.
4. Attach the new builds and `SHA256SUMS.txt` to the GitHub release. For Windows, upload both `Sticker-Setup.exe` and `Sticker.exe` and update the download links in both READMEs. Mark builds awaiting device testing as prereleases.
5. Publish GitHub Pages from `/docs` on `main`. Verify both languages, preview images, and offline use.
