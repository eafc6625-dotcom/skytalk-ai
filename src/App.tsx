import React, { useState, useEffect } from 'react';
import { 
  Compass, 
  LayoutDashboard, 
  Settings as SettingsIcon, 
  Map, 
  Rocket, 
  ArrowLeftRight, 
  Activity, 
  Clock,
  Radio,
  Wifi,
  Volume2
} from 'lucide-react';
import { Tab, FlightScenario, Airport, FlightLogEntry } from './types';
import Dashboard from './components/Dashboard';
import Simulator from './components/Simulator';
import Maps from './components/Maps';
import Settings from './components/Settings';
import Publish from './components/Publish';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [activeScenario, setActiveScenario] = useState<FlightScenario>('initialization');
  
  // Audio state
  const [cabinNoise, setCabinNoise] = useState<number>(15);
  const [accent, setAccent] = useState<'US' | 'UK' | 'ES'>('US');
  const [phraseologyStd, setPhraseologyStd] = useState<'OACI' | 'FAA'>('OACI');

  // Interactive cockpit radios
  const [com1Active, setCom1Active] = useState('118.70');
  const [com1Standby, setCom1Standby] = useState('121.50');

  // UTC clock state updating every second
  const [zuluTime, setZuluTime] = useState('');

  // Loaded airports starting database (ICAO)
  const [airports, setAirports] = useState<Airport[]>([
    {
      icao: 'MMMX',
      name: 'MÉXICO CITY INTL AIRPORT',
      runways: 2,
      rules: 'IFR',
      elevation: 7316,
      length: 12795,
      freqAtis: '127.65',
      freqApp: '121.90',
      freqTwr: '118.50'
    },
    {
      icao: 'KSEA',
      name: 'SEATTLE-TACOMA INTL AIRPORT',
      runways: 3,
      rules: 'IFR',
      elevation: 433,
      length: 11900,
      freqAtis: '118.00',
      freqApp: '120.40',
      freqTwr: '119.90'
    },
    {
      icao: 'LEMD',
      name: 'MADRID ADOLFO SUÁREZ BARAJAS',
      runways: 4,
      rules: 'IFR',
      elevation: 1998,
      length: 14350,
      freqAtis: '118.25',
      freqApp: '134.50',
      freqTwr: '120.15'
    },
    {
      icao: 'KSFO',
      name: 'SAN FRANCISCO INTL AIRPORT',
      runways: 4,
      rules: 'IFR',
      elevation: 13,
      length: 11870,
      freqAtis: '113.70',
      freqApp: '134.50',
      freqTwr: '120.50'
    }
  ]);

  // Log entries
  const [flightLogs, setFlightLogs] = useState<FlightLogEntry[]>([
    { airport: 'LEMD', type: 'STANDARD DEP BRIEFING', score: 92, date: '2026-05-18' },
    { airport: 'KLAX', type: 'TOWER CLEARANCE DIAL', score: 78, date: '2026-05-19' },
    { airport: 'MMMX', type: 'METAR DECODER QUIZ', score: 85, date: '2026-05-20' }
  ]);

  // Handle addition of airport
  const handleAddAirport = (newAirport: Airport) => {
    setAirports(prev => [newAirport, ...prev]);
  };

  // Add flight log
  const handleAddLog = (entry: { airport: string, type: string, score: number }) => {
    const d = new Date().toISOString().split('T')[0];
    setFlightLogs(prev => [
      { airport: entry.airport, type: entry.type, score: entry.score, date: d },
      ...prev
    ]);
  };

  // Switch frequencies
  const swapCom1Frequencies = () => {
    const temp = com1Active;
    setCom1Active(com1Standby);
    setCom1Standby(temp);
    
    // Play beep sound if synthesized
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance("Frequency flipped");
      utterance.volume = 0.3;
      utterance.rate = 2.0;
      window.speechSynthesis.speak(utterance);
    }
  };

  // Scenario selection & tab navigation redirect
  const handleDirectLaunchScenario = (scen: FlightScenario) => {
    setActiveScenario(scen);
    setActiveTab('simulator');
  };

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const h = String(now.getUTCHours()).padStart(2, '0');
      const m = String(now.getUTCMinutes()).padStart(2, '0');
      const s = String(now.getUTCSeconds()).padStart(2, '0');
      setZuluTime(`${h}:${m}:${s} Z`);
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#080f16] flex flex-col relative pb-20 justify-between select-none">
      
      {/* Dynamic Cockpit Header Frame */}
      <header className="bg-[#161c24] border-b border-[#45474b]/40 py-3.5 px-4 md:px-6 flex flex-col sm:flex-row justify-between items-center gap-4. shadow-xl relative z-30">
        
        {/* Title logo and active indicators */}
        <div className="flex items-center gap-3">
          <div className="w-2.5 h-2.5 rounded-full bg-[#00e475] animate-ping" />
          <div>
            <h1 className="text-sm font-bold tracking-[0.2em] font-mono text-[#dde3ee] uppercase">
              SkyTalk AI <span className="text-[#ffd393] text-xs font-normal">// COCKPIT v2.4</span>
            </h1>
            <span className="text-[9px] font-mono tracking-widest text-[#909095] uppercase mt-0.5 block">
              Automated ATC Radio Trainer
            </span>
          </div>
        </div>

        {/* Active frequencies flip interface */}
        <div className="bg-[#080f16] border border-[#2f353e] rounded-lg px-4 py-1.5 flex items-center gap-4 shadow-inner">
          <div className="flex flex-col text-right font-mono text-[9px] text-[#909095]">
            <span className="uppercase">COM1 RADIO</span>
            <span className="text-xs font-bold text-[#00e475]">{com1Active} MHz</span>
          </div>

          <button 
            onClick={swapCom1Frequencies}
            className="p-1 rounded bg-[#2f353e]/60 border border-[#45474b]/45 text-[#c4c6cf] hover:text-[#ffd393] hover:border-[#ffd393] transition-colors cursor-pointer active:scale-95"
            title="FLIP STANDBY/ACTIVE FREQ"
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
          </button>

          <div className="flex flex-col font-mono text-[9px] text-[#909095]">
            <span className="uppercase">COM1 STBY</span>
            <span className="text-xs font-bold text-[#ffd393]">{com1Standby} MHz</span>
          </div>
        </div>

        {/* Telemetry diagnostics stats line indicators */}
        <div className="flex items-center gap-5 font-mono text-[10px] text-[#909095]">
          <div className="flex items-center gap-2">
            <Clock className="w-4 h-4 text-[#ffd393]" />
            <span className="text-sm font-bold text-[#dde3ee]">{zuluTime || '00:00:00 Z'}</span>
          </div>
          <div className="hidden sm:flex items-center gap-1.5 bg-[#2f353e]/40 border border-[#45474b]/30 rounded px-2.5 py-1">
            <Wifi className="w-3.5 h-3.5 text-[#00e475]" />
            <span className="text-[#dde3ee] font-bold">LINK_OK</span>
          </div>
        </div>

      </header>

      {/* Primary Dashboard Area Content Row */}
      <main className="flex-grow p-4 md:p-6 overflow-x-hidden flex flex-col gap-6 relative z-10">
        {activeTab === 'dashboard' && (
          <Dashboard 
            onNavigateTab={setActiveTab} 
            onLaunchScenario={handleDirectLaunchScenario} 
            flightLogs={flightLogs} 
          />
        )}
        {activeTab === 'simulator' && (
          <Simulator 
            scenarios={['initialization', 'metar', 'ramp', 'taxi', 'tower', 'fuel']} 
            activeScenario={activeScenario} 
            onSelectScenario={setActiveScenario}
            airports={airports}
            accent={accent}
            phraseologyStd={phraseologyStd}
            onAddLog={handleAddLog}
          />
        )}
        {activeTab === 'maps' && (
          <Maps />
        )}
        {activeTab === 'settings' && (
          <Settings 
            airports={airports}
            onAddAirport={handleAddAirport}
            accent={accent}
            onChangeAccent={setAccent}
            cabinNoise={cabinNoise}
            onChangeCabinNoise={setCabinNoise}
            phraseologyStd={phraseologyStd}
            onChangePhraseologyStd={setPhraseologyStd}
          />
        )}
        {activeTab === 'publish' && (
          <Publish />
        )}
      </main>

      {/* Tactical Bottom Sticky Tab-Bar View */}
      <footer className="fixed bottom-0 left-0 right-0 h-16 bg-[#161c24]/95 backdrop-blur-md border-t border-[#45474b]/30 flex items-center justify-around z-40 px-4">
        
        {/* Dashboard Tab */}
        <button 
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-all ${activeTab === 'dashboard' ? 'text-[#00e475] scale-102 font-bold' : 'text-[#909095] hover:text-[#c4c6cf]'}`}
        >
          <LayoutDashboard className="w-5 h-5" />
          <span className="font-mono text-[9px] uppercase tracking-wider">Dashboard</span>
        </button>

        {/* Simulator Tab */}
        <button 
          onClick={() => setActiveTab('simulator')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-all ${activeTab === 'simulator' ? 'text-[#00e475] scale-102 font-bold' : 'text-[#909095] hover:text-[#c4c6cf]'}`}
        >
          <Radio className="w-5 h-5 animate-pulse" style={{ animationDuration: '3s' }} />
          <span className="font-mono text-[9px] uppercase tracking-wider">Simulator</span>
        </button>

        {/* Charts Navigation Radar Map */}
        <button 
          onClick={() => setActiveTab('maps')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-all ${activeTab === 'maps' ? 'text-[#00e475] scale-102 font-bold' : 'text-[#909095] hover:text-[#c4c6cf]'}`}
        >
          <Map className="w-5 h-5" />
          <span className="font-mono text-[9px] uppercase tracking-wider">Charts</span>
        </button>

        {/* Database & Configurations Tab */}
        <button 
          onClick={() => setActiveTab('settings')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-all ${activeTab === 'settings' ? 'text-[#00e475] scale-102 font-bold' : 'text-[#909095] hover:text-[#c4c6cf]'}`}
        >
          <SettingsIcon className="w-5 h-5" />
          <span className="font-mono text-[9px] uppercase tracking-wider">Settings</span>
        </button>

        {/* Preflight Setup & App Pitch Publisher view */}
        <button 
          onClick={() => setActiveTab('publish')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-all ${activeTab === 'publish' ? 'text-[#00e475] scale-102 font-bold' : 'text-[#909095] hover:text-[#c4c6cf]'}`}
        >
          <Rocket className="w-5 h-5" />
          <span className="font-mono text-[9px] uppercase tracking-wider">Publish</span>
        </button>

      </footer>

    </div>
  );
}
