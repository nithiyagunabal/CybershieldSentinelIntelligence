import { IoTDevice, SecurityEvent, ThreatLevel, DeviceStatus } from './types';
import React from 'react';
import { Camera, Smartphone, Cpu, Activity, Shield, Thermometer, Wifi } from 'lucide-react';

export const INITIAL_DEVICES: IoTDevice[] = [
  // 10 Normal Nodes (ONLINE)
  { id: 'iot-001', name: 'Smart Bulb A1', type: 'Appliance', ip: '192.168.1.10', status: DeviceStatus.ONLINE, lastSeen: 'Just now', trafficLoad: 2, anomalyScore: 0 },
  { id: 'iot-002', name: 'Smart Bulb A2', type: 'Appliance', ip: '192.168.1.11', status: DeviceStatus.ONLINE, lastSeen: 'Just now', trafficLoad: 2, anomalyScore: 0 },
  { id: 'iot-003', name: 'Smart Plug P1', type: 'Appliance', ip: '192.168.1.12', status: DeviceStatus.ONLINE, lastSeen: 'Just now', trafficLoad: 1, anomalyScore: 0 },
  { id: 'iot-004', name: 'Smart Plug P2', type: 'Appliance', ip: '192.168.1.13', status: DeviceStatus.ONLINE, lastSeen: 'Just now', trafficLoad: 1, anomalyScore: 0 },
  { id: 'iot-005', name: 'Temp Sensor T1', type: 'Sensor', ip: '192.168.1.20', status: DeviceStatus.ONLINE, lastSeen: 'Just now', trafficLoad: 5, anomalyScore: 2 },
  { id: 'iot-006', name: 'Temp Sensor T2', type: 'Sensor', ip: '192.168.1.21', status: DeviceStatus.ONLINE, lastSeen: 'Just now', trafficLoad: 5, anomalyScore: 1 },
  { id: 'iot-007', name: 'Humidity Sensor H1', type: 'Sensor', ip: '192.168.1.22', status: DeviceStatus.ONLINE, lastSeen: 'Just now', trafficLoad: 4, anomalyScore: 0 },
  { id: 'iot-008', name: 'Smart Speaker S1', type: 'Appliance', ip: '192.168.1.30', status: DeviceStatus.ONLINE, lastSeen: 'Just now', trafficLoad: 15, anomalyScore: 5 },
  { id: 'iot-009', name: 'Smart Lock L1', type: 'Security', ip: '192.168.1.40', status: DeviceStatus.ONLINE, lastSeen: 'Just now', trafficLoad: 3, anomalyScore: 0 },
  { id: 'iot-010', name: 'Smart Lock L2', type: 'Security', ip: '192.168.1.41', status: DeviceStatus.ONLINE, lastSeen: 'Just now', trafficLoad: 3, anomalyScore: 0 },

  // 7 Threat Nodes (SUSPICIOUS or MALICIOUS)
  { id: 'iot-cam-001', name: 'Front Gate Camera', type: 'Camera', ip: '192.168.1.101', status: DeviceStatus.ATTACKED, lastSeen: 'Just now', trafficLoad: 92, anomalyScore: 88 },
  { id: 'iot-cam-002', name: 'Backyard Camera', type: 'Camera', ip: '192.168.1.102', status: DeviceStatus.ATTACKED, lastSeen: 'Just now', trafficLoad: 85, anomalyScore: 75 },
  { id: 'iot-sen-003', name: 'Motion Sensor Hall', type: 'Sensor', ip: '192.168.1.103', status: DeviceStatus.SUSPICIOUS, lastSeen: 'Just now', trafficLoad: 45, anomalyScore: 42 },
  { id: 'iot-sen-004', name: 'Motion Sensor Kitchen', type: 'Sensor', ip: '192.168.1.104', status: DeviceStatus.SUSPICIOUS, lastSeen: 'Just now', trafficLoad: 48, anomalyScore: 45 },
  { id: 'iot-hvac-031', name: 'Master HVAC', type: 'Appliance', ip: '192.168.1.105', status: DeviceStatus.ATTACKED, lastSeen: 'Just now', trafficLoad: 78, anomalyScore: 92 },
  { id: 'iot-lock-112', name: 'Main Entrance Lock', type: 'Security', ip: '192.168.1.106', status: DeviceStatus.ATTACKED, lastSeen: 'Just now', trafficLoad: 65, anomalyScore: 81 },
  { id: 'iot-spk-022', name: 'Living Room Speaker', type: 'Appliance', ip: '192.168.1.107', status: DeviceStatus.SUSPICIOUS, lastSeen: 'Just now', trafficLoad: 55, anomalyScore: 52 }
];

export const INITIAL_EVENTS: SecurityEvent[] = [
  {
    id: 'evt-001',
    timestamp: '19:40:00',
    deviceId: 'iot-cam-001',
    deviceName: 'Front Gate Camera',
    eventType: 'DDoS Attack Pattern',
    severity: ThreatLevel.CRITICAL,
    description: 'L1 Isolation Forest detected extreme traffic volume. L2 Random Forest confirmed DDoS signature.',
    payload: 'Outbound: 1.2GB/s, Source: 192.168.1.101',
    status: 'PENDING'
  },
  {
    id: 'evt-002',
    timestamp: '19:41:00',
    deviceId: 'iot-hvac-031',
    deviceName: 'Master HVAC',
    eventType: 'Remote Code Execution',
    severity: ThreatLevel.CRITICAL,
    description: 'L1 detected non-standard port activity. L2 confirmed RCE attempt via buffer overflow.',
    payload: 'Port: 8080, Buffer: 0x41414141...',
    status: 'PENDING'
  },
  {
    id: 'evt-003',
    timestamp: '19:42:00',
    deviceId: 'iot-lock-112',
    deviceName: 'Main Entrance Lock',
    eventType: 'Brute Force Attempt',
    severity: ThreatLevel.HIGH,
    description: 'L1 detected high-frequency auth failures. L2 confirmed brute force pattern.',
    payload: 'Attempts: 150/min, Protocol: HTTPS',
    status: 'PENDING'
  },
  {
    id: 'evt-004',
    timestamp: '19:42:10',
    deviceId: 'iot-cam-002',
    deviceName: 'Backyard Camera',
    eventType: 'Data Exfiltration',
    severity: ThreatLevel.HIGH,
    description: 'L1 detected unusual outbound destination. L2 confirmed exfiltration behavior.',
    payload: 'Dest: 203.0.113.45, Protocol: UDP',
    status: 'PENDING'
  }
];

export const DEVICE_TYPE_ICONS: Record<string, React.ReactNode> = {
  'Camera': <Camera size={18} />,
  'Sensor': <Thermometer size={18} />,
  'Appliance': <Wifi size={18} />,
  'Security': <Shield size={18} />,
  'Standard': <Cpu size={18} />
};
