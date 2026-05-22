import React, { useState, useEffect } from 'react';
import { 
  Trophy, 
  Activity, 
  ChevronRight, 
  Clock, 
  Mic, 
  Compass, 
  ShieldAlert,
  ArrowRight,
  TrendingUp,
  History,
  Sparkles,
  Share2,
  Download,
  Copy,
  Check,
  Instagram,
  Twitter,
  Linkedin,
  Layers,
  Globe,
  Radio,
  Sliders,
  CheckCircle2,
  Megaphone
} from 'lucide-react';
import { Tab, FlightScenario, FlightLogEntry } from '../types';

interface DashboardProps {
  onNavigateTab: (tab: Tab) => void;
  onLaunchScenario: (scenario: FlightScenario) => void;
  flightLogs: FlightLogEntry[];
}

export default function Dashboard({ onNavigateTab, onLaunchScenario, flightLogs }: DashboardProps) {
  // Compute average score
  const avgScore = flightLogs.length > 0 
    ? Math.round(flightLogs.reduce((sum, log) => sum + log.score, 0) / flightLogs.length)
    : 85;

  // Social Ads States
  const [activeAdIndex, setActiveAdIndex] = useState(0);
  const [adPlatform, setAdPlatform] = useState<'instagram' | 'twitter' | 'linkedin'>('instagram');
  const [sloganLang, setSloganLang] = useState<'es' | 'en'>('es');
  
  // Custom interactive headline text overlay
  const [customHeadline, setCustomHeadline] = useState('');
  
  // Simulator download / export sequence
  const [exportingState, setExportingState] = useState<'idle' | 'rendering' | 'completed'>('idle');
  const [exportPercent, setExportPercent] = useState(0);
  const [copiedText, setCopiedText] = useState(false);

  // Define 3 highly aesthetic advertisement templates with premium Unsplash aviation backgrounds
  const adTemplates = [
    {
      id: 'atc-launch',
      name: 'SkyTalk AI 2.4 - Launch Day',
      tagline: 'SISTEMA DE ENTRENAMIENTO ATC POR VIRTUAL CO-PILOTO',
      image: 'https://images.unsplash.com/photo-1436491865332-7a61a109cc05?auto=format&fit=crop&q=80&w=800',
      esHeadline: 'DOMINA LAS TRANSMISIONES DE RADIO CON IA',
      enHeadline: 'CONQUER COCKPIT RADIO WITH REAL-TIME AI',
      benefits: ['Speech Recognition', 'Phraseology Scouring', 'Offline Local Fallback'],
      promoCode: 'SKYLAUNCH24',
      esSlogan: 'Dile adiós para siempre al miedo a la radio. Aprende fraseología bilingüe en cabinas realistas.',
      enSlogan: 'Erase ATC microphone anxiety. Command airspaces with professional grade structured feedback.'
    },
    {
      id: 'clearance-pro',
      name: 'IFR Clearances - Elite Prep',
      tagline: 'PREPARACIÓN PARA EXAMEN IFR & VFR DIRECTO',
      image: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&q=80&w=800',
      esHeadline: 'TUS AUTORIZACIONES RÁPIDAS Y CONFIGURADAS',
      enHeadline: 'FAST TRACK COMPLEX DEPARTURE READBACKS',
      benefits: ['Altitude Deviation Sensor', 'Transponder Sync Feedback', 'Simulated Live ATIS Broadcasts'],
      promoCode: 'CLEARPRO45',
      esSlogan: 'Simulaciones realistas con reportes METAR e informes automáticos del tiempo en tu destino de vuelo.',
      enSlogan: 'High precision voice analysis compares your readback with actual FAA/ICAO clearance directives.'
    },
    {
      id: 'fuel-emergency',
      name: 'Emergency Mode - Survival Ops',
      tagline: 'SIMULACRO BAJO PRESIÓN CON FALLO TÉCNICO',
      image: 'https://images.unsplash.com/photo-1483375801501-373c2474dbb1?auto=format&fit=crop&q=80&w=800',
      esHeadline: 'GESTIÓN DE CRISIS EN TU CABINA DE MANDO',
      enHeadline: 'STRESS TEST COCKPIT REASONING & MAYDAY',
      benefits: ['Fuel depletion scenarios', 'Transponder Standby warning', 'Urgency Call practice'],
      promoCode: 'MAYDAYPILOT',
      esSlogan: 'Entrena con combustible bajo y vientos de cola inesperados antes de tu próximo toque y despegue.',
      enSlogan: 'Train with low fuel emergencies and bad weather anomalies. Stand out under absolute high stress conditions.'
    }
  ];

  const currentTemplate = adTemplates[activeAdIndex];

  // Slogan social network text to copy
  const socialShareTexts = {
    es: `📣 ¡Mira Skytalk AI! El simulador de comunicación ATC y fraseología bilingüe por Inteligencia Artificial. Me ayuda a estudiar y practicar readbacks de forma profesional con un 88% de precisión en cabina. Usa mi código: ${currentTemplate.promoCode} ✨ #Aviation #PilotTraining #Simulacion #FAA`,
    en: `📣 Check out SkyTalk AI! The ultimate bilingual ATC radio simulator with voice analysis. Practice real IFR clearance delivery and METAR decoding. Use promo code: ${currentTemplate.promoCode} ✨ #AvGeek #FlightSimulator #ATC #Aviation`
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(socialShareTexts[sloganLang]);
    setCopiedText(true);
    setTimeout(() => setCopiedText(false), 2500);
  };

  const handleSimulateExport = () => {
    if (exportingState !== 'idle') return;
    setExportingState('rendering');
    setExportPercent(0);

    const interval = setInterval(() => {
      setExportPercent(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setExportingState('completed');
          return 100;
        }
        return prev + 10;
      });
    }, 150);
  };

  return (
    <div className="flex-1 flex flex-col gap-8 w-full max-w-7xl mx-auto py-2 pb-24">
      
      {/* Pilot Welcome Screen / Premium Hero Banner */}
      <section className="relative bg-[#161c24] border border-[#45474b]/40 rounded-2xl overflow-hidden shadow-2xl p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-8 animate-fadeIn">
        {/* Subtle glowing elements */}
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-[#00e475]/[0.02] rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 right-10 w-96 h-96 bg-[#ffba43]/[0.02] rounded-full blur-3xl pointer-events-none"></div>
        
        {/* Tech Grid Background Lines */}
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none" style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: '16px 16px' }} />
        
        {/* Decorative runway approach lights at the bottom of the banner */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-[#00e475]/40 to-transparent" />
        
        {/* Left Side: Status Profile */}
        <div className="flex items-start md:items-center gap-5 z-10">
          <div className="relative shrink-0">
            <div className="w-16 h-16 rounded-2xl bg-[#0e141b] border-2 border-[#00e475] flex items-center justify-center shadow-[0_0_20px_rgba(0,228,117,0.15)] overflow-hidden">
              <Trophy className="text-[#00e475] w-8 h-8 animate-pulse" />
            </div>
            {/* Online badge */}
            <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-[#00e475] border-2 border-[#161c24] rounded-full flex items-center justify-center">
              <span className="w-1.5 h-1.5 bg-white rounded-full animate-ping" />
            </span>
          </div>

          <div className="flex flex-col gap-1">
            <div className="flex items-center gap-2">
              <span className="font-mono text-[9px] tracking-widest font-extrabold px-2 py-0.5 bg-[#00e475]/10 text-[#00e475] rounded border border-[#00e475]/20 uppercase">
                PILOTO EN ENTRENAMIENTO
              </span>
              <span className="font-mono text-[9px] text-[#909095]">ID: N123PH</span>
            </div>
            <h2 className="text-2xl md:text-3xl font-extrabold text-[#dde3ee] tracking-tight font-sans">
              ¡Buen Vuelo, Capitán!
            </h2>
            <p className="text-sm text-[#909095] max-w-md font-sans">
              Fraseología bilingüe en tiempo real. Configura tus reportes y comparte tus logros de vuelo en redes.
            </p>
          </div>
        </div>

        {/* Right Side: Quick Stats Engine */}
        <div className="bg-[#0e141b]/90 border border-[#2f353e] px-6 py-4 rounded-xl flex items-center gap-6 divide-x divide-[#45474b]/30 z-10 shadow-lg min-w-[280px]">
          <div className="flex flex-col justify-center">
            <span className="text-[10px] font-mono tracking-wider text-[#909095] uppercase font-bold">Horas de Vuelo</span>
            <span className="text-2xl font-mono font-bold text-[#c4c6cf] mt-1 relative inline-flex items-baseline gap-1">
              042.5 <span className="text-[11px] text-[#ffba43]">HRS</span>
            </span>
          </div>
          <div className="flex flex-col pl-6">
            <span className="text-[10px] font-mono tracking-wider text-[#909095] uppercase font-bold">Próximo Rating</span>
            <span className="text-2xl font-mono font-bold text-[#ffd393] mt-1">IFR PREP</span>
          </div>
          <div className="flex flex-col pl-6">
            <span className="text-[10px] font-mono tracking-wider text-[#909095] uppercase font-bold">Puntuación</span>
            <span className="text-2xl font-mono font-bold text-[#00e475] mt-1">{avgScore}%</span>
          </div>
        </div>
      </section>

      {/* CORE TELEMETRY PANEL SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Side Column: Telemetry Performance Charts */}
        <section className="lg:col-span-5 bg-[#161c24] border border-[#45474b]/40 rounded-xl p-6 flex flex-col gap-6 shadow-xl w-full">
          <div className="flex justify-between items-center border-b border-[#45474b]/20 pb-3">
            <span className="font-mono text-xs font-bold tracking-widest text-[#909095] uppercase flex items-center gap-2">
              <Activity className="text-[#00e475] w-4.5 h-4.5" />
              RENDIMIENTO TELEMETRÍA
            </span>
            <span className="text-white font-mono text-[9px] bg-[#2f353e] px-2 py-0.5 rounded uppercase">COM1 FEED</span>
          </div>

          <div className="grid grid-cols-2 gap-6 py-4 justify-items-center items-center">
            
            {/* Dial accurate phraseology */}
            <div className="flex flex-col items-center gap-2">
              <div className="relative w-24 h-24 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" stroke="#0e141b" strokeWidth="7" fill="transparent" />
                  <circle cx="50" cy="50" r="40" stroke="#00e475" strokeWidth="7" fill="transparent" 
                    strokeDasharray="251.2" strokeDashoffset={251.2 * (1 - 0.88)} 
                    strokeLinecap="round" className="drop-shadow-[0_0_10px_rgba(0,228,117,0.4)]"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-mono font-extrabold text-[#00e475]">88%</span>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold text-center text-[#c6c6cb] uppercase mt-1 leading-normal">
                Fraseología
              </span>
            </div>

            {/* Dial fluent readbacks */}
            <div className="flex flex-col items-center gap-2">
              <div className="relative w-24 h-24 flex items-center justify-center">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="40" stroke="#0e141b" strokeWidth="7" fill="transparent" />
                  <circle cx="50" cy="50" r="40" stroke="#ffba43" strokeWidth="7" fill="transparent" 
                    strokeDasharray="251.2" strokeDashoffset={251.2 * (1 - 0.72)} 
                    strokeLinecap="round" className="drop-shadow-[0_0_10px_rgba(255,186,67,0.4)]"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-xl font-mono font-extrabold text-[#ffba43]">72%</span>
                </div>
              </div>
              <span className="text-[10px] font-mono font-bold text-center text-[#c6c6cb] uppercase mt-1 leading-normal">
                Fluidez y Cadencia
              </span>
            </div>

          </div>

          <div className="pt-4 border-t border-[#45474b]/20">
            <div className="flex justify-between text-[10px] font-mono text-[#c6c6cb] mb-1.5 uppercase font-bold">
              <span>FASE ACADÉMICA</span>
              <span className="text-[#00e475]">PROGRESO RECOMENDADO</span>
            </div>
            <div className="h-2 w-full bg-[#0e141b] rounded-full overflow-hidden flex">
              <div className="bg-[#00e475] h-full" style={{ width: '45%' }} />
              <div className="bg-[#ffba43] h-full animate-pulse" style={{ width: '25%' }} />
            </div>
          </div>
        </section>

        {/* Right Side Column: Training Dials + Flight Logs Table */}
        <section className="lg:col-span-7 flex flex-col gap-6 w-full">
          
          <div className="flex justify-between items-center">
            <span className="font-mono text-xs font-bold tracking-widest text-[#909095] uppercase">
              SELECCIÓN RÁPIDA DE DRILLS
            </span>
            <span className="text-[#00e475] font-mono text-[10px] uppercase font-bold">3 ESCENARIOS LISTOS</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {/* Guided Mode card */}
            <button 
              onClick={() => onLaunchScenario('initialization')}
              className="bg-[#161c24] border border-[#45474b]/40 rounded-xl p-5 text-left flex flex-col gap-4 hover:border-[#00e475]/60 hover:bg-[#2f353e]/15 transition-all group relative overflow-hidden shadow-lg active:scale-98 cursor-pointer"
            >
              <div className="absolute top-0 right-0 w-16 h-16 bg-[#00e475]/5 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-150"></div>
              <Compass className="text-[#00e475] w-8 h-8 group-hover:rotate-12 transition-transform duration-300" />
              <div>
                <h4 className="text-base font-bold text-[#dde3ee] font-mono uppercase tracking-wide">Paso a Paso</h4>
                <p className="text-[10px] font-mono tracking-widest text-[#909095] uppercase mt-1">Guía Guiada IFR/VFR</p>
              </div>
              <div className="pt-2 flex items-center justify-between w-full border-t border-[#45474b]/20 mt-auto">
                <span className="text-[9px] font-mono font-bold tracking-wider px-2 py-0.5 bg-[#2f353e] rounded text-[#dde3ee] uppercase border border-[#45474b]/40">RECOMENDADO</span>
                <ArrowRight className="text-[#00e475] w-4.5 h-4.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all animate-pulse" />
              </div>
            </button>

            {/* Free Mode card */}
            <button 
              onClick={() => onLaunchScenario('tower')}
              className="bg-[#161c24] border border-[#45474b]/40 rounded-xl p-5 text-left flex flex-col gap-4 hover:border-[#ffd393]/60 hover:bg-[#2f353e]/15 transition-all group relative overflow-hidden shadow-lg active:scale-98 cursor-pointer"
            >
              <Mic className="text-[#ffd393] w-8 h-8 group-hover:scale-105 transition-transform" />
              <div>
                <h4 className="text-base font-bold text-[#dde3ee] font-mono uppercase tracking-wide">Modo Libre</h4>
                <p className="text-[10px] font-mono tracking-widest text-[#909095] uppercase mt-1">Simulación Directa ATC</p>
              </div>
              <div className="pt-2 flex items-center justify-between w-full border-t border-[#45474b]/20 mt-auto">
                <span className="text-[9px] font-mono font-bold tracking-wider px-2 py-0.5 bg-[#2f353e] rounded text-[#dde3ee] uppercase border border-[#45474b]/40">SIN LÍMITES</span>
                <ArrowRight className="text-[#ffd393] w-4.5 h-4.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
              </div>
            </button>

            {/* Emergency Scenarios card */}
            <button 
              onClick={() => onLaunchScenario('fuel')}
              className="bg-[#161c24] border border-[#ff4d4d]/30 rounded-xl p-5 text-left flex flex-col gap-4 hover:border-[#ff4d4d]/60 hover:bg-[#2f353e]/15 transition-all group relative overflow-hidden shadow-lg active:scale-98 cursor-pointer"
            >
              <div className="absolute top-0 right-0 w-16 h-16 bg-[#ff4d4d]/5 rounded-bl-full -mr-8 -mt-8 transition-transform group-hover:scale-150"></div>
              <ShieldAlert className="text-[#ff4d4d] w-8 h-8 group-hover:scale-110 group-hover:animate-pulse transition-all" />
              <div>
                <h4 className="text-base font-bold text-[#dde3ee] font-mono uppercase tracking-wide">Emergencias</h4>
                <p className="text-[10px] font-mono tracking-widest text-[#909095] uppercase mt-1">Combustible & Mayday</p>
              </div>
              <div className="pt-2 flex items-center justify-between w-full border-t border-[#45474b]/20 mt-auto">
                <span className="text-[9px] font-mono font-bold tracking-wider px-2 py-0.5 bg-[#93000a]/20 text-[#ffb4ab] rounded border border-[#ffb4ab]/30 uppercase">AVANZADO</span>
                <ArrowRight className="text-[#ff4d4d] w-4.5 h-4.5 opacity-0 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
              </div>
            </button>
          </div>

          {/* Historical Logs List */}
          <div className="bg-[#161c24] border border-[#45474b]/40 rounded-xl flex flex-col overflow-hidden shadow-xl flex-grow md:max-h-[170px]">
            <div className="p-4 border-b border-[#45474b]/30 bg-[#2f353e]/20 flex justify-between items-center">
              <h3 className="text-xs font-mono font-bold tracking-widest text-[#dde3ee] uppercase flex items-center gap-2">
                <History className="w-4 h-4 text-[#ffd393]" />
                HISTORIAL DE COCKPIT LOGS
              </h3>
              <span className="text-[10px] font-mono text-[#909095]">{flightLogs.length} Ejercicios</span>
            </div>
            
            <div className="flex flex-col flex-grow overflow-y-auto divide-y divide-[#45474b]/15">
              {/* Header Titles */}
              <div className="grid grid-cols-4 gap-2 px-6 py-2.5 font-mono text-[9px] tracking-wider text-[#909095] bg-[#0e141b]/40">
                <div>AEROPUERTO</div>
                <div className="col-span-2">CATEGORÍA DEL ENTRENAMIENTO</div>
                <div className="text-right">CALIFICACIÓN</div>
              </div>

              {/* Data Rows */}
              {flightLogs.slice(0, 3).map((entry, index) => (
                <div 
                  key={index}
                  className="grid grid-cols-4 gap-2 px-6 py-2.5 items-center hover:bg-[#2f353e]/10 transition-colors text-xs font-mono"
                >
                  <div className="text-[#00e475] font-bold">{entry.airport}</div>
                  <div className="col-span-2 text-[#dde3ee] uppercase">{entry.type}</div>
                  <div className={`text-right font-extrabold ${entry.score >= 85 ? 'text-[#00e475]' : 'text-[#ffba43]'}`}>
                    {entry.score}%
                  </div>
                </div>
              ))}

              {flightLogs.length === 0 && (
                <div className="p-6 text-center text-[#909095] font-mono text-xs">
                  Sin registros válidos todavía. ¡Prueba los drills del simulador!
                </div>
              )}
            </div>
          </div>

        </section>
      </div>

      {/* NEW INTERACTIVE SOCIAL MEDIA ADVERTISEMENTS HUB (PUBLICIDADES PARA REDES SOCIALES) */}
      <section className="bg-gradient-to-b from-[#161c24] to-[#0e141b] border border-[#45474b]/40 rounded-2xl p-6 md:p-8 flex flex-col gap-6 shadow-2xl relative">
        <div className="flex items-center gap-3 border-b border-[#45474b]/20 pb-4">
          <div className="p-2 bg-[#ffba43]/10 border border-[#ffba43]/20 text-[#ffba43] rounded-lg">
            <Megaphone className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-[#dde3ee] font-sans">
              Kit de Publicidad & Medios para Redes Sociales
            </h3>
            <span className="font-mono text-[9px] text-[#909095] uppercase tracking-widest mt-0.5 block">
              Genera, visualiza y comparte tus plantillas publicitarias oficiales de SkyTalk AI
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Left Panel controls (interactive editor) */}
          <div className="lg:col-span-5 flex flex-col gap-5">
            
            {/* Step 1: Template selection */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono font-bold tracking-wider text-[#909095] uppercase">
                1. Selecciona la Plantilla de Diseño
              </label>
              <div className="flex flex-col gap-2">
                {adTemplates.map((ad, idx) => (
                  <button
                    key={ad.id}
                    onClick={() => {
                      setActiveAdIndex(idx);
                      // Reset states
                      setExportingState('idle');
                    }}
                    className={`text-left p-3 rounded-lg border font-mono text-xs transition-all flex items-center justify-between cursor-pointer ${
                      activeAdIndex === idx 
                        ? 'bg-[#ffba43]/10 border-[#ffba43] text-[#ffba43] shadow-md' 
                        : 'bg-[#0e141b] border-[#45474b]/30 text-[#c6c6cb] hover:border-[#ffba43]/40'
                    }`}
                  >
                    <span>{ad.name}</span>
                    <Sparkles className={`w-3.5 h-3.5 ${activeAdIndex === idx ? 'text-[#ffba43] opacity-100' : 'opacity-0'}`} />
                  </button>
                ))}
              </div>
            </div>

            {/* Step 2: Choose layout platform */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono font-bold tracking-wider text-[#909095] uppercase">
                2. Formato de Plataforma (Red Social)
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'instagram', icon: <Instagram className="w-4 h-4" />, label: 'Instagram (1:1)' },
                  { id: 'twitter', icon: <Twitter className="w-4 h-4" />, label: 'Twitter (16:9)' },
                  { id: 'linkedin', icon: <Linkedin className="w-4 h-4" />, label: 'LinkedIn Banner' }
                ].map(plat => (
                  <button
                    key={plat.id}
                    onClick={() => {
                      setAdPlatform(plat.id as any);
                      setExportingState('idle');
                    }}
                    className={`py-2 px-1 rounded-lg border font-mono text-[10px] flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                      adPlatform === plat.id 
                        ? 'bg-[#00e475]/10 border-[#00e475] text-[#00e475]' 
                        : 'bg-[#0e141b] border-[#45474b]/30 text-[#dde3ee] hover:bg-[#2f353e]/10'
                    }`}
                  >
                    {plat.icon}
                    <span>{plat.label}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Step 3: Choose Slogan Language */}
            <div className="flex flex-col gap-2">
              <label className="text-[10px] font-mono font-bold tracking-wider text-[#909095] uppercase">
                3. Idioma del Eslogan Promocional
              </label>
              <div className="flex gap-2">
                <button
                  onClick={() => setSloganLang('es')}
                  className={`flex-1 py-1.5 px-3 rounded-lg border font-mono text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    sloganLang === 'es' ? 'bg-[#ffba43] text-[#432c00] border-[#ffba43] font-bold' : 'bg-[#0e141b] border-[#45474b]/30 text-[#dde3ee] hover:bg-[#2f353e]/10'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  Español
                </button>
                <button
                  onClick={() => setSloganLang('en')}
                  className={`flex-1 py-1.5 px-3 rounded-lg border font-mono text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    sloganLang === 'en' ? 'bg-[#ffba43] text-[#432c00] border-[#ffba43] font-bold' : 'bg-[#0e141b] border-[#45474b]/30 text-[#dde3ee] hover:bg-[#2f353e]/10'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  FAA English
                </button>
              </div>
            </div>

            {/* Custom overlay headline input */}
            <div className="flex flex-col gap-1.5">
              <label className="text-[10px] font-mono font-bold tracking-wider text-[#909095] uppercase">
                Modificar Título Personalizado (Opcional)
              </label>
              <input
                type="text"
                placeholder="Presiona para escribir tu frase..."
                maxLength={42}
                value={customHeadline}
                onChange={e => setCustomHeadline(e.target.value)}
                className="bg-[#0e141b] border border-[#45474b]/40 rounded p-2.5 text-xs font-mono text-[#00e475] focus:outline-none focus:border-[#00e475]"
              />
            </div>

            {/* Social sharing actions */}
            <div className="flex flex-col gap-2 pt-3 border-t border-[#45474b]/20 mt-2">
              <button
                onClick={handleSimulateExport}
                disabled={exportingState === 'rendering'}
                className="w-full py-3 bg-[#00e475] hover:bg-[#62ff96] text-[#00210b] font-mono font-bold text-xs uppercase rounded-lg tracking-wider flex items-center justify-center gap-2 transition-all active:scale-98 shadow-md cursor-pointer"
              >
                <Download className="w-4 h-4" />
                {exportingState === 'rendering' ? `GUARDANDO DISEÑO (${exportPercent}%)` : 'DESCARGAR RECURSO DE PRENSA'}
              </button>

              <button
                onClick={handleCopyCode}
                className="w-full py-2.5 border border-[#45474b] hover:border-[#ffd393] bg-[#0e141b] text-[#c6c6cb] hover:text-[#ffd393] font-mono text-xs rounded-lg transition-all flex items-center justify-center gap-2 active:scale-95 cursor-pointer"
              >
                {copiedText ? (
                  <>
                    <Check className="w-4 h-4 text-[#00e475]" />
                    ¡COPIADO AL PORTAPAPELES!
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    COPIAR POST COMPLETO PARA CONTROLADORES
                  </>
                )}
              </button>
            </div>

          </div>

          {/* Right Panel preview render frame (Highly stylized CSS card mockup) */}
          <div className="lg:col-span-7 flex flex-col gap-3 justify-center">
            <span className="text-[10px] font-mono font-bold tracking-wider text-[#909095] uppercase">
              Vista Previa en Tiempo Real de la Tarjeta Publicitaria
            </span>

            {/* Absolute container that scales its aspect ratio depending on configuration */}
            <div className="bg-[#0e141b] border border-[#45474b]/30 p-4 rounded-xl flex items-center justify-center min-h-[360px] shadow-inner relative overflow-hidden">
              <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: "radial-gradient(#ffffff 1px, transparent 1px)", backgroundSize: '12px 12px' }} />
              
              {/* Dynamic Ad Preview Element */}
              <div 
                id="social-ad-graphic"
                className={`relative bg-[#0e141b] border-2 border-[#161c24] rounded-lg overflow-hidden shadow-2xl transition-all duration-300 transform outline outline-1 outline-[#45474b]/20 ${
                  adPlatform === 'instagram' 
                    ? 'w-[300px] aspect-square flex flex-col justify-between p-4' 
                    : adPlatform === 'twitter'
                      ? 'w-[420px] aspect-[16/9] flex flex-col justify-between p-5'
                      : 'w-[480px] aspect-[21/9] flex flex-col justify-between p-4'
                }`}
              >
                {/* Background image component overlayed with high opacity darkened layer */}
                <div 
                  className="absolute inset-0 bg-cover bg-center brightness-[0.22] mix-blend-luminosity hover:scale-105 transition-transform duration-1000"
                  style={{ backgroundImage: `url('${currentTemplate.image}')` }}
                />

                {/* Cyber tech layout outlines */}
                <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-[#ffd393]/30 to-transparent" />
                
                {/* Graphic element metadata layout overlay */}
                <div className="relative z-10 flex justify-between items-start">
                  
                  {/* Brand & platform tag */}
                  <div className="flex items-center gap-1.5">
                    <div className="w-5 h-5 bg-[#0e141b] border border-[#00e475] rounded flex items-center justify-center">
                      <Radio className="w-3 h-3 text-[#00e475]" />
                    </div>
                    <div>
                      <span className="font-mono text-[7px] tracking-wider text-white font-extrabold uppercase leading-none block">
                        SkyTalk AI
                      </span>
                      <span className="font-mono text-[5px] text-[#00e475] leading-none uppercase tracking-[0.15em] block mt-0.5">
                        Cockpit Series
                      </span>
                    </div>
                  </div>

                  {/* Active telemetry parameters on advertisement */}
                  <div className="flex flex-col text-right font-mono text-[5.5px] text-[#909095]">
                    <span>SYS: STANDBY</span>
                    <span className="text-[#00e475] font-bold">LINK_OK</span>
                  </div>
                </div>

                {/* Slogan and graphic messaging box */}
                <div className="relative z-10 my-auto flex flex-col items-center text-center px-2">
                  <div className="text-[6.5px] font-mono text-[#ffba43] font-bold tracking-[0.25em] mb-1.5 uppercase leading-none">
                    {currentTemplate.tagline}
                  </div>
                  
                  <h4 className="text-sm font-extrabold tracking-wide text-white leading-tight font-sans drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] uppercase">
                    {customHeadline.trim() || (sloganLang === 'es' ? currentTemplate.esHeadline : currentTemplate.enHeadline)}
                  </h4>

                  <p className="text-[7.5px] text-[#c6c6cb] max-w-[280px] leading-relaxed mt-2 text-center drop-shadow-[0_1px_2px_rgba(0,0,0,0.6)] font-sans font-medium line-clamp-2 md:line-clamp-none">
                    {sloganLang === 'es' ? currentTemplate.esSlogan : currentTemplate.enSlogan}
                  </p>
                </div>

                {/* Core pilots benefits checkmarks or code tag */}
                <div className="relative z-10 flex justify-between items-center border-t border-[#45474b]/30 pt-2 font-mono">
                  
                  {/* List benefits or checkmarks */}
                  <div className="flex gap-2">
                    {currentTemplate.benefits.slice(0, 2).map((b, idx) => (
                      <span key={idx} className="text-[5.5px] text-white flex items-center gap-0.5 opacity-90">
                        <CheckCircle2 className="w-1.5 h-1.5 text-[#00e475]" />
                        {b}
                      </span>
                    ))}
                  </div>

                  {/* Promotion Code info */}
                  <div className="flex items-center gap-1 bg-[#1a2028]/80 px-1.5 py-0.5 rounded border border-[#45474b]/30">
                    <span className="text-[5.5px] text-[#909095]">PROMO:</span>
                    <span className="text-[6px] font-bold text-[#ffba43]">{currentTemplate.promoCode}</span>
                  </div>
                </div>
              </div>

              {/* simulated state downloading loader absolute card */}
              {exportingState === 'rendering' && (
                <div className="absolute inset-0 bg-[#0e141b]/95 flex flex-col items-center justify-center gap-3 z-30 animate-fadeIn select-none p-6">
                  <div className="w-10 h-10 rounded-full border-2 border-t-[#00e475] border-[#2f353e] animate-spin"></div>
                  <h4 className="font-mono text-xs font-bold text-[#dde3ee] uppercase tracking-wider">
                    Renderizando activos vectoriales...
                  </h4>
                  <div className="w-48 h-1.5 bg-[#161c24] rounded-full overflow-hidden border border-[#45474b]/20 mt-1">
                    <div className="bg-[#00e475] h-full transition-all duration-150" style={{ width: `${exportPercent}%` }}></div>
                  </div>
                  <span className="font-mono text-[9px] text-[#00e475]">{exportPercent}% COMPILADO</span>
                </div>
              )}

              {exportingState === 'completed' && (
                <div className="absolute inset-0 bg-[#0e141b]/95 flex flex-col items-center justify-center gap-2 z-30 animate-scaleUp text-center p-6 select-none">
                  <div className="w-12 h-12 rounded-full bg-[#00e475]/10 border border-[#00e475] flex items-center justify-center text-[#00e475] mb-2 shadow-lg shadow-[#00e475]/10">
                    <Check className="w-6 h-6" />
                  </div>
                  <h4 className="font-mono text-sm font-bold text-[#00e475] uppercase">
                    ¡DESCARGA EXITOSA!
                  </h4>
                  <p className="font-mono text-[9px] text-[#c6c6cb] max-w-xs leading-normal">
                    El diseño publicitario "{currentTemplate.name}" se guardó en formato compatible con tu red {adPlatform.toUpperCase()}.
                  </p>
                  <button
                    onClick={() => setExportingState('idle')}
                    className="mt-3 px-4 py-1.5 bg-[#2f353e] font-mono text-[9px] font-bold uppercase rounded border border-[#45474b] text-[#dde3ee] hover:text-[#00e475] transition-colors cursor-pointer"
                  >
                    GENERAR OTRO DISEÑO
                  </button>
                </div>
              )}

            </div>
          </div>

        </div>

      </section>

    </div>
  );
}
