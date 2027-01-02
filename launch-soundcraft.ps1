$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$Host.UI.RawUI.WindowTitle = 'SOUNDCRAFT Studio'

$projectDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $projectDir

$targetUrl = 'http://localhost:5173'

function Find-Chrome {
  $candidates = @(
    "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
    "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
    "$env:LocalAppData\Google\Chrome\Application\chrome.exe"
  )
  foreach ($path in $candidates) {
    if ($path -and (Test-Path $path)) {
      return $path
    }
  }
  return $null
}

function Open-InBrowser([string]$url) {
  $chrome = Find-Chrome
  if ($chrome) {
    Start-Process -FilePath $chrome -ArgumentList $url
  } else {
    Start-Process $url
  }
}

function Test-ServerReady([string]$url) {
  try {
    $null = Invoke-WebRequest -UseBasicParsing -Uri $url -TimeoutSec 1
    return $true
  } catch {
    return $false
  }
}

Write-Host '=================================================='
Write-Host '  SOUNDCRAFT - AI 음악 프롬프트 & 가사 스튜디오'
Write-Host '=================================================='
Write-Host ''

if (Test-ServerReady $targetUrl) {
  Write-Host "[안내] 서버가 이미 실행 중입니다. Chrome으로 $targetUrl 을 엽니다..."
  Open-InBrowser $targetUrl
  Start-Sleep -Seconds 2
  exit 0
}

$npmCmd = Get-Command 'npm.cmd' -ErrorAction SilentlyContinue
if (-not $npmCmd) {
  Write-Host '[오류] Node.js (npm.cmd)를 찾을 수 없습니다. Node.js 설치 후 다시 시도해 주세요.' -ForegroundColor Red
  Read-Host '창을 닫으려면 Enter를 누르세요'
  exit 1
}

if (-not (Test-Path (Join-Path $projectDir 'node_modules'))) {
  Write-Host '[최초 실행] 필요한 패키지를 설치하고 있습니다...'
  & $npmCmd.Source install --no-audit --no-fund
  if ($LASTEXITCODE -ne 0) {
    Write-Host '[오류] 패키지 설치에 실패했습니다.' -ForegroundColor Red
    Read-Host '창을 닫으려면 Enter를 누르세요'
    exit 1
  }
}

Write-Host "[실행] 로컬 서버를 시작합니다 ($targetUrl)"
Write-Host '       서버가 준비되면 Chrome이 자동으로 열립니다.'
Write-Host '       (사용을 마치면 이 창을 닫아 주세요)'
Write-Host ''

# Start background job/process to open Chrome as soon as localhost:5173 responds
$chromePath = Find-Chrome
$waitScript = @"
for (`$i = 0; `$i -lt 40; `$i++) {
  try {
    `$null = Invoke-WebRequest -UseBasicParsing -Uri '$targetUrl' -TimeoutSec 1
    if ('$chromePath' -and (Test-Path '$chromePath')) {
      Start-Process -FilePath '$chromePath' -ArgumentList '$targetUrl'
    } else {
      Start-Process '$targetUrl'
    }
    break
  } catch {
    Start-Sleep -Milliseconds 500
  }
}
"@

Start-Process -FilePath 'powershell.exe' -WindowStyle Hidden -ArgumentList @(
  '-NoProfile',
  '-ExecutionPolicy', 'Bypass',
  '-Command', $waitScript
)

& $npmCmd.Source run dev -- --port 5173
if ($LASTEXITCODE -ne 0) {
  Write-Host ''
  Write-Host '[오류] 서버 실행 중 문제가 발생했습니다.' -ForegroundColor Red
  Read-Host '창을 닫으려면 Enter를 누르세요'
}
