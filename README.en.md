# Sticker

**What would you stick on your screen?**

[简体中文](README.md) · **English**

<p align="center">
  <a href="https://yu2132581-maker.github.io/Sticker/reveal.html?lang=en">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="preview/aurora-reveal-still.jpg">
      <img src="preview/aurora-reveal.webp" width="100%" alt="Frosted glass clears from left to right, revealing a cat watching the northern lights. Open the interactive slider.">
    </picture>
  </a>
  <br>
  <a href="https://yu2132581-maker.github.io/Sticker/reveal.html?lang=en"><strong>Open the demo and drag to reveal the northern lights →</strong></a>
</p>

Give your computer a pair of eyes. Perch a cat on the taskbar. Stick a handwritten “drink some water” reminder in the corner.

[iPhone / iPad](https://yu2132581-maker.github.io/Sticker/?lang=en&platform=apple&v=8) · [Android](https://github.com/yu2132581-maker/Sticker/releases/download/android-v1.0.0-beta.5/Sticker.apk) · [Windows](https://github.com/yu2132581-maker/Sticker/releases/download/v1.0.0-beta.3/Sticker.exe)

[Make a sticker in your browser](https://yu2132581-maker.github.io/Sticker/?lang=en)

**[Help wanted · How can we make stickers float over other apps on iOS?](#ios-help)**

## Who’s keeping an eye on you?

Studying for finals? Put a pair of eyes in the corner of your screen. Every time you look up from your notes, someone’s looking right back.

<p><a href="preview/yellow-eyes.jpg"><img src="preview/yellow-eyes.jpg" alt="A yellow character peeking up with wide green eyes" width="100%"></a></p>

<p><a href="preview/gray-blue-eyes.jpg"><img src="preview/gray-blue-eyes.jpg" alt="Gray-blue eyes beneath dark hair" width="100%"></a></p>

<p><a href="preview/watchful-eyes.jpg"><img src="preview/watchful-eyes.jpg" alt="A pink-haired character with wide blue eyes" width="100%"></a></p>

### Make your own sticker

1. Tap a picture above to save it or choose one of your own.
2. On Windows, select **Image** (图片) and drag the file into the preview.
3. Choose **Crop to fill** (铺满裁剪). Make the sticker wide and short, then move the vertical crop slider (上下取景) until just the eyes peek through.

### More ways to play

- **Quiz yourself.** Hide the answer key behind a sticker until you’ve solved the problem.
- **Keep the suspense.** Cover the score with your team’s logo while watching a replay.
- **Practice listening.** Blur the subtitles, then reveal them to check what you heard.

## Frosted glass

Choose **Glass** on the web or 毛玻璃 on Windows. Set the blur to zero, then slide it up to see the same line of subtitles fade away.

**Fully clear**

<p><a href="preview/frost/clear.jpg"><img src="preview/frost/clear.jpg" alt="The full line of subtitles is visible." width="100%"></a></p>

**Gradual blur from left to right**

<p><a href="preview/frost/gradient.jpg"><img src="preview/frost/gradient.jpg" alt="The first few characters are clear and the rest fade into the background." width="100%"></a></p>

**Uniform blur**

<p><a href="preview/frost/uniform.jpg"><img src="preview/frost/uniform.jpg" alt="The blur covers the entire line of subtitles." width="100%"></a></p>

### Pick a tint and direction

Choose one of 12 presets or mix your own color. Use **Blur direction** to decide which edge stays clear.

**Sunset** · Peach, blurring to the right

<p><a href="preview/frost/sunset.jpg"><img src="preview/frost/sunset.jpg" alt="A peach sticker over mountains at sunset, clear on the left and blurred on the right." width="100%"></a></p>

**City lights** · Mint, blurring to the left

<p><a href="preview/frost/city.jpg"><img src="preview/frost/city.jpg" alt="A mint sticker over the skyline, clear on the right and blurred on the left." width="100%"></a></p>

**Aurora** · Indigo, blurring downward

<p><a href="preview/frost/aurora.jpg"><img src="preview/frost/aurora.jpg" alt="An indigo sticker over the northern lights, clear at the top and blurred at the bottom." width="100%"></a></p>

**Blue beam** · Pink, blurring upward

<p><a href="preview/frost/beam.jpg"><img src="preview/frost/beam.jpg" alt="A pink sticker across a blue beam, clear at the bottom and blurred at the top." width="100%"></a></p>

[Try these scenes in the web player](https://yu2132581-maker.github.io/Sticker/?lang=en)

## Use Sticker on your device

The web app supports English and Chinese. The native apps and downloadable Beta 3 HTML file use Chinese controls.

### iPhone and iPad

[Open Sticker in Safari](https://yu2132581-maker.github.io/Sticker/?lang=en&platform=apple&v=8)

**One editor for every sticker.** Choose a picture, a solid color or glass. Drag to move, set the size, corners and opacity, or open **Precise position**. Use **Expand** to work on this page. **Generate** applies your design to permitted Safari sites after setup.

<a id="ios-help"></a>

### Why is Picture in Picture the only option we have for other iPhone apps?

When you switch from Sticker to a native iPhone app such as Douyin or Bilibili, the Safari extension stays in the browser. We haven't found a public iOS API that lets an ordinary app keep a custom, freely positioned window above another app. **Try floating over apps** is our experimental fallback. It renders your picture, color or gradient locally as a silent video for system Picture in Picture.

This makes covering subtitles reliably difficult.

- **Placement and size.** iOS snaps the window toward corners and limits its dimensions. A long, narrow subtitle in the middle of the screen may remain visible.
- **Playback controls.** Tapping the window can reveal play and pause buttons. Sticker cannot turn those system controls off.
- **Playback conflicts.** Starting or expanding another video can interrupt Picture in Picture, making the sticker disappear.
- **Appearance.** We can change the picture inside the window. We cannot make the window transparent or blur the other app behind it.

> **Help wanted from iOS developers and testers · Floating stickers across apps**
>
> Is there a public iOS API that lets users position and resize a floating sticker over another app while a video keeps playing? Even a partial solution for sizing, controls or playback interruptions would help. Please [share an idea or device test in Issues](https://github.com/yu2132581-maker/Sticker/issues/new?title=%5BiOS%5D%20Floating%20stickers%20across%20apps) or send a pull request. For tests, include your device, OS version, player, orientation and what happened when you entered full screen.

### Slide Over on iPad

Tap **Generate** to show your picture or color in the window. Double-tap to edit. On iPadOS 26.2 or later, enable Windowed Apps under Multitasking & Gestures, then hold the window controls and choose Enter Slide Over. The system limits window size and placement. This opaque window cannot blur the app beneath it.

<details>
<summary>Floating stickers on Safari websites</summary>

1. Install [Userscripts](https://apps.apple.com/app/userscripts/id1463298887), open it once, and enable it for Sticker and the sites you use in Safari.
2. In Safari, [open the Sticker script](https://yu2132581-maker.github.io/Sticker/Sticker.user.js). Install or update it from the Userscripts menu. Reload the editor.
3. Choose a style. Tap **Generate** on iPhone or **Apply to websites** on iPad. Switch to a permitted site and refresh it if necessary.
4. Drag to move or pinch to resize. Hold the sticker to expand an inline video or stop. Tapping the sticker does not open a menu. Embedded players and native full-screen video may be incompatible.

For pictures, confirm before saving a cropped copy in local extension storage. Stopping clears the shared setting. Only allow sites where you want the sticker displayed. The script looks for video elements when you request an expanded view.

</details>

<details>
<summary>Tablet preview and offline use</summary>

<p><a href="preview/tablet-en.png"><img src="preview/tablet-en.png" alt="English web player on a tablet" width="100%"></a></p>

Videos and pictures stay on your device. Once the page is cached, you can reopen it offline and select your media again. You can also use the web app in desktop and Android browsers.

**The same frame before and after blur**

<p><a href="preview/frost/original.jpg"><img src="preview/frost/original.jpg" alt="Web player with blur set to zero." width="100%"></a></p>

<p><a href="preview/frost/blurred.jpg"><img src="preview/frost/blurred.jpg" alt="Web player with blur set to 21 pixels." width="100%"></a></p>

</details>

### Android phones and tablets

[Download the APK](https://github.com/yu2132581-maker/Sticker/releases/download/android-v1.0.0-beta.5/Sticker.apk) · Android 8 or later

1. Install the APK and tap 生成 (Generate).
2. Grant permission to display over other apps. The sticker appears when you return.
3. Switch apps. Drag to move, double-tap for settings, or press and hold to close.

Add Sticker to Quick Settings to toggle it without leaving your video app. Portrait and landscape positions are saved separately. Full-screen players that allow overlays are supported. Some apps, protected videos, and system screens can hide overlays.

Use a local picture, a custom color or uniform glass. Pinch to resize or adjust dimensions, opacity, corners and coordinates. Taps do not reveal playback controls.

In Chrome for Android, Generate can send style settings to the installed Beta 5 app for confirmation. Choose your image again in Sticker. Directional blur is available on the web.

<details>
<summary>Why do I see a solid color?</summary>

Live blur requires Android 12 or later with cross-window blur enabled. Otherwise Sticker uses an opaque fill.

Some apps block overlays. Sticker does not require screen recording, internet, or accessibility permissions.

</details>

### Windows

[Download Sticker.exe](https://github.com/yu2132581-maker/Sticker/releases/download/v1.0.0-beta.3/Sticker.exe)

Quit any older version and run the file. The sticker floats above other windows. Drag to move it or right-click to change its style. Double-click the tray icon to reopen settings.

<details>
<summary>Keyboard shortcuts and Windows previews</summary>

- `Ctrl + Alt + B` shows or hides the sticker.
- `Ctrl + Alt + S` opens settings.
- `Ctrl + Alt + Arrow keys` adjusts the width and height.
- `Esc` quits Sticker.

<p><a href="preview/frost/windows-beam.png"><img src="preview/frost/windows-beam.png" alt="Blue beam" width="100%"></a></p>

<p><a href="preview/frost/windows-sunset.png"><img src="preview/frost/windows-sunset.png" alt="Sunset" width="100%"></a></p>

<p><a href="preview/frost/windows-aurora.png"><img src="preview/frost/windows-aurora.png" alt="Aurora" width="100%"></a></p>

<p><a href="preview/frost/windows-city.png"><img src="preview/frost/windows-city.png" alt="City lights" width="100%"></a></p>

Settings are stored in `%LOCALAPPDATA%\SubtitleMaskCN\settings.xml`.

</details>

> **Screenshots, recordings, and screen shares may reveal the original content.** Never rely on Sticker to hide sensitive information. For complete coverage on your own screen, choose an opaque solid color.

<details>
<summary>How Windows handles frosted glass</summary>

Sticker processes the pixels beneath the sticker in memory without saving or uploading them. To avoid capturing itself repeatedly, it asks Windows to exclude the sticker from screen capture.

If Windows cannot do this, Sticker uses an opaque fill. Protected video may appear black.

</details>

## Versions and testing

Windows testing covered rounded corners, gradients, visibility, image switching, and saved settings. The executable is unsigned.

The Android Beta 5 APK passed signature verification with the same signing certificate as Beta 4. Browser tests covered phone and tablet layouts. Cross-site tests used simulated extension storage in Chromium and WebKit. Testing on physical Android and iOS devices is pending.

[All releases](https://github.com/yu2132581-maker/Sticker/releases) · [Build guide](PUBLISH.en.md) · [Share an idea](https://github.com/yu2132581-maker/Sticker/issues)
