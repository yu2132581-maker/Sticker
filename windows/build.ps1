$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$root="$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319"
if(!(Test-Path "$root\csc.exe")){$root="$env:WINDIR\Microsoft.NET\Framework\v4.0.30319"}
New-Item -ItemType Directory -Path build -Force | Out-Null
& "$root\csc.exe" /nologo /optimize+ /platform:anycpu /target:winexe /out:build\Sticker.exe /win32icon:Sticker.ico /resource:Sticker.ico,Sticker.ico /resource:Sticker.png,Sticker.png /resource:panel.xaml,panel.xaml /resource:..\docs\scenes\beam.jpg,beam.jpg /resource:..\docs\scenes\sunset.jpg,sunset.jpg /resource:..\docs\scenes\aurora.jpg,aurora.jpg /resource:..\docs\scenes\city.jpg,city.jpg /resource:..\docs\scenes\subtitles.jpg,subtitles.jpg /reference:"$root\WPF\WindowsBase.dll" /reference:"$root\WPF\PresentationFramework.dll" /reference:"$root\WPF\PresentationCore.dll" /reference:System.Xaml.dll /reference:System.Xml.Linq.dll /reference:System.Drawing.dll /reference:System.Windows.Forms.dll Sticker.cs
if($LASTEXITCODE -ne 0){throw 'Windows compilation failed.'}
