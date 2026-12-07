import { Type } from "@google/genai";

export enum ThreatLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export enum DeviceStatus {
  ONLINE = 'ONLINE', // Normal
  OFFLINE = 'OFFLINE',
  SUSPICIOUS = 'SUSPICIOUS', // Anomaly + Normal
  ATTACKED = 'MALICIOUS' // Anomaly + Malicious
}

export interface IoTDevice {
  id: string;
  name: string;
  type: string;
  ip: string;
  status: DeviceStatus;
  lastSeen: string;
  trafficLoad: number; // 0-100
  anomalyScore: number; // 0-100
}

export interface SecurityEvent {
  id: string;
  timestamp: string;
  deviceId: string;
  deviceName: string;
  eventType: string;
  severity: ThreatLevel;
  description: string;
  payload: string;
  status: 'PENDING' | 'MITIGATED' | 'IGNORED';
}

export interface AIAnalysis {
  threatClassification: 'Normal' | 'Suspicious' | 'Malicious';
  confidence: number;
  explanation: string;
  mitigationSteps: string[];
}

export interface HybridThreat {
  deviceId: string;
  type: string;
  l1_isolation_forest: 'Normal' | 'Anomaly';
  l2_random_forest: 'Normal' | 'Suspicious' | 'Malicious';
  probability: string;
  description: string;
  trafficRate?: number;
  cpuUsage?: number;
}

export interface BulkPredictionResult {
  summary: string;
  riskScore: number;
  batchCount: number;
  predictedThreats: HybridThreat[];
  recommendedActions: string[];
  rawDecisionJson: string;
}
