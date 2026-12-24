#define StickerExe "build\Sticker.exe"
#define StickerVersion GetStringFileInfo(StickerExe, "ProductVersion")

[Setup]
AppId={{C571CF54-53F7-426E-87A3-156E88DCFE70}
AppName=Sticker
AppVersion={#StickerVersion}
AppPublisher=Sticker
AppPublisherURL=https://github.com/yu2132581-maker/Sticker
AppUpdatesURL=https://github.com/yu2132581-maker/Sticker/releases
VersionInfoVersion={#GetVersionNumbersString(StickerExe)}
VersionInfoProductTextVersion={#StickerVersion}
PrivilegesRequired=lowest
DefaultDirName={localappdata}\Programs\Sticker
DisableDirPage=yes
DisableProgramGroupPage=yes
ShowLanguageDialog=no
AppMutex=Local\SubtitleMask_CN_620173
SetupIconFile=Sticker.ico
UninstallDisplayIcon={app}\Sticker.exe
OutputDir=build
OutputBaseFilename=Sticker-Setup
WizardStyle=modern
Compression=lzma2
SolidCompression=yes

[Languages]
Name: "en"; MessagesFile: "compiler:Default.isl"
Name: "zh"; MessagesFile: "build\ChineseSimplified.isl"

[Messages]
zh.ReadyLabel1=点击“安装”将为当前用户安装 Sticker，并在桌面和开始菜单创建快捷方式。
en.ReadyLabel1=Click Install to install Sticker for your account and add shortcuts to your desktop and Start menu.
zh.SetupAppRunningError=Sticker 正在运行。请右键点击任务栏托盘里的 Sticker 图标，选择“退出”，再点击“确定”继续安装。
en.SetupAppRunningError=Sticker is running. Right-click its system tray icon, choose Exit (退出), then click OK to continue.
zh.UninstallAppRunningError=请右键点击任务栏托盘里的 Sticker 图标，选择“退出”，再点击“确定”继续卸载。
en.UninstallAppRunningError=Right-click the Sticker system tray icon, choose Exit (退出), then click OK to continue uninstalling.

[Files]
Source: "{#StickerExe}"; DestDir: "{app}"

[Icons]
Name: "{userdesktop}\Sticker"; Filename: "{app}\Sticker.exe"; WorkingDir: "{app}"
Name: "{userprograms}\Sticker"; Filename: "{app}\Sticker.exe"; WorkingDir: "{app}"

[Run]
Filename: "{app}\Sticker.exe"; Description: "{cm:LaunchProgram,Sticker}"; Flags: postinstall nowait skipifsilent
