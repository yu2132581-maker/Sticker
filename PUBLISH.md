# Sticker 构建与发布

**简体中文** · [English](PUBLISH.en.md)

请保留仓库目录结构。Windows 和 Android 构建都会读取 `docs/scenes` 下的五张预览图。

## 构建

在 Windows 中使用 PowerShell 7，工作目录为仓库根目录。

- Windows 版使用 .NET Framework 4.x 自带编译器。执行 `./windows/build.ps1`，输出在 `windows/build/Sticker.exe`。当前 EXE 未做商业代码签名。
- Android 版需要 JDK 17、Android SDK Platform 35 和 Build Tools 35.0.0。将 JAVA_HOME 和 ANDROID_HOME 指向对应目录，执行 `./android/build.ps1`。结果在 `android/build/Sticker.apk`。脚本会做对齐和签名校验。
- 默认首次构建会在 `android/private` 生成签名密钥和本地密码文件。已有 APK 要沿用原来的签名，使用 `./android/build.ps1 -KeyStore '密钥文件的完整路径'` 并保持同目录下的同名 .pass 文件。把这两个文件安全备份到私有位置。丢失密钥会影响后续覆盖安装。打新版本要递增 Manifest 的 versionCode，更新 versionName。
- 网页是静态文件，可用 `python -m http.server 8000 --directory docs --bind 127.0.0.1` 做本机预览。更新静态资源时同步递增 docs/sw.js 的缓存版本。

## 发布新版本

1. 同步更新 Windows 版本号、Android 版本号和网页缓存版本。
2. 重新构建 Windows、Android 和网页单文件版，检查签名和附件校验值。
3. 检查仓库中没有签名密钥、密码、个人设置和构建缓存。为通过测试的提交创建新标签。
4. 将安装包、网页单文件、合集和 SHA256SUMS.txt 附加到 GitHub Release。未经真机验证的版本请标记为预发布。
5. 通过 GitHub Pages 从 main 分支的 /docs 提供在线播放器。检查主页、预览图和离线缓存。
