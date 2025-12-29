import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css'; // ไฟล์สำหรับตกแต่ง CSS

function App() {
    const [devices, setDevices] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // ฟังก์ชันสำหรับดึงข้อมูลสถานะอุปกรณ์
    const fetchDeviceStatus = async () => {
        try {
            setLoading(true);
            // เรียก API ที่เราสร้างไว้ใน Backend
            const response = await axios.get('http://localhost:3001/api/status');
            setDevices(response.data);
            setError(null);
        } catch (err) {
            console.error("Failed to fetch status:", err);
            setError("ไม่สามารถเชื่อมต่อกับ Backend ได้ กรุณาตรวจสอบว่า Server ทำงานอยู่หรือไม่");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchDeviceStatus(); // เรียกครั้งแรกเมื่อ Component โหลดเสร็จ

        // ตั้งค่าให้ดึงข้อมูลใหม่ทุกๆ 5 วินาที (5000 มิลลิวินาที)
        const intervalId = setInterval(fetchDeviceStatus, 5000);

        // Cleanup function: จะถูกเรียกเมื่อ Component ถูก unmount
        // เพื่อยกเลิกการเรียกซ้ำ ป้องกัน Memory Leak
        return () => clearInterval(intervalId);
    }, []); // empty dependency array หมายถึงให้ useEffect รันแค่ครั้งเดียวตอนเริ่มต้น

    return (
        <div className="container">
            <h1>📊 Network Device Status Monitor</h1>
            {error && <p className="error-message">{error}</p>}
            {loading && devices.length === 0 && <p>Loading data...</p>}
            <div className="device-list">
                {devices.map((device) => (
                    <div key={device.host} className={`device-card ${device.status.toLowerCase()}`}>
                        <h2>{device.name}</h2>
                        <p>{device.host}</p>
                        <div className="status-info">
                            <span className="status-text">{device.status}</span>
                            <span className={`status-indicator ${device.status.toLowerCase()}`}></span>
                        </div>
                        {device.status === 'Online' && <p className="latency">Latency: {device.latency}</p>}
                    </div>
                ))}
            </div>
             <button onClick={fetchDeviceStatus} disabled={loading}>
                {loading ? 'Refreshing...' : 'Refresh Now'}
            </button>
        </div>
    );
}

export default App;