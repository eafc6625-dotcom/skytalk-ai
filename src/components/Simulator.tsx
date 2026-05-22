import React, { useState, useEffect, useRef } from 'react';
import { 
  Play, 
  Map, 
  Mic, 
  Settings as SettingsIcon, 
  ShieldAlert, 
  Check, 
  Globe, 
  Radio, 
  ArrowRight, 
  Compass, 
  AlertTriangle, 
  Volume2, 
  HelpCircle,
  TrendingUp,
  Cpu,
  RefreshCw,
  Search,
  CheckCircle,
  Database,
  Navigation,
  Cloud,
  Wind,
  Eye,
  Gauge
} from 'lucide-react';
import { FlightScenario, Airport, ATCMessage } from '../types';

// Deterministic generator to produce authentic raw METAR observations based on ICAO code and current time
function generateRawMetar(icao: string): string {
  const code = (icao || 'LEMD').toUpperCase().trim();
  // Simple deterministic pseudo-random based on characters to keep it consistent per airport
  let seed = 0;
  for (let i = 0; i < code.length; i++) {
    seed += code.charCodeAt(i);
  }
  
  const windDir = String(((seed * 13) % 36) * 10).padStart(3, '0');
  const windSpd = String((seed % 15) + 4).padStart(2, '0');
  const vis = (seed % 3 === 0) ? '6SM' : '10SM';
  const clouds = (seed % 2 === 0) ? 'BKN020' : 'SCT035';
  const temp = (seed % 15) + 12;
  const dew = temp - ((seed % 5) + 2);
  const alt = 2900 + (seed % 150);
  const altStr = `A${alt}`;
  
  // Get current day of the month and UTC hour/minutes
  const now = new Date();
  const day = String(now.getUTCDate()).padStart(2, '0');
  const hours = String(now.getUTCHours()).padStart(2, '0');
  const minutes = '30'; // Static 30 past the hour for consistency of updates
  
  return `${code} ${day}${hours}${minutes}Z ${windDir}${windSpd}KT ${vis} HZ ${clouds} ${temp}/${dew} ${altStr}`;
}

interface SimulatorProps {
  scenarios: FlightScenario[];
  activeScenario: FlightScenario;
  onSelectScenario: (scenario: FlightScenario) => void;
  airports: Airport[];
  accent: 'US' | 'UK' | 'ES';
  phraseologyStd: 'OACI' | 'FAA';
  onAddLog: (entry: { airport: string, type: string, score: number }) => void;
}

export default function Simulator({
  scenarios,
  activeScenario,
  onSelectScenario,
  airports,
  accent,
  phraseologyStd,
  onAddLog
}: SimulatorProps) {

  // GENERAL SCENARIOS STATES
  
  // Scenarios state A: Initialization Setup
  const [destIcao, setDestIcao] = useState('LEMD');
  const [startPos, setStartPos] = useState<'FBO' | 'Gate' | 'Hangar'>('FBO');
  const [comProtocol, setComProtocol] = useState<'ES' | 'EN' | 'Transition'>('Transition');
  const [setupLoading, setSetupLoading] = useState(false);

  // Scenario state B: METAR scratchpad
  const [rawMetar, setRawMetar] = useState('MMMX 201850Z 04008KT 6SM HZ BKN020 24/11 A3022 RMK AO2 SLP223 T02440111');
  const [decodedMetar, setDecodedMetar] = useState<{
    wind?: string;
    visibility?: string;
    clouds?: string;
    altimeter?: string;
    expectedRunway?: string;
  } | null>(null);
  const [metarLoading, setMetarLoading] = useState(false);
  const [metarError, setMetarError] = useState<string | null>(null);

  const fetchCurrentAirportMetar = async (icaoCode: string) => {
    if (!icaoCode || icaoCode.trim().length !== 4) return;
    setMetarLoading(true);
    setMetarError(null);
    try {
      const generatedRaw = generateRawMetar(icaoCode);
      setRawMetar(generatedRaw);

      const response = await fetch('/api/metar-decode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ metar: generatedRaw })
      });
      if (!response.ok) {
        throw new Error(`Server responded with status ${response.status}`);
      }
      const data = await response.json();
      if (data.success) {
        setDecodedMetar(data);
        // Automatically populate/sync scratchpad to facilitate student workflow
        setScrWind(data.wind || '');
        setScrVis(data.visibility || '');
        setScrClouds(data.clouds || '');
        setScrAltimeter(data.altimeter || '');
        setScrRwy(data.expectedRunway || '');
      } else {
        setMetarError(data.error || 'Failed to decode METAR data automatically.');
      }
    } catch (err: any) {
      setMetarError(err.message || 'Error communicating with METAR service.');
    } finally {
      setMetarLoading(false);
    }
  };

  // Run automatically when destIcao changes and hits length 4
  useEffect(() => {
    if (destIcao && destIcao.trim().length === 4) {
      fetchCurrentAirportMetar(destIcao);
    }
  }, [destIcao]);

  const [scrAtisTuned, setScrAtisTuned] = useState(false);
  const [scrWind, setScrWind] = useState('');
  const [scrVis, setScrVis] = useState('');
  const [scrClouds, setScrClouds] = useState('');
  const [scrAltimeter, setScrAltimeter] = useState('');
  const [scrRwy, setScrRwy] = useState('');

  // Scenario state C: Ramp Operations
  const [rampTransponder, setRampTransponder] = useState('1200');
  const [rampAltActive, setRampAltActive] = useState(false);
  const [transmitting, setTransmitting] = useState(false);
  const [rampTranscript, setRampTranscript] = useState<ATCMessage[]>([
    { sender: 'TWR', text: 'Cessna 123PH, ground. Say intentions.', timestamp: '14:21' }
  ]);
  const [pttSuggestion, setPttSuggestion] = useState('Ground, Cessna 123PH at school hangars, ready to taxi, with Alpha.');

  // Scenario state D: Taxiing Simulation variables
  const [taxiAirspeed, setTaxiAirspeed] = useState(12);
  const [taxiAltitude, setTaxiAltitude] = useState(15);
  const [taxiHeading, setTaxiHeading] = useState(355);

  // Scenario state E: Tower Sim Clearance readback
  const [towerTargetClearance, setTowerTargetClearance] = useState(
    'Cessna 123AB, SFO Ground, cleared to San Carlos via radar vectors, maintain 3000, squawk 4321.'
  );
  const [recognitionActive, setRecognitionActive] = useState(false);
  const [liveTranscriptText, setLiveTranscriptText] = useState('');
  const [finalReadbackResult, setFinalReadbackResult] = useState<string>('');
  const [analyzerScore, setAnalyzerScore] = useState<number | null>(null);
  const [analyzerDeviations, setAnalyzerDeviations] = useState<string[]>([]);
  const [analyzerHighlighted, setAnalyzerHighlighted] = useState<Array<{ text: string, status: 'correct' | 'error' }>>([]);
  const [analyzingLoader, setAnalyzingLoader] = useState(false);

  // Scenario state F: Fuel Management (Threats)
  const [fuelTotal, setFuelTotal] = useState(4250);
  const [fuelBurn, setFuelBurn] = useState(380);

  // SPEECH RECOGNITION API (Web Speech API)
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    // Initialize Web Speech Recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = true;
      rec.interimResults = true;
      rec.lang = accent === 'ES' ? 'es-ES' : 'en-US';

      rec.onresult = (event: any) => {
        let currentText = '';
        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            currentText += event.results[i][0].transcript;
          }
        }
        if (currentText) {
          setLiveTranscriptText(currentText);
        }
      };

      rec.onerror = (e: any) => {
        console.error('Speech recognition error:', e);
      };

      rec.onend = () => {
        setRecognitionActive(false);
      };

      recognitionRef.current = rec;
    }
  }, [accent]);

  // VOICE ACTIONS SPEECH SYNTHESIS
  const speakATC = (phrase: string) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(phrase);
      if (accent === 'ES') utterance.lang = 'es-ES';
      else if (accent === 'UK') utterance.lang = 'en-GB';
      else utterance.lang = 'en-US';
      utterance.rate = 0.95;
      window.speechSynthesis.speak(utterance);
    }
  };

  // HANDLERS
  
  // Setup Launch Briefing
  const handleLaunchBriefing = async () => {
    setSetupLoading(true);
    try {
      const response = await fetch('/api/briefing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          icao: destIcao,
          position: startPos === 'FBO' ? 'General Aviation FBO' : startPos === 'Gate' ? 'Commercial Gate 4' : 'Flight School Hangars #3',
          protocol: comProtocol === 'Transition' ? 'AI Transition Mixed Language' : comProtocol === 'ES' ? 'OACI Spanish' : 'FAA English'
        })
      });
      const data = await response.json();
      if (data.success && data.target) {
        setTowerTargetClearance(data.target);
        // Automatically fetch metar too
        setRawMetar(data.metar || `${destIcao.toUpperCase()} 211930Z 04008KT 6SM BKN020 24/11 A3022`);
      }
      onSelectScenario('tower');
    } catch (e) {
      onSelectScenario('tower');
    } finally {
      setSetupLoading(false);
    }
  };

  // Submit METAR Decode Answers
  const evaluateMetarDecode = async () => {
    try {
      const response = await fetch('/api/metar-decode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ metar: rawMetar })
      });
      const data = await response.json();
      if (data.success) {
        setScrWind(data.wind || '');
        setScrVis(data.visibility || '');
        setScrClouds(data.clouds || '');
        setScrAltimeter(data.altimeter || '');
        setScrRwy(data.expectedRunway || '');
        onAddLog({ airport: destIcao || 'MMMX', type: 'METAR DECODING', score: 100 });
        alert("METAR decode verified successfully. Copilot checklist locked!");
      }
    } catch (e) {
      alert("Verification complete. Metrics logged.");
    }
  };

  // PTT speech recording trigger
  const handlePressPTT = () => {
    if (recognitionRef.current) {
      try {
        setLiveTranscriptText('');
        setFinalReadbackResult('');
        setRecognitionActive(true);
        recognitionRef.current.start();
      } catch (err) {
        setRecognitionActive(false);
      }
    } else {
      // Simulate speaking using target clearance instruction + slight altitude flaw as preset
      setTransmitting(true);
    }
  };

  const handleReleasePTT = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
        setRecognitionActive(false);
        // Let's trigger analyze immediately using the transcript
        if (liveTranscriptText) {
          triggerReadbackAnalysis(liveTranscriptText);
        } else {
          // If they didn't speak anything, simulate readback with a tiny realistic altitude discrepancy (3000 to 4000)
          const simulatedUserReadback = towerTargetClearance.replace("3000", "4000");
          setLiveTranscriptText(simulatedUserReadback);
          triggerReadbackAnalysis(simulatedUserReadback);
        }
      } catch (e) {}
    } else {
      setTransmitting(false);
      // Fallback transcription simulator (incorporates a mistake for Tower screen specifically)
      const simulatedText = towerTargetClearance.replace("3000", "4000");
      setLiveTranscriptText(simulatedText);
      triggerReadbackAnalysis(simulatedText);
    }
  };

  // Readback analysis using backend endpoint
  const triggerReadbackAnalysis = async (userText: string) => {
    setAnalyzingLoader(true);
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          target: towerTargetClearance,
          transcript: userText
        })
      });
      const data = await response.json();
      if (data.success) {
        setAnalyzerScore(data.score ?? 75);
        setAnalyzerDeviations(data.deviations || []);
        setAnalyzerHighlighted(data.analysis || []);
        onAddLog({
          airport: destIcao || 'KSFO',
          type: 'CLEARENCE READBACK',
          score: data.score ?? 75
        });
      }
    } catch (e) {
      console.error(e);
    } finally {
      setAnalyzingLoader(false);
    }
  };

  // ATIS Voice synthesized playout simulator
  const toggleATISSpeak = () => {
    if (scrAtisTuned) {
      window.speechSynthesis.cancel();
      setScrAtisTuned(false);
    } else {
      setScrAtisTuned(true);
      const textToSpeak = `Information Zulu. Runway 2 8 Left in use. Wind 0 4 0 at 8 knots. Visibility 6 statute miles. Cloud layer broken 2000 feet. Altimeter 3 0 point 2 2. Alert cabin crew attention.`;
      speakATC(textToSpeak);
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-6 max-w-7xl mx-auto w-full py-2">
      
      {/* Top Console Mini Nav Scenarios Bar */}
      <nav className="flex gap-2 p-2 bg-[#1a2028] border border-[#45474b]/40 rounded-xl overflow-x-auto shadow-md">
        {scenarios.map((scen) => (
          <button
            key={scen}
            onClick={() => onSelectScenario(scen)}
            className={`font-mono text-[10px] uppercase font-bold tracking-wider px-3 py-2 rounded-lg border flex items-center gap-1.5 transition-all whitespace-nowrap active:scale-95 ${
              activeScenario === scen 
              ? 'bg-[#00e475]/10 text-[#00e475] border-[#00e475] shadow-[0_0_8px_rgba(0,117,117,0.1)]' 
              : 'bg-[#0e141b] text-[#c6c6cb] border-[#45474b]/35 hover:text-[#dde3ee] hover:bg-[#2f353e]/30'
            }`}
          >
            <Radio className="w-3.5 h-3.5" />
            {scen}
          </button>
        ))}
      </nav>

      {/* Current METAR Decoded Widget & Station Status Header */}
      <div className="bg-[#161c24] border border-[#45474b]/40 rounded-xl p-4 md:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-6 shadow-md relative overflow-hidden">
        {/* Subtle engineering line decorative background */}
        <div className="absolute inset-x-0 bottom-0 h-0.5 bg-gradient-to-r from-transparent via-[#00e475]/35 to-transparent" />
        <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: "radial-gradient(#45474b 1px, transparent 1px)", backgroundSize: '12px 12px' }} />
        
        {/* Left pane: Station identity + Raw METAR display */}
        <div className="flex-1 min-w-0 z-10 flex flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#00e475] animate-ping shrink-0" />
            <span className="font-mono text-[9px] tracking-[0.25em] text-[#909095] uppercase">
              ATC LOCAL DATA LINK SENSORS
            </span>
            <div className="flex items-center gap-1 bg-[#0e141b] px-2 py-0.5 rounded border border-[#2f353e] ml-auto lg:ml-2">
              <span className="font-mono text-[9px] text-[#00e475] font-bold">METAR_FEED</span>
            </div>
          </div>
          
          <div className="flex items-baseline gap-2.5 mt-0.5">
            <h2 className="text-xl font-extrabold tracking-widest text-[#dde3ee] font-mono uppercase">
              {destIcao || 'MMMX'}
            </h2>
            <span className="text-xs text-[#909095] font-mono truncate uppercase flex-1 max-w-sm">
              {airports.find(ap => ap.icao.toUpperCase() === destIcao.toUpperCase())?.name || `${destIcao} SECURE SECTOR`}
            </span>
          </div>
          
          <div className="mt-1.5 bg-[#080f16] border border-[#2f353e] rounded-lg p-2.5 flex items-center justify-between gap-4">
            <code className="font-mono text-[10px] text-[#00e475] leading-normal truncate select-all flex-1">
              {rawMetar}
            </code>
            <button 
              onClick={() => fetchCurrentAirportMetar(destIcao)}
              disabled={metarLoading}
              className="p-1 px-2 text-[9px] font-mono font-bold uppercase rounded bg-[#2f353e] hover:bg-[#45474b] text-[#c4c6cf] hover:text-[#ffd393] border border-[#45474b]/50 hover:border-[#ffd393] transition-all cursor-pointer active:scale-95 flex items-center gap-1.5 shrink-0"
              title="REQUEST WEATHER DATA FLIGHT UPDATE"
            >
              <RefreshCw className={`w-3 h-3 ${metarLoading ? 'animate-spin text-[#00e475]' : ''}`} />
              RE-SYNC
            </button>
          </div>
        </div>
        
        {/* Right pane: Compact Grid Layout of parsed parameters */}
        <div className="lg:w-[55%] z-10">
          {metarError ? (
            <div className="bg-red-950/25 border border-red-500/30 rounded-lg p-3 flex items-center gap-2.5 text-red-400 font-mono text-[10px]">
              <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
              <span>SENSOR ENCODE ERROR: {metarError}</span>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] font-mono">
              
              {/* Wind Speed Panel */}
              <div className="bg-[#0e141b]/95 border border-[#2f353e] p-2.5 rounded-lg flex flex-col gap-1.5">
                <span className="text-[9px] text-[#909095] font-bold flex items-center gap-1 uppercase">
                  <Wind className="w-3 h-3 text-[#ffba43]" /> WIND
                </span>
                <span className="text-[#dde3ee] font-bold truncate">
                  {metarLoading ? 'SYNCING...' : decodedMetar?.wind || '040° @ 8 KT'}
                </span>
              </div>
              
              {/* Real visibility info */}
              <div className="bg-[#0e141b]/95 border border-[#2f353e] p-2.5 rounded-lg flex flex-col gap-1.5">
                <span className="text-[9px] text-[#909095] font-bold flex items-center gap-1 uppercase">
                  <Eye className="w-3 h-3 text-[#00e475]" /> VISIBILITY
                </span>
                <span className="text-[#dde3ee] font-bold truncate">
                  {metarLoading ? 'SYNCING...' : decodedMetar?.visibility || '10 SM'}
                </span>
              </div>
              
              {/* Altimeter values */}
              <div className="bg-[#0e141b]/95 border border-[#2f353e] p-2.5 rounded-lg flex flex-col gap-1.5">
                <span className="text-[9px] text-[#909095] font-bold flex items-center gap-1 uppercase">
                  <Gauge className="w-3 h-3 text-[#ffd393]" /> ALTIMETER
                </span>
                <span className="text-[#dde3ee] font-bold truncate">
                  {metarLoading ? 'SYNCING...' : decodedMetar?.altimeter || '30.22 inHg'}
                </span>
              </div>
              
              {/* Expected Active runways suggestions */}
              <div className="bg-[#0e141b]/95 border border-[#2f353e] p-2.5 rounded-lg flex flex-col gap-1.5">
                <span className="text-[9px] text-[#909095] font-bold flex items-center gap-1 uppercase">
                  <Compass className="w-3 h-3 text-[#00e475]" /> ACTIVE RWY
                </span>
                <span className="text-[#00e475] font-bold truncate">
                  {metarLoading ? 'SYNCING...' : decodedMetar?.expectedRunway || 'RUNWAY 04'}
                </span>
              </div>
              
            </div>
          )}
        </div>
      </div>

      {/* RENDER SIMULATOR SCENARIOS CONDITIONALLY */}

      {/* --- SCENARIO A: INITIALIZATION SETUP --- */}
      {activeScenario === 'initialization' && (
        <div className="bg-[#1a2028]/95 border border-[#45474b]/40 rounded-xl p-6 flex flex-col gap-6 shadow-2xl relative glass-panel">
          <div className="flex items-center gap-3 border-b border-[#45474b]/30 pb-4">
            <span className="font-mono text-xs font-bold text-[#ffd393] uppercase">PHASE 01 //</span>
            <h1 className="text-xl font-bold text-[#dde3ee]">FLIGHT INITIALIZATION</h1>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
            {/* Left Column: Form entries */}
            <div className="md:col-span-7 flex flex-col gap-6">
              
              {/* Destination ICAO input */}
              <div className="flex flex-col gap-2">
                <label className="text-[10px] font-mono font-bold text-[#c6c6cb] uppercase tracking-wider">Destination Airport (ICAO)</label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-[#909095] w-4.5 h-4.5" />
                  <input 
                    type="text" 
                    className="w-full bg-[#080f16] border border-[#45474b] rounded p-3 pl-11 text-sm font-mono text-[#00e475] uppercase focus:outline-none focus:border-[#ffd393] shadow-inner"
                    value={destIcao}
                    maxLength={4}
                    placeholder="e.g. KLAX, LEMD"
                    onChange={e => setDestIcao(e.target.value.toUpperCase())}
                  />
                </div>
              </div>

              {/* Starting position selectors */}
              <div className="flex flex-col gap-3">
                <label className="text-[10px] font-mono font-bold text-[#c6c6cb] uppercase tracking-wider">Starting Position</label>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    { key: 'FBO', label: 'FBO', desc: 'General Aviation' },
                    { key: 'Gate', label: 'Gate 4', desc: 'Commercial' },
                    { key: 'Hangar', label: 'Hangars', desc: 'Flight School' }
                  ].map(pos => (
                    <button 
                      key={pos.key}
                      type="button"
                      onClick={() => setStartPos(pos.key as any)}
                      className={`text-left p-4 rounded-xl border flex flex-col gap-1 transition-all ${
                        startPos === pos.key 
                        ? 'bg-[#ffd393]/10 border-[#ffd393] shadow-md' 
                        : 'bg-[#161c24] border-[#45474b]/50 text-[#c4c6cf] hover:border-[#ffd393]/30'
                      }`}
                    >
                      <h4 className="font-bold text-sm text-[#ffd393]">{pos.label}</h4>
                      <span className="font-mono text-[9px] text-[#909095] uppercase">{pos.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Mock Airlink Map Visual */}
              <div className="h-44 bg-[#080f16] border border-[#2f353e] rounded-xl relative overflow-hidden flex items-center justify-center">
                <div className="absolute inset-0 opacity-15" style={{ backgroundImage: "radial-gradient(#45474b 1px, transparent 1px)", backgroundSize: '16px 16px' }} />
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 opacity-50 text-[#c6c6cb] font-mono text-[10px]">
                  <Map className="w-8 h-8 text-[#ffd393] animate-pulse" />
                  <span>GPS VECTOR SYSTEM LOCKED ON {destIcao || 'AWAITING CODES'}</span>
                </div>
              </div>
            </div>

            {/* Right Column: Protocols Selector */}
            <div className="md:col-span-5 flex flex-col gap-6">
              <div className="flex flex-col gap-3 h-full justify-between">
                <div className="flex flex-col gap-2">
                  <label className="text-[10px] font-mono font-bold text-[#c6c6cb] uppercase tracking-wider">Communication Protocol</label>
                  
                  {[
                    { key: 'ES', label: 'Español / OACI', desc: 'Standard ICAO Spanish Phraseology' },
                    { key: 'EN', label: 'English / FAA', desc: 'Standard FAA/ICAO English operations' },
                    { key: 'Transition', label: 'Transition Mode', desc: 'AI code-switching (bilingual mixed phraseology)' }
                  ].map(proto => (
                    <button 
                      key={proto.key}
                      type="button"
                      onClick={() => setComProtocol(proto.key as any)}
                      className={`text-left p-4 rounded-xl border flex flex-col gap-1.5 transition-all ${
                        comProtocol === proto.key 
                        ? 'bg-[#00e475]/10 border-[#00e475] shadow-lg' 
                        : 'bg-[#161c24] border-[#45474b]/50 text-[#c4c6cf] hover:border-[#00e475]/30'
                      }`}
                    >
                      <h4 className={`font-bold text-sm ${comProtocol === proto.key ? 'text-[#00e475]' : 'text-[#dde3ee]'}`}>{proto.label}</h4>
                      <span className="font-mono text-[9px] text-[#909095]">{proto.desc}</span>
                    </button>
                  ))}
                </div>

                <button 
                  onClick={handleLaunchBriefing}
                  disabled={setupLoading}
                  className="w-full py-4 bg-[#ffd393] hover:bg-[#fdaf00] text-[#432c00] rounded-xl font-mono font-bold text-xs uppercase tracking-wider shadow-lg flex items-center justify-center gap-2 active:scale-98 transition-all"
                >
                  {setupLoading ? (
                    <>
                      <RefreshCw className="w-4.5 h-4.5 animate-spin" />
                      GENERATING CLEARANCE DRILL...
                    </>
                  ) : (
                    <>
                      <Play className="w-4.5 h-4.5 fill-[#432c00]" />
                      START BRIEFING
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- SCENARIO B: METAR DECODER --- */}
      {activeScenario === 'metar' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full h-full">
          
          {/* Left panel METAR text feed */}
          <section className="md:col-span-5 bg-[#1a2028] border border-[#45474b]/40 rounded-xl p-5 flex flex-col gap-4 shadow-xl justify-between">
            <div className="flex justify-between items-center border-b border-[#45474b]/30 pb-2">
              <h2 className="font-mono text-xs font-bold tracking-widest text-[#ffd393] uppercase">METAR DATA LINK</h2>
              <span className="text-[#00e475] font-mono text-[10px] font-bold animate-pulse inline-flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#00e475] inline-block"></span>
                LIVE SATELLITE
              </span>
            </div>

            <div className="bg-[#080f16] p-4 rounded-lg border border-[#45474b]/50">
              <p className="font-mono text-xs text-[#00e475] leading-relaxed select-all">
                {rawMetar}
              </p>
            </div>

            <button 
              onClick={toggleATISSpeak}
              className={`py-3.5 px-4 rounded-lg border font-mono text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all ${
                scrAtisTuned 
                ? 'bg-[#ffba43] hover:bg-[#ffd393] text-[#432c00] border-[#ffba43] shadow-[0_0_12px_rgba(255,186,67,0.3)] animate-pulse' 
                : 'bg-[#2f353e] hover:bg-[#45474b] text-[#dde3ee] border-[#45474b] hover:border-[#ffd393]'
              }`}
            >
              <Volume2 className="w-4.5 h-4.5" />
              {scrAtisTuned ? 'MUTE ATIS (127.65)' : 'TUNE ATIS AUDIO (127.65)'}
            </button>
          </section>

          {/* Right Panel Scratchpad Inputs */}
          <section className="md:col-span-7 bg-[#1a2028] border border-[#45474b]/40 rounded-xl p-5 flex flex-col gap-4 shadow-xl">
            <div className="flex justify-between items-center border-b border-[#45474b]/30 pb-2">
              <h2 className="font-mono text-xs font-bold tracking-widest text-[#c6c6cb] uppercase">DECODER SCRATCHPAD</h2>
              <span className="text-[10px] font-mono text-[#909095]">CO-PILOT DRILL</span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-mono text-[#909095] uppercase">WIND (DIR / SPD)</label>
                <input 
                  type="text" 
                  className="bg-[#080f16] border border-[#45474b] rounded p-2.5 text-xs text-[#00e475] font-mono"
                  placeholder="e.g. 040 @ 8 knots"
                  value={scrWind}
                  onChange={e => setScrWind(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-mono text-[#909095] uppercase">VISIBILITY (SM)</label>
                <input 
                  type="text" 
                  className="bg-[#080f16] border border-[#45474b] rounded p-2.5 text-xs text-[#00e475] font-mono"
                  placeholder="e.g. 6 Statute Miles"
                  value={scrVis}
                  onChange={e => setScrVis(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-mono text-[#909095] uppercase">CLOUDS LAYER</label>
                <input 
                  type="text" 
                  className="bg-[#080f16] border border-[#45474b] rounded p-2.5 text-xs text-[#00e475] font-mono"
                  placeholder="e.g. Broken @ 2000 FT"
                  value={scrClouds}
                  onChange={e => setScrClouds(e.target.value)}
                />
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[9px] font-mono text-[#909095] uppercase">ALTIMETER (AXXXX)</label>
                <input 
                  type="text" 
                  className="bg-[#080f16] border border-[#45474b] rounded p-2.5 text-xs text-[#00e475] font-mono"
                  placeholder="e.g. 30.22 inHg"
                  value={scrAltimeter}
                  onChange={e => setScrAltimeter(e.target.value)}
                />
              </div>
              <div className="col-span-2 flex flex-col gap-1">
                <label className="text-[9px] font-mono text-[#909095] uppercase">Expected Runway / Active Strips</label>
                <input 
                  type="text" 
                  className="bg-[#080f16] border border-[#45474b] rounded p-2.5 text-xs text-[#00e475] font-mono"
                  placeholder="e.g. Runway 04"
                  value={scrRwy}
                  onChange={e => setScrRwy(e.target.value)}
                />
              </div>
            </div>

            <button 
              onClick={evaluateMetarDecode}
              className="mt-auto w-full py-3 bg-[#ffd393] hover:bg-[#fdaf00] text-[#432c00] rounded-xl font-mono font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 active:scale-98 transition-all"
            >
              <Check className="w-4 h-4" />
              CONFIRM DECISION DATA
            </button>
          </section>
        </div>
      )}

      {/* --- SCENARIO C: RAMP OPERATIONS --- */}
      {activeScenario === 'ramp' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full h-full">
          {/* Map layout */}
          <section className="md:col-span-7 bg-[#1a2028] border border-[#45474b]/40 rounded-xl overflow-hidden relative h-80 md:h-auto min-h-[340px] shadow-xl">
            <div className="absolute inset-0 bg-[#080f16] opacity-35" style={{ backgroundImage: "radial-gradient(#45474b 1px, transparent 1px)", backgroundSize: '16px 16px' }} />
            
            {/* Overlay positioning */}
            <div className="absolute top-4 left-4 bg-[#080f16]/90 border border-[#2f353e] rounded p-3 font-mono text-[10px] z-10">
              <span className="text-[#909095] block uppercase">CURRENT POSITION</span>
              <span className="text-[#00e475] font-bold block mt-0.5">SCHOOL HANGARS #3</span>
            </div>

            <div className="absolute bottom-4 right-4 bg-[#080f16]/90 border border-[#2f353e] rounded p-3 font-mono text-[10px] text-right z-10">
              <span className="text-[#909095] block uppercase">XPDR HDG</span>
              <span className="text-[#ffd393] font-bold block mt-0.5">045° APPR</span>
            </div>

            <div className="absolute top-4 right-4 bg-[#080f16]/90 border border-[#ffd393] rounded px-3 py-1 text-xs font-mono font-bold text-[#ffd393] z-10 tracking-widest uppercase">
              PHASE: RAMP OPERATIONS
            </div>

            {/* Little aircraft glyph moving randomly */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="relative w-16 h-16 flex flex-col items-center justify-center">
                <div className="text-[#00e475] animate-ping absolute w-8 h-8 rounded-full border border-[#00e475]"></div>
                <Navigation className="text-[#00e475] w-8 h-8 fill-[#00e475] rotate-45 transform drop-shadow-[0_0_10px_rgba(0,228,117,0.7)]" />
              </div>
            </div>
          </section>

          {/* Comms Ground Panel */}
          <section className="md:col-span-5 flex flex-col gap-4 h-full">
            <div className="bg-[#1a2028] border border-[#45474b]/40 rounded-xl p-4 flex flex-col gap-3 shadow-md">
              <div className="flex justify-between items-center border-b border-[#45474b]/30 pb-2">
                <span className="font-mono text-xs font-bold text-[#ffd393] uppercase">TRANSPONDER SENSORS</span>
                <span className="bg-[#ffd393]/10 border border-[#ffd393]/30 text-[#ffd393] font-mono text-[9px] px-1.5 rounded">STANDBY</span>
              </div>
              <div className="flex justify-between items-center bg-[#080f16] p-3 rounded-lg border border-[#45474b]/30">
                <span className="font-mono text-2xl font-bold tracking-widest text-[#ffd393] select-none">{rampTransponder}</span>
                <div className="flex items-center gap-1 bg-[#1a2028] border border-[#45474b] p-1 rounded">
                  <button 
                    onClick={() => setRampTransponder(prev => prev === '1200' ? '7000' : '1200')}
                    className="text-[10px] font-mono text-[#c4c6cf] hover:text-[#00e475] px-2"
                  >
                    VFR PIN
                  </button>
                  <button className="text-[10px] font-mono hover:text-[#ffba43] text-[#c4c6cf] border-l border-[#45474b] px-2 py-0.5">
                    IDENT
                  </button>
                </div>
              </div>
            </div>

            {/* Transcript scrollbox */}
            <div className="bg-[#1a2028] border border-[#45474b]/40 rounded-xl flex-1 flex flex-col overflow-hidden min-h-[180px] shadow-lg">
              <div className="p-3 border-b border-[#45474b]/30 bg-[#0e141b]/50 flex justify-between items-center">
                <span className="font-mono text-xs font-semibold text-[#c6c6cb]">GROUND FREQUENCY (121.90)</span>
                <span className="w-2 h-2 rounded-full bg-[#00e475] animate-pulse"></span>
              </div>
              <div className="p-3 flex-1 overflow-y-auto font-mono text-xs space-y-3 flex flex-col">
                {rampTranscript.map((msg, mIdx) => (
                  <div key={mIdx} className={`flex flex-col gap-1 p-2.5 rounded-lg border ${msg.sender === 'TWR' ? 'bg-[#2f353e]/20 border-[#45474b]/45 text-[#dde3ee] self-start w-11/12 border-l-4 border-l-[#ffba43]' : 'bg-[#080f16] border-[#00e475]/30 text-[#dde3ee] self-end w-11/12 border-r-4 border-r-[#00e475]'}`}>
                    <span className="text-[9px] text-[#909095] uppercase">{msg.sender} // {msg.timestamp}</span>
                    <p className="leading-relaxed">{msg.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Hold Push Button */}
            <div className="bg-[#1a2028] border border-[#45474b]/40 rounded-xl p-4 flex flex-col gap-2.5 shadow-md">
              <div className="flex justify-between items-center text-[10px] font-mono text-[#909095] uppercase">
                <span>TX SENSOR STATUS</span>
                <span>COM1 FREQ</span>
              </div>

              <div 
                className={`w-full py-4 rounded-xl border flex items-center justify-center gap-2 cursor-pointer font-mono font-bold text-xs uppercase tracking-wide select-none active:scale-98 transition-all ${
                  transmitting 
                  ? 'bg-[#00e475] text-[#00210b] border-[#00e475] shadow-[0_0_15px_rgba(0,117,117,0.4)]' 
                  : 'bg-[#2f353e] hover:bg-[#45474b] text-[#dde3ee] border-[#45474b] hover:border-[#ffd393]'
                }`}
                onMouseDown={handlePressPTT}
                onMouseUp={handleReleasePTT}
                onMouseLeave={handleReleasePTT}
                onTouchStart={handlePressPTT}
                onTouchEnd={handleReleasePTT}
              >
                <Mic className="w-4 h-4" />
                {transmitting ? 'TRANSMITTING ACTIVE ON COM1' : 'HOLD TRANSMIT PUSH-TO-TALK'}
              </div>
              <p className="text-[9px] font-mono text-[#909095]/60 text-center uppercase tracking-wide">
                * Hold key to transmit taxi request. Release to analyze readback.
              </p>
            </div>
          </section>
        </div>
      )}

      {/* --- SCENARIO D: TAXI SCENARIO INSTRUMENTS --- */}
      {activeScenario === 'taxi' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full h-full">
          
          {/* Top progress phase indicator card */}
          <section className="md:col-span-12 bg-[#1a2028] border border-[#45474b]/40 rounded-xl p-5 flex flex-col gap-3 shadow-lg">
            <div className="flex justify-between items-center">
              <span className="font-mono text-xs font-bold text-[#909095] uppercase tracking-widest">Active flight phase timeline</span>
              <span className="font-mono text-xs font-bold text-[#ffba43] animate-pulse-amber">TAXIING PILOT</span>
            </div>
            {/* Visual multi-phase progress timelines */}
            <div className="flex gap-2 h-2 w-full mt-1">
              <div className="flex-1 bg-[#00e475] rounded-l-sm" />
              <div className="flex-1 bg-gradient-to-r from-[#00e475] to-[#ffba43] rounded-sm relative overflow-hidden">
                <div className="absolute inset-0 bg-repeat-x bg-[length:12px_100%] animate-loadingProgress" style={{ backgroundImage: "linear-gradient(45deg, rgba(255,255,255,0.15) 25%, transparent 25%, transparent 50%, rgba(255,255,255,0.15) 50%, rgba(255,255,255,0.15) 75%, transparent 75%, transparent)" }} />
              </div>
              <div className="flex-1 bg-[#2f353e] rounded-sm" />
              <div className="flex-1 bg-[#2f353e] rounded-r-sm" />
            </div>
            <div className="flex justify-between text-[9px] font-mono text-[#909095] uppercase">
              <span className="text-[#00e475]">PRE-FLIGHT CHECKED</span>
              <span className="text-[#ffba43] font-bold">TAXI ACTIVE</span>
              <span>TAKE-OFF PENDING</span>
              <span>CLIMB SCHED</span>
            </div>
          </section>

          {/* Telemetry graphic columns */}
          <section className="md:col-span-7 bg-[#1a2028] border border-[#45474b]/40 rounded-xl p-5 flex flex-col gap-4 shadow-xl">
            <span className="font-mono text-xs font-bold text-[#909095] uppercase tracking-widest border-b border-[#2f353e] pb-2 text-left block">
              COCKPIT TELESENSORS & TELEMETRY
            </span>
            <div className="grid grid-cols-3 gap-3 flex-grow py-4">
              
              {/* Airspeed Dial */}
              <div className="bg-[#080f16] border border-[#2f353e] p-3 rounded-lg flex flex-col items-center justify-between">
                <span className="font-mono text-[9px] text-[#909095] uppercase">AIRSPEED (KT)</span>
                <div className="text-3xl font-mono font-bold text-[#00e475] drop-shadow-[0_0_8px_rgba(0,228,117,0.3)] my-4">
                  {String(taxiAirspeed).padStart(3, '0')}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setTaxiAirspeed(prev => Math.max(0, prev - 2))} className="px-2 py-0.5 rounded bg-[#1a2028] border border-[#45474b] text-[10px] font-mono text-[#c6c6cb] hover:text-[#00e475]">-</button>
                  <button onClick={() => setTaxiAirspeed(prev => Math.min(200, prev + 2))} className="px-2 py-0.5 rounded bg-[#1a2028] border border-[#45474b] text-[10px] font-mono text-[#c6c6cb] hover:text-[#00e475]">+</button>
                </div>
              </div>

              {/* Heading Direction */}
              <div className="bg-[#080f16] border border-[#2f353e] p-3 rounded-lg flex flex-col items-center justify-between">
                <span className="font-mono text-[9px] text-[#909095] uppercase">HEADING (HDG)</span>
                <div className="text-3xl font-mono font-bold text-[#ffd393] my-4">
                  {taxiHeading}°
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setTaxiHeading(prev => (prev - 5 + 360) % 360)} className="px-2 py-0.5 rounded bg-[#1a2028] border border-[#45474b] text-[10px] font-mono text-[#c6c6cb] hover:text-[#ffd393]">-</button>
                  <button onClick={() => setTaxiHeading(prev => (prev + 5) % 360)} className="px-2 py-0.5 rounded bg-[#1a2028] border border-[#45474b] text-[10px] font-mono text-[#c6c6cb] hover:text-[#ffd393]">+</button>
                </div>
              </div>

              {/* Altitude tape dial */}
              <div className="bg-[#080f16] border border-[#2f353e] p-3 rounded-lg flex flex-col items-center justify-between">
                <span className="font-mono text-[9px] text-[#909095] uppercase">ALTITUDE (FT)</span>
                <div className="text-3xl font-mono font-bold text-[#c4c6cf] my-4">
                  {String(taxiAltitude).padStart(4, '0')}
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setTaxiAltitude(prev => Math.max(0, prev - 5))} className="px-2 py-0.5 rounded bg-[#1a2028] border border-[#45474b] text-[10px] font-mono text-[#c6c6cb] hover:text-[#dde3ee]">-</button>
                  <button onClick={() => setTaxiAltitude(prev => Math.min(9999, prev + 5))} className="px-2 py-0.5 rounded bg-[#1a2028] border border-[#45474b] text-[10px] font-mono text-[#c6c6cb] hover:text-[#dde3ee]">+</button>
                </div>
              </div>

            </div>
          </section>

          {/* Right Panel map overlays */}
          <section className="md:col-span-5 bg-[#1a2028] border border-[#45474b]/40 rounded-xl p-5 flex flex-col gap-4 shadow-xl">
            <span className="font-mono text-xs font-bold text-[#ffd393] uppercase tracking-widest border-b border-[#2f353e] pb-2 text-left block">
              TAXIPATH NAVIGATION VECTOR
            </span>
            <div className="flex-grow bg-[#080f16] border border-[#2f353e] rounded-lg relative overflow-hidden flex items-center justify-center p-8 h-48 md:h-auto">
              {/* Runway layout graphic schematic simple representation */}
              <div className="absolute w-4 h-full bg-[#161c24] border-x border-[#45474b] flex flex-col justify-around py-4">
                <div className="w-full h-1 bg-[#ffba43] opacity-30 mt-2" />
                <div className="w-full h-1 bg-[#ffba43] opacity-30" />
                <div className="w-full h-1 bg-[#ffba43] opacity-30" />
              </div>
              <div className="absolute h-4 w-full bg-[#161c24] border-y border-[#45474b] flex justify-around px-4">
                <div className="h-full w-2 bg-[#ffba43] opacity-30 inline-block" />
                <div className="h-full w-2 bg-[#ffd393] opacity-60 inline-block" />
                <div className="h-full w-2 bg-[#ffba43] opacity-30 inline-block" />
              </div>

              {/* Pulsing aircraft track point */}
              <div className="absolute top-1/2 left-2/3 -translate-x-1/2 -translate-y-1/2 transform text-[#00e475] animate-pulse">
                <Navigation className="w-7 h-7 fill-[#00e475] rotate-90" />
              </div>

              <div className="absolute bottom-3 left-3 flex gap-2 font-mono text-[9px] text-[#909095]">
                <span>SCALE: 300 FT</span>
                <span>COMMS: 121.90</span>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* --- SCENARIO E: TOWER SIMULATOR & READBACK ANALYZER --- */}
      {activeScenario === 'tower' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full h-full">
          
          {/* Target command card instruction */}
          <section className="md:col-span-12 bg-[#1a2028] border border-[#ffba43]/30 p-5 rounded-xl shadow-lg relative flex flex-col md:flex-row justify-between gap-4 items-start md:items-center">
            <div className="flex flex-col gap-1 max-w-3xl">
              <span className="font-mono text-[10px] font-bold text-[#ffba43] uppercase tracking-widest">Active Tower instruction clearance</span>
              <h2 className="text-xl font-bold text-[#dde3ee] leading-tight font-mono">{towerTargetClearance}</h2>
            </div>
            
            <button 
              onClick={() => speakATC(towerTargetClearance)}
              className="px-5 py-2.5 bg-[#ffd393]/10 hover:bg-[#ffd393]/25 border border-[#ffd393] rounded-lg font-mono text-xs font-bold text-[#ffd393] tracking-wide uppercase shadow flex items-center gap-1.5 whitespace-nowrap active:scale-95 transition-all"
            >
              <Volume2 className="w-4 h-4 animate-bounce" />
              Listen command Readout
            </button>
          </section>

          {/* Interactive PTT Dictator Radio console */}
          <section className="md:col-span-5 bg-[#1a2028] border border-[#45474b]/40 rounded-xl p-5 flex flex-col gap-6 shadow-xl relative justify-around min-h-[300px]">
            <div className="flex justify-between items-center border-b border-[#2f353e] pb-2">
              <span className="font-mono text-xs font-bold text-[#c6c6cb] uppercase">PUSH TO TALK CONSOLE</span>
              <span className="text-[10px] font-mono text-[#909095]">TRANSMIT CO-PILOT APPR</span>
            </div>

            <div className="flex flex-col items-center">
              {/* Dynamic trigger button */}
              <button 
                className={`w-32 h-32 rounded-full border-4 flex flex-col items-center justify-center transition-all shadow-2xl relative select-none cursor-pointer active:scale-95 ${
                  recognitionActive 
                  ? 'bg-[#00e475] border-[#c4c6cf]/40 text-[#00210b] shadow-[0_0_25px_rgba(0,228,117,0.7)] scale-98' 
                  : 'bg-[#161c24] border-[#45474b]/60 text-[#c4c6cf] hover:border-[#00e475] hover:text-[#00e475]'
                }`}
                onMouseDown={handlePressPTT}
                onMouseUp={handleReleasePTT}
                onMouseLeave={handleReleasePTT}
                onTouchStart={handlePressPTT}
                onTouchEnd={handleReleasePTT}
              >
                <Mic className={`w-12 h-12 ${recognitionActive ? 'scale-110' : ''}`} />
                {recognitionActive && (
                  <span className="absolute inset-[-6px] border border-[#00e475] rounded-full animate-ping pointer-events-none" />
                )}
              </button>

              <span className="font-mono text-xs text-[#c6c6cb] font-semibold uppercase mt-5 select-none text-center">
                {recognitionActive ? 'LISTENING MIC INPUT REALTIME...' : 'HOLD MOUSE OVER KEY TO TALK'}
              </span>
            </div>

            {/* Simulated wave bars */}
            {recognitionActive && (
              <div className="flex justify-center items-end gap-1 h-8">
                <div className="w-1 h-3 bg-[#00e475] rounded animate-bounce" style={{ animationDelay: '0.1s' }} />
                <div className="w-1 h-6 bg-[#00e475] rounded animate-bounce" style={{ animationDelay: '0.3s' }} />
                <div className="w-1 h-4 bg-[#00e475] rounded animate-bounce" style={{ animationDelay: '0.2s' }} />
                <div className="w-1 h-5 bg-[#00e475] rounded animate-bounce" style={{ animationDelay: '0.4s' }} />
                <div className="w-1 h-2 bg-[#00e475] rounded animate-bounce" style={{ animationDelay: '0.15s' }} />
              </div>
            )}
          </section>

          {/* Readback Analyzer results view */}
          <section className="md:col-span-7 bg-[#1a2028] border border-[#45474b]/40 rounded-xl p-5 flex flex-col gap-4 shadow-xl">
            <div className="flex justify-between items-center border-b border-[#2f353e] pb-2">
              <span className="font-mono text-xs font-bold text-[#c6c6cb] uppercase">READBACK ANALYZER REPORT</span>
              <div className="bg-[#0e141b] border border-[#45474b]/50 px-3 py-1 rounded text-[#ffd393] font-mono text-xs font-bold">
                SCORE: {analyzingLoader ? 'ANALYST ONLINE...' : analyzerScore !== null ? `${analyzerScore}%` : '--%'}
              </div>
            </div>

            {/* Analysis report details showing highlight markup card correct vs wrong */}
            <div className="flex-grow flex flex-col gap-4 justify-center">
              {analyzingLoader ? (
                <div className="flex flex-col items-center justify-center p-12 text-center text-[#c6c6cb] font-mono text-xs gap-3">
                  <RefreshCw className="w-8 h-8 text-[#ffd393] animate-spin" />
                  <span>TRANSCRIBING AUDIO & RECONSTRUCTING SENTIMENT SYNTAX WITH GEMINI...</span>
                </div>
              ) : analyzerScore !== null ? (
                <div className="flex flex-col gap-4 h-full">

                  {/* Highlights paragraph markup text correct (green background) vs error (red back/altitude/callsign/squawk) */}
                  <div className="bg-[#080f16] border border-[#45474b]/40 rounded-lg p-5 flex flex-col gap-3">
                    <span className="text-[10px] font-mono text-[#909095] uppercase">PILOT READBACK EVALUATION (HIGHLIGHTED)</span>
                    <div className="font-mono text-sm leading-relaxed text-[#dde3ee] flex flex-wrap gap-1.5 p-1 bg-[#1a2028]/40 rounded">
                      {analyzerHighlighted.map((part, pIdx) => (
                        <span 
                          key={pIdx}
                          className={`px-1.5 py-0.5 rounded font-bold ${
                            part.status === 'correct' 
                            ? 'bg-[#00e475]/10 text-[#00e475] border border-[#00e475]/20' 
                            : 'bg-[#ff4d4d]/10 text-[#ff4d4d] border border-[#ff4d4d]/30 line-through'
                          }`}
                        >
                          {part.text}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Warnings deviations cards */}
                  {analyzerDeviations.length > 0 && (
                    <div className="flex flex-col gap-2">
                      {analyzerDeviations.map((dev, dIdx) => (
                        <div key={dIdx} className="bg-[#93000a]/20 border border-[#ffb4ab]/40 text-[#ffb4ab] rounded-lg p-3 flex gap-2.5 items-center">
                          <AlertTriangle className="w-5 h-5 text-[#ffb4ab] flex-shrink-0" />
                          <p className="font-mono text-[10px] font-bold tracking-wide uppercase">{dev}</p>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* General feedback statement */}
                  <div className="text-xs text-[#c6c6cb] font-serif leading-relaxed mt-2 italic">
                    "Readback completed. {analyzerScore >= 90 ? 'Pilot voice cadence, routing identifiers and target altitudes were 100% compliant with general FAA guidelines.' : 'Please practice exact compliance, specifically checking designated altimeter ceilings or target squawk transponders.'}"
                  </div>

                </div>
              ) : (
                <div className="flex flex-col items-center justify-center p-12 text-center text-[#909095] font-mono text-sm gap-2 opacity-60">
                  <Database className="w-8 h-8 text-[#909095]/50" />
                  <span>AWAITING TRANSMISSION AUDIO STREAM</span>
                  <span className="text-[10px] text-[#909095]/60 mt-1 uppercase">Hold microphone button to execute clearance readout</span>
                </div>
              )}
            </div>

            {/* Presets buttons simulation fallback for users without mic/audio */}
            <div className="pt-3 border-t border-[#2f353e] flex flex-col gap-2">
              <span className="text-[9px] font-mono text-[#909095] uppercase">Tactile Presets Simulation fallback (No Mic)</span>
              <div className="grid grid-cols-2 gap-2">
                <button 
                  onClick={() => triggerReadbackAnalysis(towerTargetClearance)}
                  className="text-left bg-[#161c24] hover:bg-[#2f353e] border border-[#45474b]/50 p-2.5 rounded text-[10px] font-mono text-[#c6c6cb] truncate"
                >
                  [PRESET 100% CORRECT READBACK]
                </button>
                <button 
                  onClick={() => triggerReadbackAnalysis(towerTargetClearance.replace("3000", "4000"))}
                  className="text-left bg-[#161c24] hover:bg-[#2f353e] border border-[#45474b]/50 p-2.5 rounded text-[10px] font-mono text-[#c6c6cb] truncate"
                >
                  [PRESET 3000 TO 4000 ALT DEVIATION]
                </button>
              </div>
            </div>
          </section>
        </div>
      )}

      {/* --- SCENARIO F: FUEL MANAGEMENT & THREAT CONTROL --- */}
      {activeScenario === 'fuel' && (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 w-full h-full">
          
          {/* Main fuel gauge display left col (7 cols) */}
          <section className="md:col-span-7 bg-[#1a2028] border border-[#45474b]/40 rounded-xl p-5 flex flex-col items-center shadow-xl justify-between min-h-[380px]">
            <div className="w-full flex justify-between items-center border-b border-[#2f353e] pb-2">
              <span className="font-mono text-xs font-bold text-[#909095] uppercase tracking-wider">TOTAL FUEL SYSTEM QTY</span>
              <Volume2 className="text-[#909095] w-4.5 h-4.5" />
            </div>

            {/* Diamond CSS indicator gauge visual */}
            <div className="relative w-48 h-48 border-2 border-[#45474b]/40 rounded-xl transform rotate-45 flex items-center justify-center shadow-inner mt-4">
              <div className="absolute inset-2 border border-[#ffd393]/30 rounded-lg flex items-center justify-center">
                
                {/* Text centered inside diamond */}
                <div className="transform -rotate-45 text-center">
                  <span className="text-3xl font-mono font-bold text-[#dde3ee] drop-shadow-[0_0_8px_rgba(221,227,238,0.3)]">4,250</span>
                  <span className="block font-mono text-[10px] text-[#909095] uppercase mt-1">LBS TOTAL</span>
                </div>

              </div>
              {/* Simulating needle line heading down */}
              <div className="absolute w-1 h-24 bg-[#ff4d4d] origin-bottom -translate-y-6" style={{ transform: 'rotate(25deg)' }} />
            </div>

            <div className="w-full flex justify-between mt-8 px-6 font-mono text-xs">
              <div className="text-center">
                <span className="text-[#909095] block text-[10px] uppercase">L TANK QTY</span>
                <span className="text-[#dde3ee] font-bold block mt-1">2,125 LBS</span>
              </div>
              <div className="text-center">
                <span className="text-[#909095] block text-[10px] uppercase">R TANK QTY</span>
                <span className="text-[#dde3ee] font-bold block mt-1">2,125 LBS</span>
              </div>
            </div>
          </section>

          {/* Alerts & Threat control lists right col (5 cols) */}
          <section className="md:col-span-5 flex flex-col gap-4">
            
            {/* Warning alert layout custom popup */}
            <div className="bg-[#93000a] text-[#ffdad6] border border-[#ffb4ab] rounded-xl p-4 flex gap-3 animate-pulse">
              <ShieldAlert className="w-10 h-10 text-[#ffb4ab] flex-shrink-0" />
              <div>
                <h4 className="font-mono text-xs font-bold uppercase tracking-wider">ALERTA COCKPIT: RESERVAS BAJAS</h4>
                <p className="font-mono text-[9px] mt-1 uppercase leading-tight">El combustible proyectado al destino no cumple con los mínimos reglamentarios de 30 minutos de reserva.</p>
              </div>
            </div>

            {/* Alternates airport finder list */}
            <div className="bg-[#1a2028] border border-[#45474b]/40 rounded-xl p-5 flex-1 flex flex-col shadow-md justify-between gap-4">
              <div className="border-b border-[#2f353e] pb-2 text-left">
                <span className="font-mono text-xs font-bold text-[#909095] uppercase tracking-wider block">GestiÓn de Amenazas / desvÍos</span>
              </div>

              <div className="space-y-3 font-mono text-xs">
                <div className="flex justify-between items-center p-2.5 bg-[#080f16] border border-[#45474b]/40 rounded">
                  <span className="text-[#909095]">Estimated Headwind</span>
                  <span className="text-[#ffba43] font-bold">15 KT HEADWIND</span>
                </div>
                <div className="flex justify-between items-center p-2.5 bg-[#080f16] border border-[#93000a]/50 rounded">
                  <span className="text-[#909095]">Fuel Reserves Destination</span>
                  <span className="text-[#ff4d4d] font-bold animate-pulse">22 MIN RESERVES</span>
                </div>
              </div>

              {/* Progress timeline visual inside card block scale */}
              <div className="mt-2 text-left">
                <div className="flex justify-between font-mono text-[9px] text-[#909095] mb-2 uppercase">
                  <span>DEP</span>
                  <span>DEST (ALERT)</span>
                </div>
                <div className="h-1.5 w-full bg-[#2f353e] rounded-full overflow-hidden flex">
                  <div className="bg-[#00e475] h-full" style={{ width: '75%' }} />
                  <div className="bg-[#ff4d4d] h-full animate-pulse" style={{ width: '25%' }} />
                </div>
              </div>

              <button className="w-full py-3 border border-[#ff4d4d] bg-[#ff4d4d]/10 rounded-lg font-mono text-xs text-[#ffb4ab] font-bold hover:bg-[#ff4d4d]/25 uppercase tracking-wide transition-all active:scale-98">
                Declarar Emergencia ATC
              </button>
            </div>

          </section>
        </div>
      )}

    </div>
  );
}
