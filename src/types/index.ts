import type { Timestamp } from 'firebase/firestore';

export type UserProfile = {
  uid: string;
  email: string | null;
  name: string | null;
  role: 'admin' | 'viewer';
  lastLogin: Timestamp;
};

export type VpnProtocol = 'OpenVPN' | 'WireGuard' | 'IKEv2';

export type VpnSession = {
  id: string;
  userId: string;
  protocol: VpnProtocol;
  latency: number;
  threat_score: number;
  startTime: Timestamp;
};

export type ProtocolSwitchLog = {
  id: string;
  sessionId: string;
  selectedProtocol: VpnProtocol;
  reason: {
    threat_score: number;
    latency: number;
  };
  time: Timestamp;
};

export type ThreatLog = {
  id: string;
  type: string;
  message: string;
  severity: number;
  time: Timestamp;
};
