# Sticker — What Would You Stick on Your Screen?

[简体中文](README.md) · **English**

Give your computer a pair of eyes. Perch a cat on your taskbar. Stick a handwritten “drink some water” reminder in the corner. Turn a favorite picture into a Sticker and drag it wherever it belongs.

[Download for Windows](https://github.com/yu2132581-maker/Sticker/releases/download/v1.0.0-beta.3/Sticker.exe) · [Download for Android](https://github.com/yu2132581-maker/Sticker/releases/download/v1.0.0-beta.3/Sticker-Android-beta3.apk) · [Open the web player](https://yu2132581-maker.github.io/Sticker/?lang=en) · [All downloads](https://github.com/yu2132581-maker/Sticker/releases/tag/v1.0.0-beta.3)

## Who’s keeping an eye on you today?

<p align="center">
  <a href="preview/yellow-eyes.jpg"><img src="preview/yellow-eyes.jpg" width="31%" alt="A yellow character peeking up with wide green eyes"></a>
  <a href="preview/gray-blue-eyes.jpg"><img src="preview/gray-blue-eyes.jpg" width="38%" alt="A close-up of gray-blue eyes beneath dark hair"></a>
  <a href="preview/watchful-eyes.jpg"><img src="preview/watchful-eyes.jpg" width="28%" alt="A pink-haired character looking at you with wide blue eyes"></a>
</p>

Studying for finals? Turn a favorite picture into a pair of eyes and park them in the corner of your screen. Every time you look up from your notes, someone’s looking right back.

**Try it on Windows.** Open one of the pictures above and save it. Choose Image (图片), drag the file into the preview, and select Crop to fill (铺满裁剪). Make the overlay wide and short, then move the vertical crop slider (上下取景) until just the eyes peek through.

## What else can you do with a sticker?

Use a picture, frosted glass, or a solid color to cover anything you’d rather keep out of sight.

- **Quiz yourself.** Hide the answer key behind a sticker until you’ve worked through the problem.
- **Keep the suspense.** Cover the score with your team’s logo while watching a replay.
- **Practice listening.** Blur the subtitles, listen to a line, then press `Ctrl + Alt + B` on Windows to check what you heard.

## Frosted glass

![Four blur directions and the same subtitles before and after blurring](preview/gallery-en.png)

## Choose a version

| Platform | Get started | Available styles |
| --- | --- | --- |
| Windows | Quit any older version and run `Sticker.exe`. | Always-on-top images, solid colors, uniform blur, and four blur directions |
| Android phones and tablets | Install `Sticker-Android-beta3.apk` and allow Sticker to display over other apps. | Adjustable uniform blur, preset tints, and solid black |
| iPhone, iPad, and desktop browsers | Open the web player and choose a local video. Browsers that support local HTML can also open `Sticker-Web.html`. | Images, solid colors, uniform blur, and four blur directions inside the player |

The online player has an English switch. The Windows and Android apps and the downloadable Beta 3 HTML file use Chinese controls. Android overlays do not support custom images yet.

## Adjust the blur

Try the beam, sunset, aurora, city, and subtitle scenes. In the Windows app or web player, set blur to zero for a clear view, then increase it until the text fades out. Pick one of 12 colors or choose a custom tint.

Use the direction menu to fade from clear to blurred across the overlay. To hide text completely, choose an opaque solid color.

### Windows

![Windows preview scenes and a comparison of clear, gradient, and uniform blur](preview/glass-en.png)

Drag the overlay with the left mouse button. Right-click it to change its appearance. Closing the settings window leaves the overlay running. Double-click the system tray icon to reopen settings.

| Shortcut | Action |
| --- | --- |
| Ctrl + Alt + B | Show or hide the overlay |
| Ctrl + Alt + Arrow keys | Adjust width and height |
| Ctrl + Alt + S | Open settings |
| Esc | Quit Sticker |

**Screenshots, recordings, and screen shares may reveal the original content. Never rely on Sticker to hide sensitive information.** Frosted glass processes the covered pixels in memory without saving or uploading them. To avoid capturing itself, Sticker asks Windows to exclude the overlay from screen capture. If Windows cannot do this, Sticker uses an opaque fill. Protected video may appear black.

Settings are stored in `%LOCALAPPDATA%\SubtitleMaskCN\settings.xml`.

### Android

On Android 8 or later, grant overlay permission, return to Sticker, and tap 开启悬浮条 (Start overlay). Drag to move it, double-tap to return to settings, or press and hold to close it. Try dragging it over the sample pictures in the app.

Live blur requires Android 12 or later with cross-window blur enabled. Otherwise Sticker uses an opaque fill. Some apps block overlays. Sticker does not require screen recording, internet, or accessibility permissions.

### Web player

On iPhone or iPad, open the [English player](https://yu2132581-maker.github.io/Sticker/?lang=en) in Safari and choose **Share → Add to Home Screen**. Select a local video and tap **Expand** to keep the overlay visible. It only covers video inside this page. It cannot appear over other apps, the system full-screen player, or picture-in-picture.

Videos and images stay on your device. Once the page is cached, you can reopen it offline and select your media again.

![English web player on a tablet](preview/tablet-en.png)

## Testing

Beta 3 was tested on Windows for rounded corners, gradients, visibility controls, image switching, and saved settings. The Windows executable is unsigned. The Android APK passed signature verification. The web player was tested in Chromium at phone and tablet sizes. Testing on physical Android and iOS devices is still pending.

**What’s on your screen?** Share your ideas in [Issues](https://github.com/yu2132581-maker/Sticker/issues).

[Build and release instructions](PUBLISH.en.md)
