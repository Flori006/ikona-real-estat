# =====================================================================
#  IKONA REAL ESTATE - server lokal per Windows (pa instalime shtese)
#  Nisja: klikoni dy here START-IKONA.bat
# =====================================================================
param([int]$Port = 8080)
$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$mime = @{
  '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='application/javascript; charset=utf-8';
  '.json'='application/json'; '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.svg'='image/svg+xml';
  '.webp'='image/webp'; '.glb'='model/gltf-binary'; '.gltf'='model/gltf+json'; '.txt'='text/plain; charset=utf-8';
  '.mp4'='video/mp4'; '.ico'='image/x-icon'; '.woff2'='font/woff2'
}
$listener = $null
for ($p = $Port; $p -lt $Port + 20; $p++) {
  try {
    $listener = New-Object System.Net.HttpListener
    $listener.Prefixes.Add("http://localhost:$p/")
    $listener.Start()
    $Port = $p
    break
  } catch { $listener = $null }
}
if (-not $listener) { Write-Host "Nuk u gjet asnje port i lire." -ForegroundColor Red; Read-Host "Shtypni Enter"; exit 1 }
$url = "http://localhost:$Port/"
Write-Host ""
Write-Host "  IKONA REAL ESTATE po punon ne: $url" -ForegroundColor Yellow
Write-Host "  Mos e mbyllni kete dritare. Per ta ndaluar: Ctrl + C" -ForegroundColor Gray
Write-Host ""
Start-Process $url
try {
  while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $path = [System.Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
    if ($path -eq '') { $path = 'index.html' }
    $file = [System.IO.Path]::GetFullPath((Join-Path $root $path))
    $res = $ctx.Response
    if ($file.StartsWith($root) -and (Test-Path $file -PathType Leaf)) {
      $ext = [System.IO.Path]::GetExtension($file).ToLower()
      $res.ContentType = if ($mime.ContainsKey($ext)) { $mime[$ext] } else { 'application/octet-stream' }
      $bytes = [System.IO.File]::ReadAllBytes($file)
      $res.ContentLength64 = $bytes.Length
      $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $res.StatusCode = 404
    }
    $res.OutputStream.Close()
  }
} finally { $listener.Stop() }
