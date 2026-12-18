// data that entry to mongoDB

const PRODUCTS = [
        // Gaming PCs
        { id: 'zone-starter-1080p', name: 'Zone Starter 1080p', category: 'gaming-pcs', type: 'Gaming PC', price: 42500, image: '/pics/products/zone-starter-1080p.jpg',
          specs: ['Ryzen 5 7600 processor', 'GeForce RTX 4060 8 GB', '16 GB DDR5, 1 TB NVMe SSD'] },
        { id: 'zone-pro-1440p', name: 'Zone Pro 1440p', category: 'gaming-pcs', type: 'Gaming PC', price: 78000, image: '/pics/products/zone-pro-1440p.jpg',
          specs: ['Core i7-14700F processor', 'GeForce RTX 4070 Super 12 GB', '32 GB DDR5, 2 TB NVMe SSD'] },
        { id: 'zone-ultra-4k', name: 'Zone Ultra 4K', category: 'gaming-pcs', type: 'Gaming PC', price: 165000, image: '/pics/products/zone-ultra-4k.jpg',
          specs: ['Ryzen 9 7950X3D processor', 'GeForce RTX 4090 24 GB', '64 GB DDR5, 360 mm liquid cooling'] },

        // Laptops
        { id: 'rog-strix-g16', name: 'ASUS ROG Strix G16', category: 'laptops', type: 'Gaming laptop', price: 62000, image: '/pics/products/rog-strix-g16.png',
          specs: ['Core i7 processor', 'GeForce RTX 4060 8 GB', '16 GB RAM, 165 Hz display'] },
        { id: 'legion-5', name: 'Lenovo Legion 5', category: 'laptops', type: 'Gaming laptop', price: 58500, image: '/pics/products/legion-5.webp',
          specs: ['Ryzen 7 processor', 'GeForce RTX 4060 8 GB', '16 GB RAM, 144 Hz display'] },
        { id: 'xps-15', name: 'Dell XPS 15', category: 'laptops', type: 'Creator laptop', price: 79000, image: '/pics/products/xps-15.webp',
          specs: ['Core i7 processor', 'GeForce RTX 4050 6 GB', '32 GB RAM, OLED display'] },

        // Monitors
        { id: 'ultragear-27', name: 'LG UltraGear 27"', category: 'monitors', type: 'Gaming monitor', price: 13500, image: '/pics/products/ultragear-27.jpg',
          specs: ['27 in QHD (2560×1440)', '165 Hz, 1 ms response', 'IPS panel'] },
        { id: 'odyssey-g7-32', name: 'Samsung Odyssey G7 32"', category: 'monitors', type: 'Gaming monitor', price: 22000, image: '/pics/products/odyssey-g7-32.jpg',
          specs: ['32 in QHD curved', '240 Hz, 1 ms response', 'G-Sync and FreeSync'] },
        { id: 'ultrasharp-27-4k', name: 'Dell UltraSharp 27" 4K', category: 'monitors', type: 'Pro monitor', price: 19500, image: '/pics/products/ultrasharp-27-4k.jpg',
          specs: ['27 in 4K (3840×2160)', 'IPS Black panel', 'USB-C with 90 W charging'] },

        // Components
        { id: 'rtx-4070-super', name: 'GeForce RTX 4070 Super', category: 'components', type: 'Graphics card', price: 38000, image: '/pics/products/rtx-4070-super.webp',
          specs: ['12 GB GDDR6X', 'Ray tracing and DLSS 3', '1440p and light 4K gaming'] },
        { id: 'rx-7800-xt', name: 'Radeon RX 7800 XT', category: 'components', type: 'Graphics card', price: 33500, image: '/pics/products/rx-7800-xt.png',
          specs: ['16 GB GDDR6', 'Ray tracing and FSR 3', 'Strong 1440p performance'] },
        { id: 'rtx-4060', name: 'GeForce RTX 4060', category: 'components', type: 'Graphics card', price: 20500, image: '/pics/products/rtx-4060.png',
          specs: ['8 GB GDDR6', 'DLSS 3 support', 'Built for 1080p gaming'] },
        { id: 'ryzen-7-7800x3d', name: 'Ryzen 7 7800X3D', category: 'components', type: 'Processor', price: 17500, image: '/pics/products/ryzen-7-7800x3d.jpg',
          specs: ['8 cores, 16 threads', '3D V-Cache for gaming', 'AM5 socket'] },
        { id: 'core-i7-14700k', name: 'Core i7-14700K', category: 'components', type: 'Processor', price: 18500, image: '/pics/products/core-i7-14700k.jpg',
          specs: ['20 cores, 28 threads', 'Unlocked for overclocking', 'LGA 1700 socket'] },
        { id: 'ddr5-32gb-kit', name: 'DDR5 32 GB Kit (2×16 GB)', category: 'components', type: 'Memory', price: 6500, image: '/pics/products/ddr5-32gb-kit.webp',
          specs: ['6000 MHz', 'EXPO and XMP profiles', 'Low-profile heatspreader'] },
        { id: 'nvme-2tb', name: 'NVMe SSD 2 TB', category: 'components', type: 'Storage', price: 9800, image: '/pics/products/nvme-2tb.jpg',
          specs: ['PCIe 4.0 x4', 'Up to 7,000 MB/s reads', 'Heatsink-ready'] },
        { id: 'aio-360', name: '360 mm AIO Liquid Cooler', category: 'components', type: 'Cooling', price: 5900, image: '/pics/products/aio-360.webp',
          specs: ['Three 120 mm PWM fans', 'Fits Intel and AMD sockets', 'Quiet pump'] },

        // Accessories
        { id: 'wireless-mouse', name: 'Pro Wireless Mouse', category: 'accessories', type: 'Mouse', price: 6200, image: '/pics/products/wireless-mouse.webp',
          specs: ['Under 65 g', '32,000 DPI sensor', 'Up to 95 hours battery'] },
        { id: 'mechanical-keyboard-75', name: '75% Mechanical Keyboard', category: 'accessories', type: 'Keyboard', price: 7800, image: '/pics/products/mechanical-keyboard-75.jpg',
          specs: ['Hot-swappable switches', 'Per-key RGB', 'Aluminium case'] },
        { id: 'surround-headset', name: 'Surround Gaming Headset', category: 'accessories', type: 'Headset', price: 3900, image: '/pics/products/surround-headset.jpg',
          specs: ['Spatial audio', 'Detachable noise-cancelling mic', 'Memory-foam ear cups'] }
    ];

    module.exports = PRODUCTS;