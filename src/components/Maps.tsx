import React, { useState, useEffect, useRef } from 'react';
import { 
  Plus, 
  Minus, 
  Navigation, 
  MapPin, 
  Grid,
  Radio,
  Layers,
  ChevronDown,
  Compass
} from 'lucide-react';

export default function Maps() {
  const [chartType, setChartType] = useState<'SID' | 'STAR' | 'APPR' | 'TAXI'>('APPR');
  const [zoom, setZoom] = useState<number>(1.2);
  const [isRotating, setIsRotating] = useState(true);
  const [locAngle, setLocAngle] = useState(45);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Periodic rotation or slight aircraft heading jitter to make the Cockpit glass display feel active!
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isRotating) {
      interval = setInterval(() => {
        setLocAngle(prev => (prev + 0.15) % 360);
      }, 80);
    }
    return () => clearInterval(interval);
  }, [isRotating]);

  // Redraw navigation chart vectors on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set high density dimensions
    const width = canvas.width;
    const height = canvas.height;

    // Clear with Deep Midnight Cockpit theme background
    ctx.fillStyle = '#080f16';
    ctx.fillRect(0, 0, width, height);

    // Draw grid lines
    ctx.strokeStyle = 'rgba(47, 53, 62, 0.2)';
    ctx.lineWidth = 1;
    const gridSize = 40 * zoom;
    for (let x = 0; x < width; x += gridSize) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
      ctx.stroke();
    }
    for (let y = 0; y < height; y += gridSize) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
      ctx.stroke();
    }

    // Centered around pilot aircraft coordinates
    const cx = width / 2;
    const cy = height / 2;

    // Draw airspace rings
    ctx.strokeStyle = 'rgba(0, 228, 117, 0.15)';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(cx, cy, 100 * zoom, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx, cy, 200 * zoom, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw VFR air corridors / Runway boundaries
    ctx.strokeStyle = 'rgba(255, 186, 67, 0.3)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    // ILS Runway 28R approach glide slope funnel
    ctx.moveTo(cx, cy);
    const radLeft = (locAngle - 15) * Math.PI / 180;
    const radRight = (locAngle + 15) * Math.PI / 180;
    ctx.lineTo(cx + Math.cos(radLeft) * 280 * zoom, cy + Math.sin(radLeft) * 280 * zoom);
    ctx.lineTo(cx + Math.cos(radRight) * 280 * zoom, cy + Math.sin(radRight) * 280 * zoom);
    ctx.closePath();
    ctx.fillStyle = 'rgba(255, 186, 67, 0.04)';
    ctx.fill();
    ctx.stroke();

    // Draw waypoints
    const waypoints = [
      { name: 'MZB', x: cx - 120 * zoom, y: cy - 80 * zoom },
      { name: 'SLI', x: cx + 140 * zoom, y: cy + 120 * zoom },
      { name: 'SFO', x: cx + 10 * zoom, y: cy - 130 * zoom },
      { name: 'KLAX', x: cx - 220 * zoom, y: cy + 180 * zoom }
    ];

    waypoints.forEach(wp => {
      // Draw standard double triangle waypoint symbol
      ctx.fillStyle = '#00e475';
      ctx.strokeStyle = '#003918';
      ctx.lineWidth = 1;
      ctx.beginPath();
      // Draw tiny diamond
      ctx.moveTo(wp.x, wp.y - 6);
      ctx.lineTo(wp.x + 6, wp.y);
      ctx.lineTo(wp.x, wp.y + 6);
      ctx.lineTo(wp.x - 6, wp.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Label text
      ctx.fillStyle = '#c6c6cb';
      ctx.font = 'bold 10px JetBrains Mono, monospace';
      ctx.fillText(wp.name, wp.x + 10, wp.y + 4);
    });

    // Draw Compass ticks around the center if wanted
    ctx.strokeStyle = 'rgba(144, 144, 149, 0.4)';
    ctx.beginPath();
    ctx.arc(cx, cy, 30, 0, Math.PI * 2);
    ctx.stroke();

  }, [zoom, locAngle, chartType]);

  return (
    <div className="flex-1 flex flex-col relative w-full h-full bg-[#080f16] overflow-hidden rounded-xl border border-[#45474b]/40">
      
      {/* Upper Indicator Panel */}
      <div className="absolute top-4 left-4 z-20 bg-[#161c24]/90 backdrop-blur-md border border-[#45474b]/40 rounded-xl p-3 flex gap-3 shadow-lg select-none">
        <div className="flex flex-col">
          <span className="text-[9px] font-mono text-[#909095] uppercase">AIRSPACE RADAR</span>
          <span className="text-[#00e475] font-mono font-bold text-xs flex items-center gap-1 mt-0.5 animate-pulse">
            <span className="w-1.5 h-1.5 bg-[#00e475] rounded-full"></span>
            ACTIVE FEED
          </span>
        </div>
        <div className="w-px h-6 bg-[#45474b]/50"></div>
        <div className="flex flex-col">
          <span className="text-[9px] font-mono text-[#909095] uppercase">GPS STATUS</span>
          <span className="text-[#ffba43] font-mono font-bold text-xs mt-0.5">3D DIFFERENTIAL</span>
        </div>
      </div>

      {/* Screen Interactive Canvas */}
      <div className="flex-grow w-full h-full relative">
        <canvas 
          ref={canvasRef} 
          width={800} 
          height={500} 
          className="w-full h-full object-cover block"
        />

        {/* Aircraft icon positioned statically inside center screen representing our Cessna */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center pointer-events-none">
          <div 
            className="text-[#00e475]/90 flex items-center justify-center filter drop-shadow-[0_0_8px_rgba(0,228,117,0.7)]"
            style={{ transform: `rotate(${locAngle}deg)`, transition: 'transform 0.15s ease-out' }}
          >
            <Navigation className="w-9 h-9 fill-[#00e475]" />
          </div>
          <div className="bg-[#161c24] border border-[#00e475] text-[#00e475] font-mono text-[9px] font-bold px-2 py-0.5 rounded shadow mt-3 uppercase tracking-wider">
            N123PH
          </div>
        </div>
      </div>

      {/* Floating Controls Overlay - Right Side */}
      <div className="absolute right-4 top-4 flex flex-col gap-2 z-20">
        <div className="bg-[#1a2028]/95 backdrop-blur border border-[#45474b]/40 rounded-lg flex flex-col overflow-hidden shadow-2xl">
          <button 
            onClick={() => setZoom(prev => Math.min(2.5, prev + 0.15))}
            className="p-3 text-[#c4c6cf] hover:text-[#00e475] hover:bg-[#2f353e]/40 transition-colors border-b border-[#45474b]/30 flex items-center justify-center"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button 
            onClick={() => setZoom(prev => Math.max(0.6, prev - 0.15))}
            className="p-3 text-[#c4c6cf] hover:text-[#00e475] hover:bg-[#2f353e]/40 transition-colors flex items-center justify-center"
          >
            <Minus className="w-4 h-4" />
          </button>
        </div>

        <button 
          onClick={() => setIsRotating(!isRotating)}
          className={`bg-[#1a2028]/95 border border-[#45474b]/40 rounded-lg p-3 hover:bg-[#2f353e]/40 flex items-center justify-center shadow-2xl transition-all ${isRotating ? 'text-[#00e475]' : 'text-[#909095]'}`}
          title="Toggle Heading Rotation"
        >
          <Compass className={`w-5 h-5 ${isRotating ? 'animate-spin' : ''}`} style={{ animationDuration: '24s' }} />
        </button>

        <div className="bg-[#1a2028]/95 border border-[#45474b]/40 rounded-lg flex flex-col overflow-hidden shadow-2xl">
          <button className="p-3 text-[#ffd393] hover:bg-[#2f353e]/40 transition-colors border-b border-[#45474b]/30 flex items-center justify-center">
            <Layers className="w-4.5 h-4.5" />
          </button>
          <button className="p-3 text-[#00e475] bg-[#00e475]/10 flex items-center justify-center">
            <Grid className="w-4.5 h-4.5" />
          </button>
        </div>
      </div>

      {/* Chart Type Selector Drawer (Left Side) */}
      <div className="absolute left-4 top-24 flex flex-col gap-2 z-20 w-16">
        {(['SID', 'STAR', 'APPR', 'TAXI'] as const).map(type => (
          <button 
            key={type}
            onClick={() => setChartType(type)}
            className={`border rounded-lg py-3 px-1 text-center font-mono text-[10px] uppercase font-bold transition-all ${chartType === type ? 'bg-[#00e475] text-[#080f16] border-[#00e475] shadow-[0_0_12px_rgba(0,228,117,0.4)]' : 'bg-[#1a2028]/90 text-[#c6c6cb] border-[#45474b]/40 hover:text-[#dde3ee] hover:bg-[#2f353e]'}`}
          >
            {type}
          </button>
        ))}
      </div>

      {/* Bottom Info Panel */}
      <div className="absolute bottom-4 left-4 right-4 z-20 bg-[#161c24]/95 border border-[#45474b]/40 rounded-xl p-4 flex flex-col gap-3 shadow-2xl.">
        <div className="flex justify-between items-center border-b border-[#45474b]/30 pb-2">
          <div className="flex items-center gap-2">
            <span className="font-mono text-base font-bold text-[#dde3ee]">ILS RWY 28R</span>
            <span className="bg-[#ff4d4d]/10 text-[#ff4d4d] font-mono text-[10px] font-bold px-2 py-0.5 rounded border border-[#ff4d4d]/30">CAT III APPROVED</span>
          </div>
          <ChevronDown className="text-[#909095] w-4 h-4 cursor-pointer hover:text-[#dde3ee]" />
        </div>

        <div className="grid grid-cols-3 gap-3">
          {/* Comms Panel */}
          <div className="bg-[#080f16] rounded-lg p-3 border border-[#45474b]/20">
            <h3 className="text-[10px] font-mono text-[#909095] uppercase font-bold tracking-wider mb-2">Radio Comms</h3>
            <div className="flex justify-between items-center text-xs font-mono mb-1">
              <span className="text-[#909095]">ATIS</span>
              <span className="text-[#00e475] font-bold">113.70 MHz</span>
            </div>
            <div className="flex justify-between items-center text-xs font-mono mb-1">
              <span className="text-[#909095]">APP</span>
              <span className="text-[#00e475] font-bold">134.50 MHz</span>
            </div>
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-[#909095]">TWR</span>
              <span className="text-[#00e475] font-bold">120.50 MHz</span>
            </div>
          </div>

          {/* Nav Data Panel */}
          <div className="bg-[#080f16] rounded-lg p-3 border border-[#45474b]/20">
            <h3 className="text-[10px] font-mono text-[#909095] uppercase font-bold tracking-wider mb-2">LOC I-SFO</h3>
            <div className="flex justify-between items-center text-xs font-mono mb-1">
              <span className="text-[#909095]">FREQ</span>
              <span className="text-[#ffba43] font-bold">111.70 MHz</span>
            </div>
            <div className="flex justify-between items-center text-xs font-mono mb-1">
              <span className="text-[#909095]">CRS</span>
              <span className="text-[#ffba43] font-bold">284°</span>
            </div>
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-[#909095]">MIN</span>
              <span className="text-[#ffba43] font-bold">200 FT</span>
            </div>
          </div>

          {/* Runway Panel */}
          <div className="bg-[#080f16] rounded-lg p-3 border border-[#45474b]/20">
            <h3 className="text-[10px] font-mono text-[#909095] uppercase font-bold tracking-wider mb-2">RUNWAY 28R Specs</h3>
            <div className="flex justify-between items-center text-xs font-mono mb-1">
              <span className="text-[#909095]">ELEV</span>
              <span className="text-[#dde3ee] font-bold">13 FT</span>
            </div>
            <div className="flex justify-between items-center text-xs font-mono mb-1">
              <span className="text-[#909095]">LEN</span>
              <span className="text-[#dde3ee] font-bold">11,870 FT</span>
            </div>
            <div className="flex justify-between items-center text-xs font-mono">
              <span className="text-[#909095]">COND</span>
              <span className="text-[#00e475] font-bold">DRY TARMAC</span>
            </div>
          </div>
        </div>
      </div>

    </div>
  );
}
