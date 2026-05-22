export type Tab = 'dashboard' | 'simulator' | 'maps' | 'settings' | 'publish';

export type FlightScenario = 'initialization' | 'metar' | 'ramp' | 'taxi' | 'tower' | 'fuel';

export interface FlightLogEntry {
  airport: string;
  type: string;
  score: number;
  date: string;
}

export interface Airport {
  icao: string;
  name: string;
  runways: number;
  rules: 'VFR' | 'IFR';
  elevation: number;
  length: number;
  freqAtis: string;
  freqApp: string;
  freqTwr: string;
  imageUrl?: string;
}

export interface ATCMessage {
  sender: 'TWR' | 'YOU' | 'AI' | 'GND';
  text: string;
  timestamp: string;
}
