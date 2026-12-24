# Sticker

看外语视频练听力时，把毛玻璃条拖到字幕上。想核对原文时，隐藏遮挡条即可。视频和图片都在本地处理。

[Windows 下载](https://github.com/yu2132581-maker/Sticker/releases/download/v1.0.0-beta.3/Sticker.exe)　·　[Android 下载](https://github.com/yu2132581-maker/Sticker/releases/download/v1.0.0-beta.3/Sticker-Android-beta3.apk)　·　[在线使用](https://yu2132581-maker.github.io/Sticker/)　·　[全部下载](https://github.com/yu2132581-maker/Sticker/releases/tag/v1.0.0-beta.3)

![Sticker 网页版实测：四种渐变方向与字幕遮挡前后](preview/gallery.png)

## 选择版本

| 设备 | 使用方式 | 功能 |
| --- | --- | --- |
| Windows | 退出旧版后双击 \`Sticker.exe\` | 置顶悬浮、均匀模糊、四向渐变、纯色和图片 |
| 安卓手机和平板 | 安装 \`Sticker-Android-beta3.apk\`，允许在其他应用上层显示 | 跨应用悬浮、整条模糊强度、预设色和纯黑 |
| iPhone、iPad 和电脑浏览器 | 在线使用，或在支持本地网页的浏览器打开 \`Sticker-Web.html\` | 播放本地视频，支持四向渐变、纯色和图片 |

## 调整毛玻璃

先选光带、日落、极光、夜景或字幕测试图。把模糊强度调到零可看清原文，向右拖动让画面逐渐模糊。12 种预设颜色可直接点选。Windows 和网页版还可自定义颜色。

想让遮挡条一端清晰、一端模糊，可在 Windows 或网页版的「渐变方向」里选择左右或上下方向。需要完全盖住字幕时，建议使用不透明纯色。

### Windows

![Windows 的五个预览场景及透明、渐变和均匀模糊的对比](preview/glass.png)

左键拖动，右键调整样式。关闭设置窗口后遮挡条继续运行。双击托盘图标可重新打开设置。

| 快捷键 | 操作 |
| --- | --- |
| Ctrl + Alt + B | 显示或隐藏 |
| Ctrl + Alt + 方向键 | 增减宽高 |
| Ctrl + Alt + S | 打开设置 |
| Esc | 退出程序 |

毛玻璃模式在内存中处理遮挡区域的屏幕像素，不保存或上传画面。程序会请求系统将遮挡窗排除在屏幕捕获之外，避免重复叠加。**截图、录屏和屏幕共享可能显示原字幕。请勿将它用于遮盖敏感信息。** 若系统不支持此功能，会回退到不透明底色。部分受保护视频可能显示黑色。设置保存在 \`%LOCALAPPDATA%\SubtitleMaskCN\settings.xml\`。

### 安卓

支持 Android 8.0 及以上。授权后返回应用，点「开启悬浮条」。拖动调整位置，双击返回设置，长按关闭。可以把悬浮条拖到应用内的示例图上对比效果。

实时模糊需要 Android 12 或更新版本，且设备已开启跨窗口模糊。不支持时使用不透明底色。部分应用会禁止悬浮显示。安卓应用无需录屏、联网或无障碍权限。

### 网页播放器

在 Safari 中打开线上页面，通过分享菜单添加到主屏幕。选择设备中的本地视频，用「放大画面」保留遮挡层。网页无法覆盖其他 App、系统全屏播放器或画中画。网页缓存完成后可以离线重开，重开页面时需重新选择媒体文件。

![平板界面](preview/tablet.png)

## 测试状态

Beta 3 已在 Windows 上测试圆角、渐变、显隐、图片切换和设置保存。安卓 APK 已通过签名校验，网页已通过 Chromium 手机和平板尺寸测试。安卓和 iOS 仍需真机验证。Windows 文件未做代码签名。

[构建与发布说明](PUBLISH.md)
