$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..')
node build-web.js
if ($LASTEXITCODE) { throw 'Could not build local editor' }
dotnet build windows/Folio.csproj --configuration Release --output build/win-bin
if ($LASTEXITCODE) { throw 'Windows build failed' }
$dir=Join-Path $PWD 'build/windows-x64'
New-Item -ItemType Directory -Force $dir | Out-Null
foreach ($name in @('Folio.exe','Folio.exe.config','Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll')) {
  Copy-Item "build/win-bin/$name" $dir
}
$loader = Get-ChildItem 'build/win-bin' -Filter WebView2Loader.dll -Recurse | Where-Object { $_.DirectoryName -match 'x64' -or $_.Directory.Name -eq 'win-bin' } | Select-Object -First 1
if (!$loader) { throw "Missing x64 WebView2 loader" }
Copy-Item $loader.FullName $dir
Copy-Item LICENSE "$dir/LICENSE.txt"
$license = Get-ChildItem "$env:USERPROFILE/.nuget/packages/microsoft.web.webview2/1.0.3405.78" -File -Filter 'LICENSE*' | Select-Object -First 1
if (!$license) { throw "Missing WebView2 notice" }
Copy-Item $license.FullName "$dir/WebView2-LICENSE.txt"
$test = Start-Process -FilePath "$dir/Folio.exe" -ArgumentList '--self-test' -PassThru
if (!$test.WaitForExit(50000)) { $test.Kill(); throw 'Timed out opening editor' }
if ($test.ExitCode -ne 0) { throw "Native window smoke test failed ($($test.ExitCode))" }
Write-Output 'Folio opened the bundled offline editor, rewrote the example and cleared it.'
Compress-Archive -Path "$dir/*" -DestinationPath build/Folio-Windows-x64.zip -Force
Get-FileHash -Algorithm SHA256 build/Folio-Windows-x64.zip
