# Run from repository root: .\scripts\download-product-images.ps1
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
$dataPath = Join-Path $root "backend\data.js"
$imageDir = Join-Path $root "frontend\pics\products"
if (!(Test-Path $dataPath)) { throw "backend\data.js not found. Run from the repository root." }
New-Item -ItemType Directory -Force -Path $imageDir | Out-Null
$data = [System.IO.File]::ReadAllText($dataPath)
$items = [regex]::Matches($data, "(?s)\{\s*id:\s*'([^']+)'.*?image:\s*'([^']+)'")
if ($items.Count -eq 0) { throw "No product image URLs found in backend\data.js." }

$ok = @()
$failed = @()
foreach ($item in $items) {
    $id = $item.Groups[1].Value
    $url = $item.Groups[2].Value
    $temp = Join-Path $env:TEMP ("tz-" + [guid]::NewGuid().ToString("N") + ".tmp")
    Write-Host "\nDownloading $id ..." -ForegroundColor Cyan
    $done = $false
    $reason = ""
    for ($try = 1; $try -le 2 -and !$done; $try++) {
        try {
            Invoke-WebRequest -Uri $url -OutFile $temp -Headers @{
                "User-Agent" = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36"
                "Accept" = "image/avif,image/webp,image/apng,image/*,*/*;q=0.8"
                "Referer" = ([uri]$url).GetLeftPart([System.UriPartial]::Authority) + "/"
            } -UseBasicParsing -TimeoutSec 35 -MaximumRedirection 5
            $bytes = [IO.File]::ReadAllBytes($temp)
            if ($bytes.Length -lt 1000) { throw "Response too small ($($bytes.Length) bytes)." }
            $ext = $null
            if ($bytes.Length -ge 3 -and $bytes[0] -eq 255 -and $bytes[1] -eq 216 -and $bytes[2] -eq 255) { $ext = ".jpg" }
            elseif ($bytes.Length -ge 8 -and $bytes[0] -eq 137 -and $bytes[1] -eq 80 -and $bytes[2] -eq 78 -and $bytes[3] -eq 71) { $ext = ".png" }
            elseif ($bytes.Length -ge 12 -and [Text.Encoding]::ASCII.GetString($bytes,0,4) -eq "RIFF" -and [Text.Encoding]::ASCII.GetString($bytes,8,4) -eq "WEBP") { $ext = ".webp" }
            elseif ($bytes.Length -ge 6 -and [Text.Encoding]::ASCII.GetString($bytes,0,3) -eq "GIF") { $ext = ".gif" }
            else { throw "Not a recognized image (likely an HTML block/challenge page)." }

            $file = "$id$ext"
            [IO.File]::WriteAllBytes((Join-Path $imageDir $file), $bytes)
            $pattern = "(?s)(\{\s*id:\s*'" + [regex]::Escape($id) + "'.*?image:\s*')[^']+(')"
            $newData = [regex]::Replace($data, $pattern, ('$1/pics/products/' + $file + '$2'), 1)
            if ($newData -eq $data) { throw "Could not update product image field in data.js." }
            $data = $newData
            $ok += $id
            Write-Host "Saved $file ($([math]::Round($bytes.Length / 1KB, 1)) KB)" -ForegroundColor Green
            $done = $true
        } catch {
            $reason = $_.Exception.Message
            if ($try -eq 1) { Start-Sleep -Seconds 2 }
        }
    }
    if (!$done) {
        $failed += [pscustomobject]@{ Product = $id; Reason = $reason }
        Write-Host "SKIPPED: $reason" -ForegroundColor Red
    }
    Remove-Item $temp -Force -ErrorAction SilentlyContinue
    Start-Sleep -Milliseconds 250
}
if ($ok.Count -gt 0) { [IO.File]::WriteAllText($dataPath, $data, [Text.UTF8Encoding]::new($false)) }
Write-Host "\nDownloaded and verified: $($ok.Count) / $($items.Count)" -ForegroundColor Green
Write-Host "Blocked or failed: $($failed.Count) / $($items.Count)" -ForegroundColor Yellow
if ($failed.Count -gt 0) { $failed | Format-Table Product, Reason -Wrap -AutoSize }
if ($ok.Count -gt 0) {
    Write-Host "\nSuccessful images are in frontend\pics\products; data.js was updated for those products." -ForegroundColor Green
    Write-Host "Next: git add frontend\pics\products backend\data.js; git commit -m 'Host product images locally'; git push origin main" -ForegroundColor Cyan
}
Write-Host "The script continues when a source blocks a download." -ForegroundColor Gray
