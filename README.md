# Sticker｜给屏幕贴上你的奇思妙想

**简体中文** · [English](README.en.md)

给电脑安一双眼睛，让小猫趴在任务栏上，或者在屏幕一角贴一张手写的「记得喝水」。把喜欢的图片做成 Sticker，拖到你想放的地方。

[Windows 下载](https://github.com/yu2132581-maker/Sticker/releases/download/v1.0.0-beta.3/Sticker.exe)　·　[Android 下载](https://github.com/yu2132581-maker/Sticker/releases/download/v1.0.0-beta.3/Sticker-Android-beta3.apk)　·　[在线使用](https://yu2132581-maker.github.io/Sticker/?lang=zh)　·　[全部下载](https://github.com/yu2132581-maker/Sticker/releases/tag/v1.0.0-beta.3)

## 今天谁来盯着你学习？

<p align="center">
  <a href="preview/yellow-eyes.jpg"><img src="preview/yellow-eyes.jpg" width="31%" alt="探出头的黄色小伙伴，睁着一双绿色大眼睛"></a>
  <a href="preview/gray-blue-eyes.jpg"><img src="preview/gray-blue-eyes.jpg" width="38%" alt="黑发下的一双灰蓝色眼睛"></a>
  <a href="preview/watchful-eyes.jpg"><img src="preview/watchful-eyes.jpg" width="28%" alt="粉发角色睁大蓝眼睛看着你"></a>
</p>

大学期末复习，给自己找个搭子吧。挑一双喜欢的眼睛，贴在屏幕角落盯着自己学习。刚想摸鱼，一抬头就和它对上了眼。

**试试看**　点开上面任意一张图并保存。在 Windows 版选择「图片」，把图拖进预览区，选「铺满裁剪」。把遮挡条调宽、调矮，再拖动「上下取景」滑块，让眼睛刚好露出来。

## 一张贴纸，还能怎么玩？

Sticker 的用途多种多样。除了贴上喜欢的东西，你也可以用图片、毛玻璃或纯色，遮住屏幕上任何不想看见的东西。

- **做题时**，把参考答案藏在贴纸后面，写完再揭开。
- **看比赛回放时**，用喜欢的球队标志盖住比分，把悬念留到最后。
- **练外语听力时**，把毛玻璃拖到字幕上。听完一句，再按 `Ctrl + Alt + B` 核对原文（Windows）。

## 毛玻璃效果

![Sticker 网页版实测：四种渐变方向与字幕遮挡前后](preview/gallery.png)

## 选择版本

| 设备 | 使用方式 | 功能 |
| --- | --- | --- |
| Windows | 退出旧版后双击 `Sticker.exe` | 置顶悬浮、均匀模糊、四向渐变、纯色和图片 |
| 安卓手机和平板 | 安装 `Sticker-Android-beta3.apk`，允许在其他应用上层显示 | 跨应用悬浮、整条模糊强度、预设色和纯黑 |
| iPhone、iPad 和电脑浏览器 | 在线使用，或在支持本地网页的浏览器打开 `Sticker-Web.html` | 播放本地视频，支持四向渐变、纯色和图片 |

## 调整毛玻璃

先选光带、日落、极光、夜景或字幕测试图。在 Windows 或网页版把模糊强度调到零可看清原文，向右拖动让画面逐渐模糊。12 种预设颜色可直接点选。Windows 和网页版还可自定义颜色。

图片在 Windows 上可以跨窗口悬浮，在网页版中只覆盖播放器画面。安卓悬浮条暂不支持自定义图片。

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

毛玻璃模式在内存中处理遮挡区域的屏幕像素，不保存或上传画面。程序会请求系统将遮挡窗排除在屏幕捕获之外，避免重复叠加。**截图、录屏和屏幕共享可能显示原字幕。请勿将它用于遮盖敏感信息。** 若系统不支持此功能，会回退到不透明底色。部分受保护视频可能显示黑色。设置保存在 `%LOCALAPPDATA%\SubtitleMaskCN\settings.xml`。

### 安卓

支持 Android 8.0 及以上。授权后返回应用，点「开启悬浮条」。拖动调整位置，双击返回设置，长按关闭。可以把悬浮条拖到应用内的示例图上对比效果。

实时模糊需要 Android 12 或更新版本，且设备已开启跨窗口模糊。不支持时使用不透明底色。部分应用会禁止悬浮显示。安卓应用无需录屏、联网或无障碍权限。

### 网页播放器

在 Safari 中打开线上页面，通过分享菜单添加到主屏幕。选择设备中的本地视频，用「放大画面」保留遮挡层。网页无法覆盖其他 App、系统全屏播放器或画中画。网页缓存完成后可以离线重开，重开页面时需重新选择媒体文件。

![平板界面](preview/tablet.png)

## 测试状态

Beta 3 已在 Windows 上测试圆角、渐变、显隐、图片切换和设置保存。安卓 APK 已通过签名校验，网页已通过 Chromium 手机和平板尺寸测试。安卓和 iOS 仍需真机验证。Windows 文件未做代码签名。

**你会往屏幕上贴什么？** 欢迎在 [Issues](https://github.com/yu2132581-maker/Sticker/issues) 分享你的玩法。

[构建与发布说明](PUBLISH.md)
