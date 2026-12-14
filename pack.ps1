param(
    [string]$Root = $PSScriptRoot
)
$ErrorActionPreference = 'Stop'
$build = Join-Path $Root 'tools/build.py'
if (-not (Test-Path -LiteralPath $build -PathType Leaf)) {
    throw "Cannot find $build"
}

# Windows PowerShell 5.1 reads this file as ANSI. Use ASCII only.
# A Python on PATH may work even when the py.exe launcher has no registry entry.
$python = Get-Command python, python3 -CommandType Application -ErrorAction SilentlyContinue |
    Where-Object { $_.Source -notlike '*\Microsoft\WindowsApps\python*.exe' } |
    Select-Object -First 1
if ($python) {
    & $python.Source -B $build --zip
} elseif (Get-Command py.exe -CommandType Application -ErrorAction SilentlyContinue) {
    & py.exe -3 -B $build --zip
} else {
    throw 'Python 3.8+ is required to build ModHubCN.'
}
exit $LASTEXITCODE
