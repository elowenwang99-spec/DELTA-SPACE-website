$ErrorActionPreference = 'Stop'
$repoPath = $PSScriptRoot
$previewPort = 3211
$previewUrl = "http://127.0.0.1:$previewPort"
$existing = Get-NetTCPConnection -LocalPort $previewPort -State Listen -ErrorAction SilentlyContinue
if ($existing) {
    Write-Output "端口 $previewPort 已有服务运行，请打开 $previewUrl；本脚本不会终止已有进程。"
    exit 0
}
if (-not (Test-Path -LiteralPath (Join-Path $repoPath '.next\BUILD_ID'))) {
    throw '没有生产构建。请在工程目录先运行 npm ci 和 npm run build，再执行本脚本。'
}
$logPath = Join-Path $repoPath '.preview-logs'
New-Item -ItemType Directory -Path $logPath -Force | Out-Null
$nodePath = (Get-Command node -ErrorAction Stop).Source
$serverProcess = Start-Process -FilePath $nodePath -ArgumentList @('node_modules/next/dist/bin/next', 'start', '--hostname', '127.0.0.1', '--port', "$previewPort") -WorkingDirectory $repoPath -WindowStyle Hidden -RedirectStandardOutput (Join-Path $logPath 'stdout.log') -RedirectStandardError (Join-Path $logPath 'stderr.log') -PassThru
for ($attempt = 0; $attempt -lt 15; $attempt++) {
    Start-Sleep -Milliseconds 500
    if ($serverProcess.HasExited) { throw "预览启动失败，请查看 $logPath 下的日志。" }
    try {
        $response = Invoke-WebRequest -Uri $previewUrl -UseBasicParsing -TimeoutSec 2
        if ($response.StatusCode -eq 200) {
            Write-Output "预览已启动：$previewUrl （进程 $($serverProcess.Id)）。仅本机访问。"
            exit 0
        }
    } catch { }
}
throw "尚未检测到预览就绪，请检查 $logPath 下的日志和端口 $previewPort。"
