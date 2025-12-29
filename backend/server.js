const express = require('express');
const ping = require('ping');
const cors = require('cors');

const app = express();
const PORT = 3001; // กำหนด Port สำหรับ Backend

app.use(cors()); // อนุญาต Cross-Origin Resource Sharing

// รายชื่ออุปกรณ์ที่ต้องการตรวจสอบ
const devices = [
    { name: 'Google DNS', host: '8.8.8.8' },
    { name: 'Router', host: '192.168.1.1' },
    { name: 'Localhost', host: '127.0.0.1' },
    { name: 'Unknown Host', host: '192.168.1.99' } // ตัวอย่างอุปกรณ์ที่อาจจะ Offline
];

// สร้าง API Endpoint /api/status
app.get('/api/status', async (req, res) => {
    console.log('Received request for device status...');

    // ใช้ Promise.all เพื่อให้ ping อุปกรณ์ทั้งหมดพร้อมๆ กัน
    const statusPromises = devices.map(device =>
        ping.promise.probe(device.host).then(response => ({
            name: device.name,
            host: response.host,
            status: response.alive ? 'Online' : 'Offline',
            latency: response.alive ? `${response.time} ms` : 'N/A'
        }))
    );

    try {
        const results = await Promise.all(statusPromises);
        res.json(results);
    } catch (error) {
        console.error('Error pinging devices:', error);
        res.status(500).json({ error: 'Failed to get device statuses' });
    }
});

app.listen(PORT, () => {
    console.log(`Backend server is running on http://localhost:${PORT}`);
});