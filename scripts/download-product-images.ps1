# Run from the repository root using: .\scripts\download-product-images.ps1
$ErrorActionPreference = "Stop"
$products = [ordered]@{
"zone-starter-1080p"="https://content.ibuypower.com/Images/Components/27897/gaming-pc-01-EMRBG208-main-400-solo.png"
"zone-pro-1440p"="https://i5.walmartimages.com/seo/STGAubron-Gaming-Computer-PC-Intel-Core-i7-RX-5700-8G-16G-RAM-512G-SSD-WiFi-BT-5-0-Win-11-Home_d8de3210-e0d1-4919-8927-ecd1a95a8bbb.800bacc3d7b594fbde1b09e8305cd1ba.jpeg?odnBg=FFFFFF&odnHeight=448&odnWidth=448"
"zone-ultra-4k"="https://i.ebayimg.com/images/g/edMAAeSw2VFpL4Fo/s-l400.jpg"
"rog-strix-g16"="https://forcecom.kz/upload/iblock/869/1mibgncnf36p5gui12btgvom2ymt8ik2.png"
"legion-5"="https://cdn.x-kom.pl/i/setup/images/prod/big/product-new-big%2C%2C2021/10/pr_2021_10_14_8_44_40_209_00.jpg"
"xps-15"="https://product.hstatic.net/200000577237/product/dell-xps-15-9520-2022-h2_afa2bf35ef624b8db78e677706418f0b_master.jpeg"
"ultragear-27"="https://media.pichau.com.br/media/catalog/product/cache/2f958555330323e505eba7ce930bdf27/2/7/27gs60f-b.jpg"
"odyssey-g7-32"="https://m.media-amazon.com/images/I/816plc018HL._AC_SX679_.jpg"
"ultrasharp-27-4k"="https://cdn1.technopark.ru/technopark/photos_resized/product/1000_1000/750313/1_750313.jpg?timestamp=2024-07-25_19-54-29"
"rtx-4070-super"="https://images.forbesjapan.com/media/article/68642/images/main_image_4a1ba940f67d0da015543b676590f08763e6bfe2.jpg?w=800"
"rx-7800-xt"="https://media.ldlc.com/r1600/ld/products/00/06/06/16/LD0006061661.jpg"
"rtx-4060"="https://www.pny.com/productimages/6EB0942C-A195-420F-A3A2-B00600FB8234/images/PNY-RTX-4060-8GB-VERTO-Dual-Fan-ra-logo.png"
"ryzen-7-7800x3d"="https://cdnbase.comfy.ua/media/catalog/product/1/_/1_270_25.jpg"
"core-i7-14700k"="https://ecommerce.datablitz.com.ph/cdn/shop/files/g5sa4g5sda4g_800x.jpg?v=1774252541"
"ddr5-32gb-kit"="https://48y9ftle.cdn.imgeng.in/katalozi/slike/velike/124031-2f0e9041-bd34-4c2c-a6e9-8097463c0c26.jpg?preset=dvn1"
"nvme-2tb"="https://media2.nbb-cdn.de/images/products/SNDK_WDB_SN850X-non-heatsink_prod-img_Front_HR_3000x3000_2TB_141b.jpg"
"aio-360"="https://www.jonsbo.com/UploadFiles/20263475642.webp"
"wireless-mouse"="https://c1.neweggimages.com/productimage/nb640/26-714-001-01.jpg"
"mechanical-keyboard-75"="https://www.pbtech.co.nz/imgprod/K/E/KEYGLO1001.jpg?h=3359134876"
"surround-headset"="https://images.fravega.com/f1000/8e40a523b9fdaad4cd7656a9aeca7122.jpg"
}
$root=(Get-Location).Path
$dataPath=Join-Path $root "backend\data.js"
$imageDir=Join-Path $root "frontend\pics\products"
if (!(Test-Path $dataPath)) { throw "Run this script from the repository root; backend\data.js was not found." }
New-Item -ItemType Directory -Force -Path $imageDir | Out-Null
$data=[System.IO.File]::ReadAllText($dataPath)
foreach ($id in $products.Keys) {
  Write-Host "Downloading $id ..." -ForegroundColor Cyan
  $response=Invoke-WebRequest -Uri $products[$id] -Headers @{ "User-Agent"="Mozilla/5.0" } -UseBasicParsing -TimeoutSec 45
  $contentType=[string]$response.Headers["Content-Type"]
  if ($contentType -notmatch "^image/") { throw "Source for $id did not return an image (Content-Type: $contentType)." }
  if ($response.RawContentLength -lt 3000) { throw "Image for $id is suspiciously small ($($response.RawContentLength) bytes)." }
  $extension=if ($contentType -match "png") { ".png" } elseif ($contentType -match "webp") { ".webp" } else { ".jpg" }
  $fileName="$id$extension"
  [System.IO.File]::WriteAllBytes((Join-Path $imageDir $fileName),$response.Content)
  $pattern="({ id: '$([regex]::Escape($id))'.*?image: ')[^']+(')"
  $replacement='$1/pics/products/'+$fileName+'$2'
  $updated=[regex]::Replace($data,$pattern,$replacement,[System.Text.RegularExpressions.RegexOptions]::Singleline)
  if ($updated -eq $data) { throw "Could not update image path for $id in backend\data.js." }
  $data=$updated
  Write-Host "Saved $fileName ($($response.RawContentLength) bytes)" -ForegroundColor Green
}
[System.IO.File]::WriteAllText($dataPath,$data,[System.Text.UTF8Encoding]::new($false))
Write-Host "All 20 images downloaded and backend\data.js now points to local files." -ForegroundColor Green
Write-Host "Next: commit/push, then run npm run seed in backend to refresh MongoDB." -ForegroundColor Yellow
