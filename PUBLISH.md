# Sticker 构建与发布

**简体中文** · [English](PUBLISH.en.md)

请保留仓库目录结构。Windows 和 Android 构建都会读取 `docs/scenes` 下的五张预览图。

## 构建

在 Windows 中使用 PowerShell 7，工作目录为仓库根目录。

### Windows

只构建免安装版时，运行 `./windows/build.ps1`，使用 .NET Framework 4.x 自带的编译器生成 `windows/build/Sticker.exe`。

同时构建安装包时，准备好 Inno Setup 6（已验证 6.7.3），运行 `./windows/build-installer.ps1`。若编译器在其他位置，可加上 `-IsccPath 'C:\Tools\Inno Setup 6\ISCC.exe'`。脚本会重新编译程序，并在同一输出目录生成 `Sticker-Setup.exe`。两份文件均未签名。

首次构建安装包时，脚本会下载并校验 Inno Setup 的[简体中文翻译](https://github.com/jrsoftware/issrc/blob/6ef32198ef1f7b7b375cd4b6b90896c2a58eb4c2/Files/Languages/ChineseSimplified.isl)。离线构建可提前将原文件放在 `windows/build/ChineseSimplified.isl`。

安装包沿用 `Sticker.cs` 中的版本号。升级时保留 `Sticker.iss` 的 `AppId`。发布前检查桌面和开始菜单快捷方式、重复安装、卸载后保留设置，以及在其他应用按 Esc 时贴纸仍然可见。

### Android 和网页

- Android 版需要 JDK 17、Android SDK Platform 35 和 Build Tools 35.0.0。将 JAVA_HOME 和 ANDROID_HOME 指向对应目录，执行 `./android/build.ps1`。结果在 `android/build/Sticker.apk`。脚本会做对齐和签名校验。
- 默认首次构建会在 `android/private` 生成签名密钥和本地密码文件。已有 APK 要沿用原来的签名，使用 `./android/build.ps1 -KeyStore '密钥文件的完整路径'` 并保持同目录下的同名 .pass 文件。把这两个文件安全备份到私有位置。丢失密钥会影响后续覆盖安装。打新版本要递增 Manifest 的 versionCode，更新 versionName。
- 网页是静态文件，可用 `python -m http.server 8000 --directory docs --bind 127.0.0.1` 做本机预览。更新静态资源时同步递增 docs/sw.js 的缓存版本。

## 发布新版本

1. 更新本次发布涉及的平台版本号或网页缓存版本。
2. 重新构建已修改的平台，检查签名状态和附件校验值。
3. 检查仓库中没有签名密钥、密码、个人设置和构建缓存。为通过测试的提交创建新标签。
4. 将本次构建的文件和 `SHA256SUMS.txt` 附加到 GitHub Release。Windows 版同时上传 `Sticker-Setup.exe` 和 `Sticker.exe`，更新中英文 README 中的下载链接。未经真机验证的版本请标记为预发布。
5. 通过 GitHub Pages 从 main 分支的 /docs 提供在线播放器。检查主页、预览图和离线缓存。
