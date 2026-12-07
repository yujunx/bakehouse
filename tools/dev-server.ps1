# Local dev server for Windows (no Node or Python needed).
#   powershell -ExecutionPolicy Bypass -File tools\dev-server.ps1
# Serves the site on http://127.0.0.1:8765/ and forwards POST /api/design-cake to ILMU or Gemini,
# the same way api/design-cake.js does when deployed. Put your key in .env.local:
#   ILMU_API_KEY=sk-...
#   ILMU_MODEL=ilmu-glm-5.3          (optional)
#   GEMINI_API_KEY=...               (free key from aistudio.google.com; used when ILMU is missing or fails)
#   GEMINI_MODEL=gemini-4-hydrogen   (optional; a comma-separated list is tried in order)
param([int]$Port = 8765)

$Root = (Resolve-Path (Join-Path $PSScriptRoot '..')).Path
$envFile = Join-Path $Root '.env.local'
if (Test-Path $envFile) {
  foreach ($line in Get-Content $envFile) {
    # A variable already set in the shell wins, e.g. $env:ILMU_MODEL='ilmu-mini-v3.3' to try another model.
    if ($line -match '^\s*([A-Z_]+)\s*=\s*(.+?)\s*$' -and -not (Test-Path "Env:$($Matches[1])")) { Set-Item -Path "Env:$($Matches[1])" -Value $Matches[2].Trim('"') }
  }
}
$providers = @()
if ($env:ILMU_API_KEY) { $providers += @{ name = 'ILMU'; url = 'https://api.ilmu.ai/v1/chat/completions'; key = $env:ILMU_API_KEY
  model = $(if ($env:ILMU_MODEL) { $env:ILMU_MODEL } else { 'ilmu-glm-5.3' }); extra = @{ max_tokens = 1800 } } }
# Each free Gemini model has its own per-minute quota, so a busy or rate-limited model hands over to the next.
$geminiModels = if ($env:GEMINI_MODEL) { $env:GEMINI_MODEL } else { 'gemini-4-hydrogen,gemini-3.8-flash,gemini-3.5-flash-lite' }
if ($env:GEMINI_API_KEY) { foreach ($m in ($geminiModels -split ',' | ForEach-Object { $_.Trim() } | Where-Object { $_ })) {
  $providers += @{ name = 'Gemini'; url = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions'; key = $env:GEMINI_API_KEY
    model = $m; extra = @{ max_tokens = 6000; reasoning_effort = 'low'; response_format = @{ type = 'json_object' } } } } }
Add-Type -AssemblyName System.Net.Http
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
$http = [System.Net.Http.HttpClient]::new()
$http.Timeout = [TimeSpan]::FromSeconds(60)

$listener = [System.Net.HttpListener]::new()
$listener.Prefixes.Add("http://127.0.0.1:$Port/")
$listener.Start()
Write-Output "Serving $Root at http://127.0.0.1:$Port/ (AI cake page: http://127.0.0.1:$Port/ai-cake.html)"
Write-Output ("AI: " + $(if ($providers.Count) { ($providers | ForEach-Object { "$($_.name) ($($_.model))" }) -join ' then ' } else { 'no key in .env.local - the page will use the offline helper' }))

$types = @{ '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.css' = 'text/css; charset=utf-8'; '.json' = 'application/json';
  '.svg' = 'image/svg+xml'; '.jpg' = 'image/jpeg'; '.png' = 'image/png'; '.webp' = 'image/webp'; '.woff2' = 'font/woff2'; '.txt' = 'text/plain' }

function Send-Json($ctx, [int]$status, $object) {
  $bytes = [Text.Encoding]::UTF8.GetBytes(($object | ConvertTo-Json -Depth 20 -Compress))
  $ctx.Response.StatusCode = $status
  $ctx.Response.ContentType = 'application/json; charset=utf-8'
  $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
}

function Invoke-Provider($provider, $messages) {
  $body = @{ model = $provider.model; messages = $messages; temperature = 0.2 }
  foreach ($k in $provider.extra.Keys) { $body[$k] = $provider.extra[$k] }
  $payload = $body | ConvertTo-Json -Depth 20 -Compress
  $request = [System.Net.Http.HttpRequestMessage]::new([System.Net.Http.HttpMethod]::Post, $provider.url)
  $request.Headers.Authorization = [System.Net.Http.Headers.AuthenticationHeaderValue]::new('Bearer', $provider.key)
  $request.Content = [System.Net.Http.StringContent]::new($payload, [Text.Encoding]::UTF8, 'application/json')
  $response = $http.SendAsync($request).GetAwaiter().GetResult()
  $text = [Text.Encoding]::UTF8.GetString($response.Content.ReadAsByteArrayAsync().GetAwaiter().GetResult())
  $data = $null
  try { $data = $text | ConvertFrom-Json } catch {}
  if ($data -is [array]) { $data = $data[0] }
  if (-not $response.IsSuccessStatusCode) {
    $message = if ($data.error.message) { $data.error.message } else { "returned $([int]$response.StatusCode)" }
    throw "$($provider.name) $($provider.model): $(($message -split "`n")[0])"
  }
  $content = [string]$data.choices[0].message.content
  if (-not $content) { throw "$($provider.name) sent an empty reply" }
  Write-Output ("$($provider.name) ok: " + $data.usage.total_tokens + ' tokens')
  return @{ content = $content; model = $(if ($data.model) { [string]$data.model } else { $provider.model }); provider = $provider.name }
}

function Invoke-DesignCake($ctx) {
  if (-not $providers.Count) { Send-Json $ctx 503 @{ error = 'No AI key in .env.local (ILMU_API_KEY or GEMINI_API_KEY)' }; return }
  $reader = [IO.StreamReader]::new($ctx.Request.InputStream, [Text.Encoding]::UTF8)
  $body = $reader.ReadToEnd() | ConvertFrom-Json
  $messages = @($body.messages | Where-Object { $_.role -in 'system', 'user', 'assistant' } | Select-Object -First 8 | ForEach-Object { @{ role = $_.role; content = [string]$_.content } })
  $total = ($messages | ForEach-Object { $_.content.Length } | Measure-Object -Sum).Sum
  if (-not $messages.Count -or $total -gt 30000) { Send-Json $ctx 400 @{ error = 'Invalid messages' }; return }
  $errors = @()
  foreach ($provider in $providers) {
    try {
      $result = Invoke-Provider $provider $messages | Select-Object -Last 1
      Send-Json $ctx 200 $result
      return
    } catch {
      Write-Output "AI error: $($_.Exception.Message)"
      $errors += $_.Exception.Message
    }
  }
  Send-Json $ctx 502 @{ error = ($errors -join ' | ') }
}

# Same job as api/cake-photo.js: store a cake picture on catbox.moe and return its link.
function Invoke-CakePhoto($ctx) {
  $reader = [IO.StreamReader]::new($ctx.Request.InputStream, [Text.Encoding]::UTF8)
  $body = $reader.ReadToEnd() | ConvertFrom-Json
  if (-not ([string]$body.image -match '^data:image/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$')) { Send-Json $ctx 400 @{ error = 'Send a JPEG, PNG or WebP picture as a data URL' }; return }
  $bytes = [Convert]::FromBase64String($Matches[2])
  if ($bytes.Length -gt 3MB) { Send-Json $ctx 413 @{ error = 'The picture must be under 3 MB' }; return }
  $ext = if ($Matches[1] -eq 'jpeg') { 'jpg' } else { $Matches[1] }
  $file = Join-Path ([IO.Path]::GetTempPath()) ("iimoo-cake-" + [Guid]::NewGuid().ToString('N') + "." + $ext)
  [IO.File]::WriteAllBytes($file, $bytes)
  try {
    $url = (& curl.exe -s -F "reqtype=fileupload" -F "fileToUpload=@$file" https://catbox.moe/user/api.php) -join ''
    if ($url -match '^https://') { Send-Json $ctx 200 @{ url = $url.Trim() } } else { Send-Json $ctx 502 @{ error = "Photo host: $url" } }
  } finally { Remove-Item $file -ErrorAction SilentlyContinue }
}

while ($listener.IsListening) {
  $ctx = $listener.GetContext()
  try {
    $rel = [Uri]::UnescapeDataString($ctx.Request.Url.AbsolutePath.TrimStart('/'))
    if ($rel -eq 'api/design-cake') {
      if ($ctx.Request.HttpMethod -eq 'POST') { Invoke-DesignCake $ctx } else { Send-Json $ctx 405 @{ error = 'Use POST' } }
      continue
    }
    if ($rel -eq 'api/cake-photo') {
      if ($ctx.Request.HttpMethod -eq 'POST') { Invoke-CakePhoto $ctx } else { Send-Json $ctx 405 @{ error = 'Use POST' } }
      continue
    }
    if ($rel -eq '') { $rel = 'index.html' }
    $path = [IO.Path]::GetFullPath((Join-Path $Root $rel))
    if ($path.StartsWith($Root) -and -not $rel.StartsWith('.') -and (Test-Path $path -PathType Leaf)) {
      $bytes = [IO.File]::ReadAllBytes($path)
      $type = $types[[IO.Path]::GetExtension($path).ToLower()]
      $ctx.Response.ContentType = if ($type) { $type } else { 'application/octet-stream' }
      $ctx.Response.Headers.Add('Cache-Control', 'no-store')
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else { $ctx.Response.StatusCode = 404 }
  } catch {
    Write-Output "Error: $($_.Exception.Message)"
    try { Send-Json $ctx 500 @{ error = $_.Exception.Message } } catch {}
  } finally {
    $ctx.Response.Close()
  }
}
