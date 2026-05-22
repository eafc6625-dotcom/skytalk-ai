import React, { useState } from 'react';
import { 
  Rocket, 
  CheckCircle, 
  ChevronRight, 
  Star, 
  Plane, 
  Info,
  ShieldCheck,
  Smartphone,
  Check,
  TrendingUp,
  Cpu,
  RefreshCw,
  Mail,
  Compass
} from 'lucide-react';

export default function Publish() {
  const [publishingState, setPublishingState] = useState<'idle' | 'uploading' | 'completed'>('idle');
  const [percent, setPercent] = useState(0);
  const [publishLogs, setPublishLogs] = useState<string[]>([]);
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const startPublishing = () => {
    if (publishingState !== 'idle') return;
    setPublishingState('uploading');
    setPercent(0);
    setPublishLogs(['Initializing secure store uplink...', 'Encrypting binary assets...']);

    const logs = [
      'Authenticating certificates with FAA and ICAO developer keys...',
      'Verifying cockpit telemetry module compliance (v2.4.0)...',
      'Optimizing navigation charts maps cache (AIRAC 2403)...',
      'Injecting AI assisted code-switching voice translation assets...',
      'Validating sandbox testing suite (100% test pass)...',
      'Pushing build to global App Store servers...',
      'Uplink release established. AeroCommand Pro is now live!'
    ];

    let currentPercent = 0;
    const interval = setInterval(() => {
      currentPercent += 5;
      setPercent(currentPercent);

      const logIndex = Math.floor((currentPercent / 100) * logs.length);
      if (logs[logIndex] && !publishLogs.includes(logs[logIndex])) {
        setPublishLogs(prev => [...prev, logs[logIndex]]);
      }

      if (currentPercent >= 100) {
        clearInterval(interval);
        setPublishingState('completed');
      }
    }, 150);
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setIsSubscribed(true);
  };

  return (
    <div className="flex-grow max-w-7xl mx-auto w-full px-4 md:px-6 py-4 flex flex-col gap-8 pb-32">
      
      {/* Hero Section Pitch Panel */}
      <section className="relative rounded-2xl border border-[#45474b]/40 overflow-hidden min-h-[460px] flex items-center justify-center p-8 bg-[#161c24]/50">
        <div className="absolute inset-0 bg-cover bg-center brightness-[0.25] mix-blend-luminosity" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&q=80&w=2000')" }}></div>
        <div className="absolute inset-0 bg-gradient-to-b from-[#0e141b]/80 via-transparent to-[#0e141b]/95"></div>
        
        <div className="relative z-10 max-w-3xl text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 mb-5 border border-[#00e475] bg-[#00e475]/10 rounded font-mono text-[10px] text-[#00e475] tracking-[0.2em]">
            <Cpu className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '6s' }} />
            SISTEMA ACTIVO // CO-PILOTO IA
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-[#dde3ee] leading-tight mb-4">
            Domina el Aire con <span className="text-[#ffd393] italic">SkyTalk AI</span>
          </h1>
          <p className="font-sans text-base text-[#c6c6cb] max-w-2xl leading-relaxed mb-8">
            El primer copiloto ATC impulsado por IA para pilotos que buscan precisión absoluta en sus comunicaciones. Fraseografía bilingüe automática en tiempo real.
          </p>
          
          <div className="flex gap-4">
            <button 
              onClick={startPublishing}
              className="px-6 py-3.5 bg-[#00e475] text-[#00210b] font-mono font-bold text-xs uppercase rounded-lg tracking-wider hover:bg-[#62ff96] transition-all flex items-center gap-2 active:scale-95 shadow-[0_0_15px_rgba(0,228,117,0.3)]"
            >
              <Rocket className="w-4.5 h-4.5" />
              Empezar Entrenamiento
            </button>
            <a 
              href="#store-preview"
              className="px-6 py-3.5 border border-[#45474b] bg-[#1a2028]/90 text-[#c6c6cb] hover:text-[#ffd393] hover:border-[#ffd393] font-mono text-xs rounded-lg transition-all"
            >
              Ver Demostración
            </a>
          </div>
        </div>
      </section>

      {/* Main Column Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-8">
        
        {/* Left Column: Readiness checklist */}
        <section className="md:col-span-5 flex flex-col gap-4">
          <div className="flex justify-between items-center mb-1">
            <h2 className="font-mono text-xs font-bold tracking-widest text-[#909095] uppercase">Module Readiness Checklist</h2>
            <span className="text-[#00e475] font-mono text-xs font-bold">STATUS: ALL GREEN</span>
          </div>

          <div className="flex flex-col gap-3">
            {[
              { name: 'Training Dashboard', version: 'v2.4.0 • COMPLETED', icon: <CheckCircle className="text-[#00e475] w-5 h-5" /> },
              { name: 'ATC Simulator', version: 'v1.1.2 • INTEGRATED', icon: <CheckCircle className="text-[#00e475] w-5 h-5" /> },
              { name: 'NavData Charts', version: 'AIRAC 2403 • ACTIVE', icon: <CheckCircle className="text-[#00e475] w-5 h-5" /> },
              { name: 'Fuel Management', version: 'v0.9.8 • OPTIMIZED', icon: <CheckCircle className="text-[#00e475] w-5 h-5 text-shadow-glow" /> }
            ].map((col, index) => (
              <div 
                key={index} 
                className="bg-gradient-to-r from-[#1a2028] to-[#161c24] border border-[#45474b]/30 p-4 rounded-xl flex items-center justify-between shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-[#161c24] rounded-lg flex items-center justify-center border border-[#45474b]/30">
                    {col.icon}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-[#dde3ee] font-mono">{col.name}</h4>
                    <p className="font-mono text-[10px] text-[#909095] mt-1 uppercase">{col.version}</p>
                  </div>
                </div>
                <ChevronRight className="text-[#909095] w-4 h-4" />
              </div>
            ))}
          </div>

          {/* Action deployment controller */}
          <div className="bg-[#1a2028] border border-[#45474b]/40 rounded-xl p-6 flex flex-col items-center gap-4 mt-4 shadow-xl">
            <h3 className="font-mono text-sm font-bold text-[#dde3ee] uppercase tracking-wide">Publish Cockpit Build</h3>
            <p className="text-center text-[#c6c6cb] text-xs font-sans leading-relaxed">
              Verify simulated systems and build package files before staging release on virtual market.
            </p>

            {publishingState === 'idle' && (
              <button 
                onClick={startPublishing}
                className="w-full py-4 bg-[#00e475] hover:bg-[#62ff96] text-[#00210b] font-mono font-bold text-xs uppercase rounded-lg tracking-wider flex items-center justify-center gap-2 transition-all active:scale-98 shadow-[0_0_15px_rgba(0,228,117,0.2)]"
              >
                <Rocket className="w-4 h-4" />
                Publicar en Tiendas
              </button>
            )}

            {publishingState === 'uploading' && (
              <div className="w-full flex flex-col gap-3">
                <div className="flex justify-between items-center font-mono text-xs text-[#c6c6cb]">
                  <span className="flex items-center gap-1.5">
                    <RefreshCw className="w-3.5 h-3.5 animate-spin text-[#ffd393]" />
                    Staging build release...
                  </span>
                  <span className="font-bold text-[#00e475]">{percent}%</span>
                </div>
                <div className="h-1.5 w-full bg-[#080f16] rounded-full overflow-hidden">
                  <div className="bg-[#00e475] h-full transition-all duration-150" style={{ width: `${percent}%` }} />
                </div>
                <div className="bg-[#080f16] rounded p-3 h-24 overflow-y-auto font-mono text-[9px] text-[#909095] border border-[#45474b]/30">
                  {publishLogs.map((log, lIdx) => (
                    <div key={lIdx} className="leading-tight mb-1">{`> ${log}`}</div>
                  ))}
                </div>
              </div>
            )}

            {publishingState === 'completed' && (
              <div className="w-full bg-[#00e475]/10 border border-[#00e475] rounded-xl p-4 flex flex-col items-center gap-2 text-center animate-scaleUp">
                <ShieldCheck className="w-10 h-10 text-[#00e475]" />
                <h4 className="font-mono text-sm font-bold text-[#00e475] uppercase">LAUNCH SUCCESSFUL</h4>
                <p className="font-mono text-[10px] text-[#c6c6cb]">RELEASE AV-7724-X LIVE FOR Virtual EFB SYSTEMS</p>
                <button 
                  onClick={() => setPublishingState('idle')}
                  className="mt-2 text-[10px] font-mono text-[#c6c6cb] hover:text-[#00e475] underline"
                >
                  RE-LAUNCH SYSTEM CHECKS
                </button>
              </div>
            )}
          </div>
        </section>

        {/* Right Column: Store Preview */}
        <section id="store-preview" className="md:col-span-7 flex flex-col gap-4">
          <h2 className="font-mono text-xs font-bold tracking-widest text-[#909095] uppercase">Storefront Preview (Virtual MFD)</h2>
          <div className="bg-gradient-to-b from-[#1a2028] to-[#161c24] border border-[#45474b]/50 rounded-xl p-6. flex flex-col shadow-2xl overflow-hidden">
            
            {/* Preview Header */}
            <div className="bg-[#2f353e]/40 p-4 border-b border-[#45474b]/30 flex items-center gap-4">
              <div className="w-16 h-16 bg-[#0b0e14] border border-[#ffd393]/30 rounded-xl overflow-hidden shadow-md flex items-center justify-center flex-shrink-0">
                <Plane className="w-9 h-9 text-[#00e475] drop-shadow-[0_0_8px_rgba(0,228,117,0.4)] rotate-45" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="bg-[#fdaf00]/20 text-[#ffd393] font-mono text-[9px] font-bold px-1.5 py-0.5 rounded border border-[#fdaf00]/20 uppercase">FEATURED</span>
                  <span className="text-[#909095] font-mono text-[10px]">ID: AV-7724-X</span>
                </div>
                <h3 className="text-xl font-bold text-[#dde3ee] font-mono">AeroCommand Pro</h3>
                <p className="text-[#00e475] text-xs font-mono font-bold uppercase tracking-wider mt-0.5">Next-Gen Flight Electronics</p>
              </div>
            </div>

            {/* Content stats */}
            <div className="p-6 flex flex-col gap-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-[#161c24] p-4 rounded-lg border-l-2 border-[#ffd393] flex flex-col gap-0.5 shadow-sm">
                  <span className="font-mono text-[9px] text-[#909095] uppercase">App Store Category</span>
                  <span className="font-mono text-xs font-bold text-[#ffd393]">Navigation / Tech Pilot</span>
                </div>
                <div className="bg-[#161c24] p-4 rounded-lg border-l-2 border-[#ffd393] flex flex-col gap-0.5 shadow-sm">
                  <span className="font-mono text-[9px] text-[#909095] uppercase">Global Rating</span>
                  <span className="font-mono text-xs font-bold text-[#ffd393] flex items-center gap-1">
                    4.9 / 5.0
                    <Star className="w-3.5 h-3.5 text-[#ffd393] fill-[#ffd393]" />
                  </span>
                </div>
              </div>

              <div>
                <span className="font-mono text-[9px] text-[#909095] uppercase block mb-2">Promotional Metadata</span>
                <div className="bg-[#080f16] p-4 border border-[#45474b]/30 rounded-lg text-xs leading-relaxed text-[#c6c6cb] font-mono italic">
                  "Experience the ultimate situational awareness tool. AeroCommand Pro integrates real-time telemetry, ATC synthesis, and precision fuel planning into a single mission-critical interface. Designed for professionals who demand excellence."
                </div>
              </div>

              {/* Mock App Store Image Carousel mockups */}
              <div>
                <span className="font-mono text-[9px] text-[#909095] uppercase block mb-2">Interface Screenshots</span>
                <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
                  <div className="flex-none w-36 aspect-[9/16] bg-[#0b0e14] border border-[#45474b]/30 rounded-lg flex flex-col items-center justify-center p-3 text-center">
                    <Smartphone className="w-6 h-6 text-[#00e475] mb-2" />
                    <span className="font-mono text-[8px] text-[#909095] uppercase">DASHBOARD SCREEN</span>
                  </div>
                  <div className="flex-none w-36 aspect-[9/16] bg-[#0b0e14] border border-[#45474b]/30 rounded-lg flex flex-col items-center justify-center p-3 text-center">
                    <Plane className="w-6 h-6 text-[#ffba43] mb-2" />
                    <span className="font-mono text-[8px] text-[#909095] uppercase">COCKPIT DIALS</span>
                  </div>
                  <div className="flex-none w-36 aspect-[9/16] bg-[#0b0e14] border border-[#45474b]/30 rounded-lg flex flex-col items-center justify-center p-3 text-center">
                    <Compass className="w-6 h-6 text-[#00e475] mb-2 animate-pulse" />
                    <span className="font-mono text-[8px] text-[#909095] uppercase">HEADING CARDS</span>
                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

      </div>

      {/* CTA Join Newsletter Section */}
      <section className="bg-gradient-to-r from-[#1a2028] to-[#161c24] border border-[#45474b]/30 rounded-2xl p-8 text-center relative overflow-hidden shadow-2xl. max-w-4xl mx-auto w-full">
        <div className="absolute top-2 left-2 flex gap-1 pointer-events-none">
          <div className="w-1.5 h-1.5 bg-[#ff4d4d] rounded-full"></div>
          <div className="w-1.5 h-1.5 bg-[#ffba43] rounded-full"></div>
          <div className="w-1.5 h-1.5 bg-[#00e475] rounded-full"></div>
        </div>
        
        <h3 className="text-2xl font-bold text-[#dde3ee] mb-2">¿Listo para el Despegue?</h3>
        <p className="text-[#c6c6cb] text-sm font-sans max-w-lg mx-auto mb-6">
          Únete a más de 5,000 pilotos que ya han transformado su comunicación en cabina con SkyTalk AI.
        </p>

        {!isSubscribed ? (
          <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
            <div className="relative flex-1">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-[#909095] w-4.5 h-4.5" />
              <input 
                type="email"
                placeholder="CORREO@ELECTRONICO.COM"
                required
                className="w-full bg-[#080f16] border border-[#45474b] text-[#dde3ee] font-mono text-xs pl-10 pr-4 py-3 rounded-lg focus:outline-none focus:border-[#ffba43]"
                value={email}
                onChange={e => setEmail(e.target.value)}
              />
            </div>
            <button 
              type="submit"
              className="py-3 px-6 bg-[#00e475] text-[#00210b] font-mono font-bold text-xs uppercase rounded-lg tracking-wider hover:bg-[#62ff96] transition-colors active:scale-95"
            >
              Empezar Entrenamiento
            </button>
          </form>
        ) : (
          <div className="bg-[#00e475]/10 border border-[#00e475]/30 rounded-lg py-4 max-w-md mx-auto flex items-center justify-center gap-2 text-[#00e475] font-mono text-xs font-bold uppercase tracking-wider animate-fadeIn">
            <Check className="w-4 h-4" />
            ¡Bienvenido a la Torre, Piloto! Suscripción confirmada.
          </div>
        )}
        <p className="mt-4 font-mono text-[9px] text-[#909095] tracking-widest uppercase">
          * sin tarjeta de crédito para empezar el simulador
        </p>
      </section>

    </div>
  );
}
