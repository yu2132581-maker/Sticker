param([string]$Tools="$env:ANDROID_HOME\build-tools\35.0.0",[string]$Platform="$env:ANDROID_HOME\platforms\android-35\android.jar",[string]$KeyStore="$PSScriptRoot\private\signing.p12")
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
function Invoke-BuildTool {param($ToolPath)
  & $ToolPath @args
  if($LASTEXITCODE -ne 0){throw "Build failed in $ToolPath ($LASTEXITCODE)"}
}
if(!$env:JAVA_HOME){throw "Set JAVA_HOME to JDK 17"}
$bin="$env:JAVA_HOME\bin"
$dir=Join-Path $PSScriptRoot ('build\'+[Guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Path "$dir\classes","$dir\dex" -Force | Out-Null
New-Item -ItemType Directory -Path "$dir\gen" -Force | Out-Null
Invoke-BuildTool "$Tools\aapt2.exe" compile --dir res -o "$dir\res.zip"
New-Item -ItemType Directory -Path "$dir\scenes\drawable-nodpi" -Force | Out-Null
Copy-Item -Path "$PSScriptRoot\..\docs\scenes\*.jpg" -Destination "$dir\scenes\drawable-nodpi"
Invoke-BuildTool "$Tools\aapt2.exe" compile --dir "$dir\scenes" -o "$dir\photos.zip"
Invoke-BuildTool "$Tools\aapt2.exe" link -I "$Platform" --manifest AndroidManifest.xml -o "$dir\app.apk" "$dir\res.zip" "$dir\photos.zip" --java "$dir\gen"
$src=Get-ChildItem -Path src,"$dir\gen" -Filter *.java -Recurse | ForEach-Object FullName
Invoke-BuildTool "$bin\javac.exe" -encoding UTF-8 -source 8 -target 8 -bootclasspath "$Tools\core-lambda-stubs.jar;$Platform" -d "$dir\classes" @src
Invoke-BuildTool "$bin\jar.exe" cf "$dir\code.jar" -C "$dir\classes" .
Invoke-BuildTool "$bin\java.exe" -cp "$Tools\lib\d8.jar" com.android.tools.r8.D8 --release --min-api 26 --lib "$Platform" --output "$dir\dex" "$dir\code.jar"
Invoke-BuildTool "$bin\jar.exe" uf "$dir\app.apk" -C "$dir\dex" classes.dex
Invoke-BuildTool "$Tools\zipalign.exe" -f 4 "$dir\app.apk" "$dir\aligned.apk"
if(!(Test-Path $KeyStore)){
  New-Item -ItemType Directory -Path (Split-Path $KeyStore) -Force | Out-Null
  $secret=New-Object byte[] 32
  $generator=[System.Security.Cryptography.RandomNumberGenerator]::Create()
  $generator.GetBytes($secret)
  $generator.Dispose()
  [IO.File]::WriteAllText("$KeyStore.pass",[Convert]::ToBase64String($secret))
  Invoke-BuildTool "$bin\keytool.exe" -genkeypair -keystore "$KeyStore" "-storepass:file" "$KeyStore.pass" -alias sticker -storetype PKCS12 -keyalg RSA -keysize 3072 -validity 10000 -dname "CN=Sticker Android"
}
Invoke-BuildTool "$bin\java.exe" -jar "$Tools\lib\apksigner.jar" sign --ks "$KeyStore" --ks-pass "file:$KeyStore.pass" --out build\Sticker.apk "$dir\aligned.apk"
Invoke-BuildTool "$bin\java.exe" -jar "$Tools\lib\apksigner.jar" verify --verbose build\Sticker.apk
Invoke-BuildTool "$Tools\aapt.exe" dump badging build\Sticker.apk
