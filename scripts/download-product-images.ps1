# Run from the repository root: .\scripts\download-product-images.ps1
$ErrorActionPreference = "Stop"
$root = (Get-Location).Path
$dataPath = Join-Path $root "backend\data.js"
$imageDir = Join-Path $root "frontend\pics\products"
if (!(Test-Path $dataPath)) { throw "backend\data.js was not found. Open PowerShell in the project root: $root" }

New-Item -ItemType Directory -Force -Path $imageDir | Out-Null
$data = [System.IO.File]::ReadAllText($dataPath)

# Alternate sources for two products with known source-host issues.
$fallbacks = @{
    "ultragear-27" = @("https://media.pichau.com.br/media/catalog/product/cache/2f958555330323e505eba7ce930bdf27/2/7/27gs60f-b.jpg")
    "rx-7800-xt" = @("https://media.ldlc.com/r1600/ld/products/00/06/06/16/LD0006061661.jpg")
    "core-i7-14700k" = @("https://www.elryan.com/img/600/600/resize/catalog/product/6/6/6629030a237b9c004bd0dd1442061wha-72953.jpg")
    "ddr5-32gb-kit" = @("https://www.games-store.ae/web/image/product.template/27122/image_1920?unique=02d93d6")
    "zone-starter-1080p" = @("https://www.avadirect.com/PictureResizeH/1200?id=%2Fproduct_images%2Fshowrooms%2F864_0_AVA-70371301.jpg")
    "zone-pro-1440p" = @("https://i.ebayimg.com/images/g/X7cAAOSwW-xjeYn2/s-l1200.jpg", "https://static.plasico.bg/thumbs/12/221208102543powercase-icelil-310-a06-gpu-300mm.jpg")
    "mechanical-keyboard-75" = @("https://images-na.ssl-images-amazon.com/images/I/61FwT4e8wVL.jpg", "https://www.tvexperten.com/images/products/glorious-gmmk-3-75-black-pre-built-iso-fox-linear.jpg")
}

# Read IDs and image URLs directly from backend\data.js.
$matches = [regex]::Matches($data, "(?s)\{\s*id:\s*'([^']+)'.*?image:\s*'([^']+)'")
if ($matches.Count -ne 20) { throw "Expected 20 product image entries, but found $($matches.Count). No files were changed." }

$client = $null
try {
    [Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12
    Add-Type -AssemblyName System.Net.Http
    $client = New-Object System.Net.Http.HttpClient
    $client.Timeout = [TimeSpan]::FromSeconds(40)
    $client.DefaultRequestHeaders.UserAgent.ParseAdd("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36")
    $client.DefaultRequestHeaders.Accept.ParseAdd("image/avif,image/webp,image/apng,image/*,*/*;q=0.8")

    $success = @()
    $failed = @()
    foreach ($item in $matches) {
        $id = $item.Groups[1].Value
        $currentImage = $item.Groups[2].Value
        if ($currentImage.StartsWith("/pics/products/")) {
            $existingFile = Join-Path $imageDir ([IO.Path]::GetFileName($currentImage))
            if (Test-Path $existingFile) {
                Write-Host "Already downloaded; skipping: $currentImage" -ForegroundColor DarkGreen
                continue
            }
        }
        $urls = @()
        if (!$currentImage.StartsWith("/pics/products/")) { $urls += $currentImage }
        if ($fallbacks.ContainsKey($id)) { $urls += $fallbacks[$id] }
        Write-Host "[$($success.Count + $failed.Count + 1)/20] $id" -ForegroundColor Cyan
        $saved = $false
        $lastError = ""

        foreach ($url in $urls) {
            try {
                $bytes = $client.GetByteArrayAsync($url).GetAwaiter().GetResult()
                if ($bytes.Length -lt 1000) { throw "Download too small ($($bytes.Length) bytes)." }
                $ext = $null
                if ($bytes.Length -ge 3 -and $bytes[0] -eq 255 -and $bytes[1] -eq 216 -and $bytes[2] -eq 255) { $ext = ".jpg" }
                elseif ($bytes.Length -ge 8 -and $bytes[0] -eq 137 -and $bytes[1] -eq 80 -and $bytes[2] -eq 78 -and $bytes[3] -eq 71) { $ext = ".png" }
                elseif ($bytes.Length -ge 12 -and [Text.Encoding]::ASCII.GetString($bytes,0,4) -eq "RIFF" -and [Text.Encoding]::ASCII.GetString($bytes,8,4) -eq "WEBP") { $ext = ".webp" }
                elseif ($bytes.Length -ge 6 -and [Text.Encoding]::ASCII.GetString($bytes,0,3) -eq "GIF") { $ext = ".gif" }
                else { throw "Not a valid JPG, PNG, WebP or GIF image (possibly an HTML block page)." }

                $fileName = "$id$ext"
                [System.IO.File]::WriteAllBytes((Join-Path $imageDir $fileName), $bytes)
                $pattern = "(?s)(\{\s*id:\s*'" + [regex]::Escape($id) + "'.*?image:\s*')[^']+(')"
                $replacement = [System.Text.RegularExpressions.MatchEvaluator]{
                    param($m)
                    $m.Groups[1].Value + "/pics/products/$fileName" + $m.Groups[2].Value
                }
                $data = [regex]::Replace($data, $pattern, $replacement, 1)
                $success += $id
                Write-Host "Downloaded and verified: $fileName ($([math]::Round($bytes.Length / 1KB, 1)) KB)" -ForegroundColor Green
                $saved = $true
                break
            }
            catch { $lastError = $_.Exception.Message }
        }

        if (!$saved) {
            $failed += [pscustomobject]@{ Product = $id; Reason = $lastError }
            Write-Host "FAILED: $lastError" -ForegroundColor Red
        }
        Start-Sleep -Milliseconds 300
    }

    if ($success.Count -gt 0) {
        [System.IO.File]::WriteAllText($dataPath, $data, [System.Text.UTF8Encoding]::new($false))
    }
    Write-Host ""
    Write-Host "========== DOWNLOAD SUMMARY ==========" -ForegroundColor White
    Write-Host "Downloaded and verified: $($success.Count) / 20" -ForegroundColor Green
    Write-Host "Failed: $($failed.Count) / 20" -ForegroundColor Yellow
    if ($failed.Count -gt 0) {
        $failed | Format-Table Product, Reason -Wrap -AutoSize
        Write-Host "Successful files and paths were saved. Failed products keep their original image URLs." -ForegroundColor Yellow
    } else {
        Write-Host "All 20 images are local. backend\data.js has been updated." -ForegroundColor Green
    }
    Write-Host "Next: inspect the results, then commit frontend\pics\products and backend\data.js." -ForegroundColor Cyan
}
finally {
    if ($client) { $client.Dispose() }
}
