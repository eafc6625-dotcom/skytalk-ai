import React, { useState } from 'react';
import { 
  Search, 
  Settings as SettingsIcon, 
  Volume2, 
  VolumeX,
  FileCheck,
  Plane,
  Download,
  Check,
  Plus,
  Play
} from 'lucide-react';
import { Airport } from '../types';

interface SettingsProps {
  airports: Airport[];
  onAddAirport: (airport: Airport) => void;
  accent: 'US' | 'UK' | 'ES';
  onChangeAccent: (accent: 'US' | 'UK' | 'ES') => void;
  cabinNoise: number;
  onChangeCabinNoise: (noise: number) => void;
  phraseologyStd: 'OACI' | 'FAA';
  onChangePhraseologyStd: (std: 'OACI' | 'FAA') => void;
}

export default function Settings({
  airports,
  onAddAirport,
  accent,
  onChangeAccent,
  cabinNoise,
  onChangeCabinNoise,
  phraseologyStd,
  onChangePhraseologyStd
}: SettingsProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [customIcao, setCustomIcao] = useState('');
  const [customName, setCustomName] = useState('');
  const [customRules, setCustomRules] = useState<'VFR' | 'IFR'>('VFR');
  const [isAdding, setIsAdding] = useState(false);
  const [showNotification, setShowNotification] = useState(false);

  // Filter airports
  const filteredAirports = airports.filter(ap => 
    ap.icao.toLowerCase().includes(searchQuery.toLowerCase()) ||
    ap.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateAirport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customIcao || !customName) return;
    onAddAirport({
      icao: customIcao.toUpperCase(),
      name: customName.toUpperCase(),
      runways: Math.floor(Math.random() * 3) + 1,
      rules: customRules,
      elevation: Math.floor(Math.random() * 1500) + 10,
      length: Math.floor(Math.random() * 5000) + 7000,
      freqAtis: (118 + Math.random() * 10).toFixed(2),
      freqApp: (120 + Math.random() * 10).toFixed(2),
      freqTwr: (118 + Math.random() * 2).toFixed(2),
    });
    setCustomIcao('');
    setCustomName('');
    setIsAdding(false);
  };

  const speakTestText = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const text = accent === 'ES' 
        ? "Cessna uno dos tres Papa Hotel, listo para despegue por pista cinco."
        : "Cessna 1 2 3 Papa Hotel, ready for departure runway 2 8 Left.";
      
      const utterance = new SpeechSynthesisUtterance(text);
      if (accent === 'US') utterance.lang = 'en-US';
      else if (accent === 'UK') utterance.lang = 'en-GB';
      else if (accent === 'ES') utterance.lang = 'es-ES';
      
      utterance.rate = 0.9;
      utterance.pitch = 1.0;
      window.speechSynthesis.speak(utterance);
    } else {
      alert("Su navegador no soporta sintetizador de voz nativo.");
    }
  };

  const downloadCharts = () => {
    setShowNotification(true);
    setTimeout(() => {
      setShowNotification(false);
    }, 2500);
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 md:p-6 grid grid-cols-1 md:grid-cols-12 gap-6 max-w-7xl mx-auto w-full">
      
      {/* Left Column: Airport Library (7 cols on desktop) */}
      <section className="md:col-span-7 flex flex-col gap-4">
        
        {/* Search Bar */}
        <div className="bg-[#1a2028] border border-[#45474b]/40 p-4 rounded-xl flex items-center gap-3 shadow-inner focus-within:border-[#ffba43] transition-all">
          <Search className="text-[#909095] w-5 h-5" />
          <input 
            className="bg-transparent border-none w-full text-[#c4c6cf] font-mono placeholder-[#45474b] uppercase focus:outline-none" 
            placeholder="ENTER ICAO / IATA CODE OR CITY NAME..." 
            spellCheck="false" 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Airport List */}
        <div className="bg-[#1a2028] border border-[#45474b]/40 rounded-xl overflow-hidden flex flex-col flex-grow min-h-[350px]">
          <div className="p-4 border-b border-[#2f353e] flex justify-between items-center bg-[#161c24]/50">
            <span className="font-mono text-xs font-bold text-[#ffd393] uppercase tracking-wider">AIRPORT DATABASE</span>
            <div className="flex items-center gap-3">
              <span className="font-mono text-xs text-[#909095]">{filteredAirports.length} ENTRIES</span>
              <button 
                onClick={() => setIsAdding(!isAdding)}
                className="p-1 rounded bg-[#00e475]/10 text-[#00e475] border border-[#00e475]/30 hover:bg-[#00e475]/20 flex items-center gap-1 text-[11px] font-mono tracking-wider uppercase px-2.5 py-1"
              >
                <Plus className="w-3.5 h-3.5" />
                ADD NEW
              </button>
            </div>
          </div>

          <div className="p-4 flex-grow overflow-y-auto max-h-[480px] flex flex-col gap-3">
            
            {/* Custom Airport Adder Overlay Form */}
            {isAdding && (
              <form onSubmit={handleCreateAirport} className="bg-[#0e141b] rounded-lg p-4 border border-[#ffba43]/40 flex flex-col gap-3">
                <h4 className="text-xs font-mono font-bold text-[#ffba43] tracking-widest uppercase">PROVISION SYSTEM AIRPORT</h4>
                <div className="grid grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono text-[#909095] uppercase">ICAO</label>
                    <input 
                      className="bg-[#1a2028] border border-[#45474b] rounded p-2 text-xs font-mono uppercase text-[#00e475]"
                      placeholder="e.g. KLAX"
                      value={customIcao}
                      onChange={e => setCustomIcao(e.target.value)}
                      required
                    />
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] font-mono text-[#909095] uppercase">AIRPORT NAME</label>
                    <input 
                      className="bg-[#1a2028] border border-[#45474b] rounded p-2 text-xs font-mono uppercase text-[#c4c6cf]"
                      placeholder="LOS ANGELES INTL"
                      value={customName}
                      onChange={e => setCustomName(e.target.value)}
                      required
                    />
                  </div>
                </div>
                <div className="flex justify-between items-center mt-2">
                  <div className="flex gap-4">
                    <label className="flex items-center gap-1.5 text-xs text-[#c6c6cb] cursor-pointer">
                      <input type="radio" checked={customRules === 'VFR'} onChange={() => setCustomRules('VFR')} />
                      VFR Only
                    </label>
                    <label className="flex items-center gap-1.5 text-xs text-[#c6c6cb] cursor-pointer">
                      <input type="radio" checked={customRules === 'IFR'} onChange={() => setCustomRules('IFR')} />
                      IFR Standard
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setIsAdding(false)} className="text-xs text-[#909095] px-3 py-1 bg-[#1a2028] rounded border border-[#45474b]">CANCEL</button>
                    <button type="submit" className="text-xs text-[#0e141b] bg-[#fd9a00] hover:bg-[#ffd393] px-4 py-1 rounded font-bold">PROVISION</button>
                  </div>
                </div>
              </form>
            )}

            {filteredAirports.map((airport, index) => (
              <div 
                key={index} 
                className="bg-[#080f16] border border-[#2f353e] rounded-xl p-4 flex gap-4 items-center group hover:bg-[#2f353e]/25 transition-all w-full"
              >
                <div className="w-16 h-16 bg-[#1a2028] flex-shrink-0 border border-[#45474b]/50 rounded-lg overflow-hidden relative flex items-center justify-center">
                  <Plane className="w-8 h-8 text-[#909095] group-hover:text-[#ffd393] transition-colors" />
                  <div className="absolute inset-0 bg-[#ffd393]/5 mix-blend-overlay"></div>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-base font-bold text-[#ffd393]">{airport.icao}</span>
                    <span className="font-mono text-[11px] text-[#c6c6cb] truncate uppercase">{airport.name}</span>
                  </div>
                  <div className="flex gap-4 mt-2">
                    <span className="font-mono text-[10px] text-[#909095] flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#00e475]"></span>
                      RWY: {airport.runways}
                    </span>
                    <span className="font-mono text-[10px] text-[#909095] flex items-center gap-1">
                      <span className={`w-1.5 h-1.5 rounded-full ${airport.rules === 'IFR' ? 'bg-[#ffba43]' : 'bg-[#00e475]'}`}></span>
                      {airport.rules}
                    </span>
                    <span className="font-mono text-[10px] text-[#909095] hidden sm:inline">
                      ELEV: {airport.elevation}FT
                    </span>
                  </div>
                </div>
                <div className="flex flex-col text-right font-mono text-[10px] text-[#909095]">
                  <span>ATIS {airport.freqAtis}</span>
                  <span>TWR {airport.freqTwr}</span>
                </div>
              </div>
            ))}

            {filteredAirports.length === 0 && (
              <p className="text-center text-[#909095] my-auto font-mono text-xs">No airport found matching query.</p>
            )}
          </div>
        </div>

        {/* Download Action */}
        <button 
          onClick={downloadCharts}
          className="bg-[#1a2028] border border-[#45474b]/40 rounded-xl p-4 flex justify-between items-center group hover:bg-[#2f353e] transition-all relative overflow-hidden active:scale-98"
        >
          <div className="flex items-center gap-3">
            <Download className="text-[#c4c6cf] group-hover:text-[#00e475] transition-colors w-5 h-5" />
            <span className="font-mono text-xs font-bold text-[#c4c6cf]">DOWNLOAD OFFLINE AVIATION CHARTS</span>
          </div>
          <span className="font-mono text-[#909095] text-xs">1.2 GB SYSTEM FILE</span>

          {showNotification && (
            <div className="absolute inset-0 bg-[#00e475] text-[#00210b] flex items-center justify-center font-mono font-bold text-xs tracking-wider animate-fadeIn">
              <Check className="w-4 h-4 mr-2" />
              Charts saved offline on Local Flash (1.2 GB downloaded successfully)
            </div>
          )}
        </button>
      </section>

      {/* Right Column: Settings Panel (5 cols on desktop) */}
      <section className="md:col-span-5 flex flex-col gap-4">
        <div className="bg-[#1a2028] border border-[#45474b]/40 rounded-xl flex-1 flex flex-col shadow-lg overflow-hidden">
          <div className="p-4 border-b border-[#2f353e] flex items-center gap-2 bg-[#161c24]/50">
            <SettingsIcon className="text-[#ffd393] w-5 h-5" />
            <span className="font-mono text-xs font-bold text-[#ffd393] uppercase tracking-wider">AI Voice & Audio settings</span>
          </div>

          <div className="p-6 flex flex-col gap-8 flex-grow justify-around">
            
            {/* Synthesis toggle */}
            <div>
              <label className="font-mono text-[10px] tracking-wider text-[#909095] block mb-3 uppercase">SYNTHESIS ACCENT / REGIONAL SPEECH</label>
              <div className="grid grid-cols-3 gap-2">
                <button 
                  onClick={() => onChangeAccent('US')}
                  className={`border font-mono text-xs py-2.5 rounded-lg transition-all ${accent === 'US' ? 'bg-[#00e475]/10 border-[#00e475] text-[#00e475] shadow-[0_0_8px_rgba(0,228,117,0.3)]' : 'bg-[#080f16] border-[#45474b] text-[#c4c6cf] hover:bg-[#2f353e]'}`}
                >
                  US (Kore)
                </button>
                <button 
                  onClick={() => onChangeAccent('UK')}
                  className={`border font-mono text-xs py-2.5 rounded-lg transition-all ${accent === 'UK' ? 'bg-[#00e475]/10 border-[#00e475] text-[#00e475] shadow-[0_0_8px_rgba(0,228,117,0.3)]' : 'bg-[#080f16] border-[#45474b] text-[#c4c6cf] hover:bg-[#2f353e]'}`}
                >
                  UK (Zephyr)
                </button>
                <button 
                  onClick={() => onChangeAccent('ES')}
                  className={`border font-mono text-xs py-2.5 rounded-lg transition-all ${accent === 'ES' ? 'bg-[#00e475]/10 border-[#00e475] text-[#00e475] shadow-[0_0_8px_rgba(0,228,117,0.3)]' : 'bg-[#080f16] border-[#45474b] text-[#c4c6cf] hover:bg-[#2f353e]'}`}
                >
                  ES (Fenrir)
                </button>
              </div>

              {/* Voice Test button */}
              <button 
                onClick={speakTestText}
                className="mt-3 flex items-center justify-center gap-1.5 w-full py-1.5 rounded bg-[#2f353e]/40 border border-[#45474b] text-[11px] font-mono text-[#c6c6cb] hover:text-[#ffd393] hover:bg-[#2f353e] hover:border-[#ffd393] transition-all"
              >
                <Play className="w-3.5 h-3.5" />
                PLAY SAMPLES VOICE ({accent})
              </button>
            </div>

            {/* Cabin Noise slider */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <label className="font-mono text-[10px] tracking-wider text-[#909095] uppercase">Cabin noise floor simulation</label>
                <span className="font-mono text-xs font-bold text-[#ffd393]">{cabinNoise} dB</span>
              </div>
              
              <div className="flex items-center gap-3">
                <VolumeX className="text-[#909095] w-4 h-4" />
                <input 
                  className="w-full h-1.5 bg-[#080f16] rounded-full appearance-none cursor-pointer accent-[#ffd393]" 
                  max="80" 
                  min="0" 
                  type="range" 
                  value={cabinNoise}
                  onChange={(e) => onChangeCabinNoise(Number(e.target.value))}
                />
                <Volume2 className="text-[#909095] w-4 h-4" />
              </div>
              
              <div className="flex justify-between mt-2 font-mono text-[9px] text-[#909095]">
                <span>MUTE DECK</span>
                <span>MAX CABIN Jitter</span>
              </div>
            </div>

            {/* Regulation layout toggle */}
            <div className="flex justify-between items-center bg-[#080f16] border border-[#2f353e] rounded-lg p-4">
              <div className="flex flex-col">
                <span className="font-mono text-xs font-bold text-[#c4c6cf] flex items-center gap-1">
                  <FileCheck className="w-4 h-4 text-[#00e475]" />
                  PHRASEOLOGY STD
                </span>
                <span className="font-mono text-[9px] text-[#909095] mt-1">SFO / ICAO STANDARD RADIO LAWS</span>
              </div>
              
              {/* Custom switch slider */}
              <div 
                onClick={() => onChangePhraseologyStd(phraseologyStd === 'OACI' ? 'FAA' : 'OACI')}
                className="relative w-16 h-8 bg-[#2f353e] hover:bg-[#45474b] rounded-full cursor-pointer border border-[#c4c6cf]/10 transition-colors"
              >
                <div className={`absolute top-1 left-1 font-mono text-[9px] flex items-center justify-center font-bold h-6 w-8 rounded-full ${phraseologyStd === 'OACI' ? 'bg-[#00e475] text-[#00210b] translate-x-6' : 'bg-[#ffba43] text-[#432c00]'}`}>
                  {phraseologyStd}
                </div>
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
