param([string]$IsccPath)

$ErrorActionPreference = 'Stop'
if (-not $IsccPath) {
    $compiler = Get-Command ISCC.exe -CommandType Application -ErrorAction SilentlyContinue | Select-Object -First 1
    $IsccPath = $compiler.Source
    if (-not $IsccPath) {
        $IsccPath = @(
            "$env:LOCALAPPDATA\Programs\Inno Setup 6\ISCC.exe"
            "$([Environment]::GetFolderPath('ProgramFilesX86'))\Inno Setup 6\ISCC.exe"
            "$env:ProgramFiles\Inno Setup 6\ISCC.exe"
        ) | Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } | Select-Object -First 1
    }
}
if (-not $IsccPath -or -not (Test-Path -LiteralPath $IsccPath -PathType Leaf)) {
    throw 'Install Inno Setup 6 or supply -IsccPath with the path to ISCC.exe.'
}
$IsccPath = (Resolve-Path -LiteralPath $IsccPath).Path

Push-Location $PSScriptRoot
try {
    & .\build.ps1
    # Some Inno Setup releases omit the Simplified Chinese translation.
    $translation = 'build\ChineseSimplified.isl'
    $revision = '6ef32198ef1f7b7b375cd4b6b90896c2a58eb4c2'
    $expected = 'E0B0B350E2245F3C5E65586DFE43D574F6E7F06F2261149ABA284954B3FC9A8D'
    if (-not (Test-Path -LiteralPath $translation)) {
        Invoke-WebRequest "https://raw.githubusercontent.com/jrsoftware/issrc/$revision/Files/Languages/ChineseSimplified.isl" -OutFile $translation
    }
    if ((Get-FileHash -LiteralPath $translation -Algorithm SHA256).Hash -ne $expected) {
        throw "Translation checksum mismatch. Remove $PSScriptRoot\$translation and rebuild."
    }
    & $IsccPath .\Sticker.iss
    if ($LASTEXITCODE -ne 0) { throw 'Windows installer compilation failed.' }
}
finally {
    Pop-Location
}
