param(
    [string]$Root = $PSScriptRoot
)
$src = Join-Path $Root 'mod\ModHubCN\js\main.js'
$zip = Join-Path $Root 'ModHubCN.zip'
if (-not (Test-Path $src)) {
    Write-Host "找不到 $src"
    exit 1
}
if (Test-Path $zip) { Remove-Item $zip -Force }
Add-Type -AssemblyName System.IO.Compression.FileSystem
$archive = [System.IO.Compression.ZipFile]::Open($zip, 'Create')
try {
    [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive, $src, 'js/main.js') | Out-Null
} finally {
    $archive.Dispose()
}
Write-Host "已生成 $zip"
