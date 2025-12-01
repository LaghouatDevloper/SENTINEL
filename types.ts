export enum SecurityModule {
  DASHBOARD = 'DASHBOARD',
  VEHICLE_TRACKING = 'VEHICLE_TRACKING',
  FAKE_RECOGNITION = 'FAKE_RECOGNITION',
  SUSPICIOUS_OBJECT = 'SUSPICIOUS_OBJECT',
  BORDER_SECURITY = 'BORDER_SECURITY',
  CROWD_COUNTING = 'CROWD_COUNTING',
}

export enum ThreatLevel {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL',
}

export interface DetectedEntity {
  id: string;
  type: string;
  confidence: number;
  details: string;
  coordinates?: { x: number; y: number }; // Simplified normalized coordinates
}

export interface AnalysisResult {
  timestamp: string;
  module: SecurityModule;
  threatLevel: ThreatLevel;
  summary: string;
  entities: DetectedEntity[];
  count: number;
  recommendation: string;
}

export interface LogEntry {
  id: string;
  timestamp: Date;
  module: SecurityModule;
  message: string;
  level: ThreatLevel;
}