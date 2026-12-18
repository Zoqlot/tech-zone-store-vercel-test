// data that entry to mongoDB

const PRODUCTS = [
        // Gaming PCs
        { id: 'zone-starter-1080p', name: 'Zone Starter 1080p', category: 'gaming-pcs', type: 'Gaming PC', price: 42500, image: 'https://content.ibuypower.com/Images/Components/27897/gaming-pc-01-EMRBG208-main-400-solo.png',
          specs: ['Ryzen 5 7600 processor', 'GeForce RTX 4060 8 GB', '16 GB DDR5, 1 TB NVMe SSD'] },
        { id: 'zone-pro-1440p', name: 'Zone Pro 1440p', category: 'gaming-pcs', type: 'Gaming PC', price: 78000, image: 'https://i5.walmartimages.com/seo/STGAubron-Gaming-Computer-PC-Intel-Core-i7-RX-5700-8G-16G-RAM-512G-SSD-WiFi-BT-5-0-Win-11-Home_d8de3210-e0d1-4919-8927-ecd1a95a8bbb.800bacc3d7b594fbde1b09e8305cd1ba.jpeg?odnBg=FFFFFF&odnHeight=448&odnWidth=448',
          specs: ['Core i7-14700F processor', 'GeForce RTX 4070 Super 12 GB', '32 GB DDR5, 2 TB NVMe SSD'] },
        { id: 'zone-ultra-4k', name: 'Zone Ultra 4K', category: 'gaming-pcs', type: 'Gaming PC', price: 165000, image: 'https://i.ebayimg.com/images/g/edMAAeSw2VFpL4Fo/s-l400.jpg',
          specs: ['Ryzen 9 7950X3D processor', 'GeForce RTX 4090 24 GB', '64 GB DDR5, 360 mm liquid cooling'] },

        // Laptops
        { id: 'rog-strix-g16', name: 'ASUS ROG Strix G16', category: 'laptops', type: 'Gaming laptop', price: 62000, image: 'https://forcecom.kz/upload/iblock/869/1mibgncnf36p5gui12btgvom2ymt8ik2.png',
          specs: ['Core i7 processor', 'GeForce RTX 4060 8 GB', '16 GB RAM, 165 Hz display'] },
        { id: 'legion-5', name: 'Lenovo Legion 5', category: 'laptops', type: 'Gaming laptop', price: 58500, image: 'https://cdn.x-kom.pl/i/setup/images/prod/big/product-new-big%2C%2C2021/10/pr_2021_10_14_8_44_40_209_00.jpg',
          specs: ['Ryzen 7 processor', 'GeForce RTX 4060 8 GB', '16 GB RAM, 144 Hz display'] },
        { id: 'xps-15', name: 'Dell XPS 15', category: 'laptops', type: 'Creator laptop', price: 79000, image: 'https://product.hstatic.net/200000577237/product/dell-xps-15-9520-2022-h2_afa2bf35ef624b8db78e677706418f0b_master.jpeg',
          specs: ['Core i7 processor', 'GeForce RTX 4050 6 GB', '32 GB RAM, OLED display'] },

        // Monitors
        { id: 'ultragear-27', name: 'LG UltraGear 27"', category: 'monitors', type: 'Gaming monitor', price: 13500, image: 'https://media.us.lg.com/transform/ecomm-PDPGalleryThumbnail-350x350/0d1e62da-95ec-40e6-b2a3-0ef94b03aea3/md08000370-Z-01-jpg',
          specs: ['27 in QHD (2560×1440)', '165 Hz, 1 ms response', 'IPS panel'] },
        { id: 'odyssey-g7-32', name: 'Samsung Odyssey G7 32"', category: 'monitors', type: 'Gaming monitor', price: 22000, image: 'https://m.media-amazon.com/images/I/816plc018HL._AC_SX679_.jpg',
          specs: ['32 in QHD curved', '240 Hz, 1 ms response', 'G-Sync and FreeSync'] },
        { id: 'ultrasharp-27-4k', name: 'Dell UltraSharp 27" 4K', category: 'monitors', type: 'Pro monitor', price: 19500, image: 'https://cdn1.technopark.ru/technopark/photos_resized/product/1000_1000/750313/1_750313.jpg?timestamp=2024-07-25_19-54-29',
          specs: ['27 in 4K (3840×2160)', 'IPS Black panel', 'USB-C with 90 W charging'] },

        // Components
        { id: 'rtx-4070-super', name: 'GeForce RTX 4070 Super', category: 'components', type: 'Graphics card', price: 38000, image: 'https://images.forbesjapan.com/media/article/68642/images/main_image_4a1ba940f67d0da015543b676590f08763e6bfe2.jpg?w=800',
          specs: ['12 GB GDDR6X', 'Ray tracing and DLSS 3', '1440p and light 4K gaming'] },
        { id: 'rx-7800-xt', name: 'Radeon RX 7800 XT', category: 'components', type: 'Graphics card', price: 33500, image: 'https://media.cdn.sapphiretech.com.cn/-/media/sites/sapphire/pim/product-images/11330_02_7800xt_pulse_16gddr6_dual-fan/rx7800xt_pulse_full_box_card_amd_374x265.ashx?v=3f4a63c04f6b4fb7b844fe636be7ea42',
          specs: ['16 GB GDDR6', 'Ray tracing and FSR 3', 'Strong 1440p performance'] },
        { id: 'rtx-4060', name: 'GeForce RTX 4060', category: 'components', type: 'Graphics card', price: 20500, image: 'https://www.pny.com/productimages/6EB0942C-A195-420F-A3A2-B00600FB8234/images/PNY-RTX-4060-8GB-VERTO-Dual-Fan-ra-logo.png',
          specs: ['8 GB GDDR6', 'DLSS 3 support', 'Built for 1080p gaming'] },
        { id: 'ryzen-7-7800x3d', name: 'Ryzen 7 7800X3D', category: 'components', type: 'Processor', price: 17500, image: 'https://cdnbase.comfy.ua/media/catalog/product/1/_/1_270_25.jpg',
          specs: ['8 cores, 16 threads', '3D V-Cache for gaming', 'AM5 socket'] },
        { id: 'core-i7-14700k', name: 'Core i7-14700K', category: 'components', type: 'Processor', price: 18500, image: 'https://ecommerce.datablitz.com.ph/cdn/shop/files/g5sa4g5sda4g_800x.jpg?v=1774252541',
          specs: ['20 cores, 28 threads', 'Unlocked for overclocking', 'LGA 1700 socket'] },
        { id: 'ddr5-32gb-kit', name: 'DDR5 32 GB Kit (2×16 GB)', category: 'components', type: 'Memory', price: 6500, image: 'https://48y9ftle.cdn.imgeng.in/katalozi/slike/velike/124031-2f0e9041-bd34-4c2c-a6e9-8097463c0c26.jpg?preset=dvn1',
          specs: ['6000 MHz', 'EXPO and XMP profiles', 'Low-profile heatspreader'] },
        { id: 'nvme-2tb', name: 'NVMe SSD 2 TB', category: 'components', type: 'Storage', price: 9800, image: 'https://media2.nbb-cdn.de/images/products/SNDK_WDB_SN850X-non-heatsink_prod-img_Front_HR_3000x3000_2TB_141b.jpg',
          specs: ['PCIe 4.0 x4', 'Up to 7,000 MB/s reads', 'Heatsink-ready'] },
        { id: 'aio-360', name: '360 mm AIO Liquid Cooler', category: 'components', type: 'Cooling', price: 5900, image: 'https://www.jonsbo.com/UploadFiles/20263475642.webp',
          specs: ['Three 120 mm PWM fans', 'Fits Intel and AMD sockets', 'Quiet pump'] },

        // Accessories
        { id: 'wireless-mouse', name: 'Pro Wireless Mouse', category: 'accessories', type: 'Mouse', price: 6200, image: 'https://c1.neweggimages.com/productimage/nb640/26-714-001-01.jpg',
          specs: ['Under 65 g', '32,000 DPI sensor', 'Up to 95 hours battery'] },
        { id: 'mechanical-keyboard-75', name: '75% Mechanical Keyboard', category: 'accessories', type: 'Keyboard', price: 7800, image: 'https://www.pbtech.co.nz/imgprod/K/E/KEYGLO1001.jpg?h=3359134876',
          specs: ['Hot-swappable switches', 'Per-key RGB', 'Aluminium case'] },
        { id: 'surround-headset', name: 'Surround Gaming Headset', category: 'accessories', type: 'Headset', price: 3900, image: 'https://images.fravega.com/f1000/8e40a523b9fdaad4cd7656a9aeca7122.jpg',
          specs: ['Spatial audio', 'Detachable noise-cancelling mic', 'Memory-foam ear cups'] }
    ];

    module.exports = PRODUCTS;