import React, { useMemo, useState } from 'react';
import { CircuitScenario, EspPinInfo } from '../types';
import { ESP32_DEVKIT_PINS } from '../data/pinoutAndBadges';
import { Radio, RotateCcw } from 'lucide-react';

interface InteractiveCircuitProps {
  scenario: CircuitScenario;
  compact?: boolean;
}

const PIN_COLOR: Record<EspPinInfo['category'], string> = {
  power: '#DC2626',
  safe: '#059669',
  input_only: '#0284C7',
  strapping: '#D97706',
  flash: '#6B7280',
  uart: '#7C3AED',
};

const PIN_CATEGORY_LABEL: Record<EspPinInfo['category'], string> = {
  power: 'Power / GND',
  safe: 'Safe I/O',
  input_only: 'Input Only (ADC1)',
  strapping: 'Strapping Pin',
  flash: 'SPI Flash',
  uart: 'Serial / USB',
};

export const InteractiveCircuit: React.FC<InteractiveCircuitProps> = ({ scenario, compact = false }) => {
  // LED PWM state
  const [duty, setDuty] = useState(180);
  const [resistor, setResistor] = useState(220);

  // Button ISR state
  const [btnPressed, setBtnPressed] = useState(false);
  const [ledLatched, setLedLatched] = useState(false);
  const [isrCount, setIsrCount] = useState(0);

  // I2C BME280 + OLED state
  const [tempC, setTempC] = useState(23.4);
  const [humPct, setHumPct] = useState(45.8);
  const [pressHpa, setPressHpa] = useState(1015.2);

  // Relay driver state
  const [relay1, setRelay1] = useState(false);
  const [relay2, setRelay2] = useState(true);

  // ESP-NOW state
  const [packetCount, setPacketCount] = useState(14);
  const [txPulse, setTxPulse] = useState(false);
  const [lastPayload, setLastPayload] = useState({ node: 1, temp: 24.2, hum: 51.0 });

  // Pinout state
  const [selectedPin, setSelectedPin] = useState<EspPinInfo>(
    ESP32_DEVKIT_PINS.find((p) => p.gpio === 21) || ESP32_DEVKIT_PINS[0]
  );

  // LED math
  const ledVf = 2.0;
  const dutyFrac = duty / 255;
  const avgVoltage = 3.3 * dutyFrac;
  const peakCurrentMa = Math.max(0, ((3.3 - ledVf) / resistor) * 1000);
  const avgCurrentMa = peakCurrentMa * dutyFrac;
  const safeLed = peakCurrentMa <= 15;

  // PWM wave SVG path
  const pwmPath = useMemo(() => {
    const periods = 4;
    const width = 260;
    const pw = width / periods;
    const highY = 12;
    const lowY = 44;
    let d = `M 0 ${lowY}`;
    for (let i = 0; i < periods; i++) {
      const start = i * pw;
      const highEnd = start + Math.max(2, pw * dutyFrac);
      if (duty === 0) {
        d += ` L ${start + pw} ${lowY}`;
      } else if (duty === 255) {
        d += i === 0 ? ` M 0 ${highY} L ${pw} ${highY}` : ` L ${start + pw} ${highY}`;
      } else {
        d += ` L ${start} ${highY} L ${highEnd} ${highY} L ${highEnd} ${lowY} L ${start + pw} ${lowY}`;
      }
    }
    return d;
  }, [duty, dutyFrac]);

  const triggerButton = () => {
    setBtnPressed(true);
    setLedLatched((prev) => !prev);
    setIsrCount((c) => c + 1);
    setTimeout(() => setBtnPressed(false), 180);
  };

  const sendEspNowPacket = () => {
    setTxPulse(true);
    const nextTemp = Number((22 + Math.random() * 5).toFixed(1));
    const nextHum = Number((44 + Math.random() * 14).toFixed(1));
    setPacketCount((c) => c + 1);
    setLastPayload({ node: 1, temp: nextTemp, hum: nextHum });
    setTimeout(() => setTxPulse(false), 650);
  };

  return (
    <div className="rounded-xl border border-gray-200 dark:border-[#28303C] bg-white dark:bg-[#161B22] overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-200 dark:border-[#28303C] bg-gray-50/70 dark:bg-[#1C222B]">
        <div className="text-xs font-medium text-gray-700 dark:text-gray-200">
          {scenario === 'led_pwm' && 'Interactive LED & PWM Circuit'}
          {scenario === 'button_isr' && 'Interactive Pull-Up Button & Interrupt'}
          {scenario === 'i2c_bme_oled' && 'Interactive I2C Bus: BME280 + SSD1306 OLED'}
          {scenario === 'relay_driver' && 'Interactive 2-Channel Relay Driver'}
          {scenario === 'esp_now' && 'Interactive ESP-NOW Peer-to-Peer Link'}
          {scenario === 'pinout' && 'Interactive ESP32 DevKit V1 Pinout (30-Pin)'}
        </div>
        <span className="text-[11px] font-mono text-gray-500 dark:text-gray-400">
          3.3V Logic
        </span>
      </div>

      {/* LED + PWM Scenario */}
      {scenario === 'led_pwm' && (
        <div className={`p-4 ${compact ? 'space-y-4' : 'grid lg:grid-cols-12 gap-5 items-center'}`}>
          <div className={compact ? '' : 'lg:col-span-7'}>
            <svg viewBox="0 0 420 200" className="w-full h-auto rounded-lg bg-[#F8FAFC] dark:bg-[#0D1117] border border-gray-200/80 dark:border-[#262C36]">
              {/* Subtle grid */}
              <defs>
                <pattern id="grid-pwm" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="currentColor" strokeWidth="0.4" className="text-gray-300/60 dark:text-gray-800" />
                </pattern>
              </defs>
              <rect width="420" height="200" fill="url(#grid-pwm)" />

              {/* ESP32 Block */}
              <rect x="26" y="42" width="110" height="120" rx="8" className="fill-[#1E293B] stroke-[#334155]" strokeWidth="1.5" />
              <rect x="44" y="56" width="74" height="44" rx="4" fill="#94A3B8" opacity="0.85" />
              <text x="81" y="82" textAnchor="middle" fill="#0F172A" fontSize="9" fontFamily="JetBrains Mono" fontWeight="600">ESP32-WROOM</text>
              <text x="128" y="118" textAnchor="end" fill="#7DD3FC" fontSize="10" fontFamily="JetBrains Mono">D16</text>
              <text x="128" y="146" textAnchor="end" fill="#FCA5A5" fontSize="10" fontFamily="JetBrains Mono">GND</text>
              <circle cx="136" cy="114" r="3.5" fill="#38BDF8" />
              <circle cx="136" cy="142" r="3.5" fill="#EF4444" />

              {/* Signal Wire D16 -> Resistor */}
              <path d="M 136 114 L 185 114" stroke="#0284C7" strokeWidth="2.5" fill="none" />
              {duty > 0 && (
                <path d="M 136 114 L 185 114" stroke="#BAE6FD" strokeWidth="2" fill="none" className="wire-flow" />
              )}

              {/* Resistor */}
              <path d="M 185 114 L 195 114 L 200 105 L 208 123 L 216 105 L 224 123 L 232 105 L 238 114 L 250 114" stroke="#D97706" strokeWidth="2.4" fill="none" strokeLinejoin="round" />
              <text x="216" y="96" textAnchor="middle" className="fill-gray-700 dark:fill-gray-300" fontSize="10" fontFamily="JetBrains Mono">{resistor} Ω</text>

              {/* Wire Resistor -> LED */}
              <path d="M 250 114 L 296 114" stroke="#0284C7" strokeWidth="2.5" fill="none" />

              {/* LED glow halo */}
              {duty > 0 && (
                <circle
                  cx="316"
                  cy="114"
                  r={18 + dutyFrac * 22}
                  fill={safeLed ? '#38BDF8' : '#EF4444'}
                  opacity={Math.min(0.45, dutyFrac * 0.42)}
                />
              )}
              {/* LED Body */}
              <circle cx="316" cy="114" r="14" fill={duty > 0 ? (safeLed ? '#0EA5E9' : '#DC2626') : '#475569'} opacity={duty > 0 ? 0.35 + dutyFrac * 0.65 : 0.45} stroke={safeLed ? '#0284C7' : '#B91C1C'} strokeWidth="2" />
              <text x="316" y="118" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontFamily="JetBrains Mono" fontWeight="600">LED</text>

              {/* Return Wire LED -> GND */}
              <path d="M 330 114 L 368 114 L 368 142 L 136 142" stroke="#64748B" strokeWidth="2.2" fill="none" />

              {/* Live PWM Waveform Mini Scope */}
              <g transform="translate(136, 18)">
                <rect x="0" y="0" width="260" height="54" rx="6" fill="#0F172A" stroke="#334155" strokeWidth="1" />
                <line x1="0" y1="28" x2="260" y2="28" stroke="#1E293B" strokeDasharray="3 3" />
                <path d={pwmPath} stroke="#38BDF8" strokeWidth="2" fill="none" />
                <text x="8" y="11" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono">GPIO 16 · 5 kHz · Duty {Math.round(dutyFrac * 100)}%</text>
              </g>

              {/* Live Metrics footer */}
              <text x="26" y="182" className="fill-gray-600 dark:fill-gray-400" fontSize="10" fontFamily="JetBrains Mono">
                V_avg = {avgVoltage.toFixed(2)}V  ·  I_peak = {peakCurrentMa.toFixed(1)}mA  ·  {safeLed ? 'Safe' : 'Current High!'}
              </text>
            </svg>
          </div>

          <div className={`${compact ? 'grid sm:grid-cols-2 gap-4' : 'lg:col-span-5 space-y-4'}`}>
            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label className="font-medium text-gray-700 dark:text-gray-300">PWM Duty (8-bit)</label>
                <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">
                  {duty} / 255 ({Math.round(dutyFrac * 100)}%)
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={255}
                value={duty}
                onChange={(e) => setDuty(Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1.5">
                <label className="font-medium text-gray-700 dark:text-gray-300">Series Resistor</label>
                <span className={`font-mono tabular-nums ${safeLed ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                  {resistor} Ω ({avgCurrentMa.toFixed(1)} mA avg)
                </span>
              </div>
              <input
                type="range"
                min={47}
                max={1000}
                step={10}
                value={resistor}
                onChange={(e) => setResistor(Number(e.target.value))}
                className="w-full accent-sky-600 cursor-pointer"
              />
            </div>

            <div className={`text-xs leading-relaxed text-gray-600 dark:text-gray-400 ${compact ? 'sm:col-span-2' : ''}`}>
              Formula: <span className="font-mono text-gray-900 dark:text-gray-200">I = (3.3V − 2.0V) / {resistor}Ω = {peakCurrentMa.toFixed(1)} mA</span>
              {!safeLed && <span className="text-red-600 dark:text-red-400 font-medium"> — Raise R to ≥ 100Ω to protect the ESP32 pad.</span>}
            </div>
          </div>
        </div>
      )}

      {/* Button + ISR Scenario */}
      {scenario === 'button_isr' && (
        <div className="p-4 space-y-4">
          <svg viewBox="0 0 420 165" className="w-full h-auto rounded-lg bg-[#F8FAFC] dark:bg-[#0D1117] border border-gray-200/80 dark:border-[#262C36]">
            {/* ESP32 */}
            <rect x="24" y="25" width="112" height="114" rx="8" className="fill-[#1E293B] stroke-[#334155]" strokeWidth="1.5" />
            <text x="80" y="54" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontFamily="JetBrains Mono" fontWeight="600">ESP32</text>
            <text x="80" y="68" textAnchor="middle" fill="#94A3B8" fontSize="8" fontFamily="JetBrains Mono">INPUT_PULLUP</text>
            <text x="128" y="96" textAnchor="end" fill="#FCD34D" fontSize="9.5" fontFamily="JetBrains Mono">D27</text>
            <text x="128" y="122" textAnchor="end" fill="#FCA5A5" fontSize="9.5" fontFamily="JetBrains Mono">GND</text>
            <text x="128" y="45" textAnchor="end" fill="#7DD3FC" fontSize="9.5" fontFamily="JetBrains Mono">D16</text>

            {/* LED Indicator */}
            <path d="M 136 41 L 265 41" stroke={ledLatched ? '#0EA5E9' : '#64748B'} strokeWidth="2.2" fill="none" />
            {ledLatched && <circle cx="290" cy="41" r="22" fill="#38BDF8" opacity="0.32" />}
            <circle cx="290" cy="41" r="12" fill={ledLatched ? '#0EA5E9' : '#475569'} stroke={ledLatched ? '#0284C7' : '#334155'} strokeWidth="2" />
            <text x="315" y="45" className="fill-gray-700 dark:fill-gray-300" fontSize="10" fontFamily="JetBrains Mono">
              LED: {ledLatched ? 'HIGH' : 'LOW'}
            </text>

            {/* Button Circuit */}
            <path d="M 136 92 L 235 92" stroke={btnPressed ? '#F59E0B' : '#10B981'} strokeWidth="2.4" fill="none" />
            <circle cx="235" cy="92" r="4" fill="#64748B" />
            <circle cx="295" cy="92" r="4" fill="#64748B" />
            {/* Switch bridge */}
            <line
              x1="235"
              y1="92"
              x2="295"
              y2={btnPressed ? '92' : '74'}
              stroke={btnPressed ? '#F59E0B' : '#64748B'}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <text x="265" y="64" textAnchor="middle" className="fill-gray-600 dark:fill-gray-400" fontSize="9" fontFamily="JetBrains Mono">
              {btnPressed ? 'FALLING → 0V' : 'Pulled HIGH (3.3V)'}
            </text>
            <path d="M 295 92 L 340 92 L 340 118 L 136 118" stroke="#64748B" strokeWidth="2.2" fill="none" />
          </svg>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={triggerButton}
                className="min-h-[40px] px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 active:scale-[0.98] text-white text-sm font-medium transition-all"
              >
                Press Pushbutton (Trigger ISR)
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsrCount(0);
                  setLedLatched(false);
                }}
                className="p-2 rounded-lg text-gray-500 hover:text-gray-900 dark:hover:text-gray-100 hover:bg-gray-100 dark:hover:bg-[#212A36] transition-colors"
                aria-label="Reset interrupt counter"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <div className="text-xs font-mono tabular-nums text-gray-600 dark:text-gray-400">
              ISR Triggers: <span className="font-semibold text-gray-900 dark:text-gray-100">{isrCount}</span> · GPIO 27: {btnPressed ? 'LOW (0V)' : 'HIGH (3.3V)'}
            </div>
          </div>
        </div>
      )}

      {/* I2C BME280 + SSD1306 OLED Scenario */}
      {scenario === 'i2c_bme_oled' && (
        <div className={`p-4 ${compact ? 'space-y-4' : 'grid lg:grid-cols-12 gap-5 items-center'}`}>
          <div className={compact ? '' : 'lg:col-span-7'}>
            <svg viewBox="0 0 430 190" className="w-full h-auto rounded-lg bg-[#F8FAFC] dark:bg-[#0D1117] border border-gray-200/80 dark:border-[#262C36]">
              {/* ESP32 */}
              <rect x="18" y="34" width="96" height="122" rx="8" className="fill-[#1E293B] stroke-[#334155]" strokeWidth="1.5" />
              <text x="66" y="64" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontFamily="JetBrains Mono" fontWeight="600">ESP32</text>
              <text x="106" y="96" textAnchor="end" fill="#7DD3FC" fontSize="9" fontFamily="JetBrains Mono">D21 SDA</text>
              <text x="106" y="122" textAnchor="end" fill="#FDE047" fontSize="9" fontFamily="JetBrains Mono">D22 SCL</text>

              {/* Shared I2C Bus Lines */}
              <path d="M 114 92 L 300 92" stroke="#0284C7" strokeWidth="2.2" fill="none" />
              <path d="M 114 92 L 300 92" stroke="#BAE6FD" strokeWidth="1.6" fill="none" className="wire-flow" />
              <path d="M 114 118 L 300 118" stroke="#CA8A04" strokeWidth="2.2" fill="none" />
              <path d="M 114 118 L 300 118" stroke="#FEF08A" strokeWidth="1.6" fill="none" className="wire-flow" />

              {/* Branch down to BME280 */}
              <path d="M 192 92 L 192 132" stroke="#0284C7" strokeWidth="2" />
              <path d="M 208 118 L 208 132" stroke="#CA8A04" strokeWidth="2" />
              <rect x="150" y="132" width="102" height="44" rx="6" fill="#5B21B6" stroke="#7C3AED" strokeWidth="1.5" />
              <text x="201" y="151" textAnchor="middle" fill="#FFFFFF" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="600">BME280</text>
              <text x="201" y="165" textAnchor="middle" fill="#DDD6FE" fontSize="8" fontFamily="JetBrains Mono">Addr 0x76</text>

              {/* OLED Module Screen */}
              <rect x="280" y="34" width="134" height="106" rx="8" fill="#0F172A" stroke="#334155" strokeWidth="2" />
              <rect x="290" y="48" width="114" height="72" rx="3" fill="#020617" stroke="#1E293B" />
              <text x="296" y="61" fill="#38BDF8" fontSize="7.5" fontFamily="JetBrains Mono">I2C 0x3C · 128x64</text>
              <line x1="294" y1="66" x2="398" y2="66" stroke="#38BDF8" strokeWidth="0.6" opacity="0.5" />
              <text x="296" y="81" fill="#E0F2FE" fontSize="9.5" fontFamily="JetBrains Mono">TEMP: {tempC.toFixed(1)} C</text>
              <text x="296" y="96" fill="#E0F2FE" fontSize="9.5" fontFamily="JetBrains Mono">HUM : {humPct.toFixed(1)} %</text>
              <text x="296" y="111" fill="#E0F2FE" fontSize="9.5" fontFamily="JetBrains Mono">PRES: {pressHpa.toFixed(1)}</text>
              <text x="347" y="132" textAnchor="middle" fill="#94A3B8" fontSize="7.5" fontFamily="JetBrains Mono">SSD1306 OLED</text>
            </svg>
          </div>

          <div className={compact ? 'grid sm:grid-cols-3 gap-3' : 'lg:col-span-5 space-y-3.5'}>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-medium text-gray-700 dark:text-gray-300">Temperature</label>
                <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">{tempC.toFixed(1)} °C</span>
              </div>
              <input type="range" min={-5} max={45} step={0.1} value={tempC} onChange={(e) => setTempC(Number(e.target.value))} className="w-full accent-sky-600" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-medium text-gray-700 dark:text-gray-300">Humidity</label>
                <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">{humPct.toFixed(1)} %</span>
              </div>
              <input type="range" min={10} max={99} step={0.2} value={humPct} onChange={(e) => setHumPct(Number(e.target.value))} className="w-full accent-sky-600" />
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <label className="font-medium text-gray-700 dark:text-gray-300">Pressure</label>
                <span className="font-mono tabular-nums text-sky-600 dark:text-sky-400">{pressHpa.toFixed(1)} hPa</span>
              </div>
              <input type="range" min={960} max={1050} step={0.2} value={pressHpa} onChange={(e) => setPressHpa(Number(e.target.value))} className="w-full accent-sky-600" />
            </div>
          </div>
        </div>
      )}

      {/* Relay Driver Scenario */}
      {scenario === 'relay_driver' && (
        <div className="p-4 space-y-4">
          <svg viewBox="0 0 420 156" className="w-full h-auto rounded-lg bg-[#F8FAFC] dark:bg-[#0D1117] border border-gray-200/80 dark:border-[#262C36]">
            {/* ESP32 */}
            <rect x="20" y="24" width="102" height="108" rx="8" className="fill-[#1E293B] stroke-[#334155]" strokeWidth="1.5" />
            <text x="71" y="54" textAnchor="middle" fill="#E2E8F0" fontSize="10" fontFamily="JetBrains Mono" fontWeight="600">ESP32</text>
            <text x="114" y="82" textAnchor="end" fill="#7DD3FC" fontSize="9.5" fontFamily="JetBrains Mono">D26</text>
            <text x="114" y="108" textAnchor="end" fill="#7DD3FC" fontSize="9.5" fontFamily="JetBrains Mono">D27</text>

            {/* Signal lines */}
            <path d="M 122 78 L 195 78" stroke={relay1 ? '#10B981' : '#64748B'} strokeWidth="2.4" />
            <path d="M 122 104 L 195 104" stroke={relay2 ? '#10B981' : '#64748B'} strokeWidth="2.4" />

            {/* Relay Module */}
            <rect x="195" y="34" width="112" height="92" rx="8" fill="#1D4ED8" stroke="#1E40AF" strokeWidth="1.5" />
            <text x="251" y="54" textAnchor="middle" fill="#FFFFFF" fontSize="9" fontFamily="JetBrains Mono" fontWeight="600">2-CH RELAY</text>
            <rect x="210" y="64" width="82" height="22" rx="3" fill="#0F172A" />
            <text x="251" y="79" textAnchor="middle" fill={relay1 ? '#4ADE80' : '#94A3B8'} fontSize="8.5" fontFamily="JetBrains Mono">
              CH1: {relay1 ? 'CLOSED' : 'OPEN'}
            </text>
            <rect x="210" y="92" width="82" height="22" rx="3" fill="#0F172A" />
            <text x="251" y="107" textAnchor="middle" fill={relay2 ? '#4ADE80' : '#94A3B8'} fontSize="8.5" fontFamily="JetBrains Mono">
              CH2: {relay2 ? 'CLOSED' : 'OPEN'}
            </text>

            {/* Loads */}
            <path d="M 307 75 L 348 75" stroke={relay1 ? '#F59E0B' : '#64748B'} strokeWidth="2.4" />
            <circle cx="370" cy="75" r="14" fill={relay1 ? '#FBBF24' : '#334155'} opacity={relay1 ? 0.95 : 0.45} />
            <text x="370" y="78" textAnchor="middle" fill={relay1 ? '#1E293B' : '#CBD5E1'} fontSize="8" fontFamily="JetBrains Mono">L1</text>

            <path d="M 307 103 L 348 103" stroke={relay2 ? '#F59E0B' : '#64748B'} strokeWidth="2.4" />
            <circle cx="370" cy="103" r="14" fill={relay2 ? '#FBBF24' : '#334155'} opacity={relay2 ? 0.95 : 0.45} />
            <text x="370" y="106" textAnchor="middle" fill={relay2 ? '#1E293B' : '#CBD5E1'} fontSize="8" fontFamily="JetBrains Mono">L2</text>
          </svg>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => setRelay1((v) => !v)}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                relay1
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-white dark:bg-[#1C222B] border-gray-300 dark:border-[#303946] text-gray-800 dark:text-gray-200'
              }`}
            >
              Channel 1 (GPIO 26): {relay1 ? 'ON (LOW)' : 'OFF (HIGH)'}
            </button>
            <button
              type="button"
              onClick={() => setRelay2((v) => !v)}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-sm font-medium border transition-colors ${
                relay2
                  ? 'bg-emerald-600 border-emerald-600 text-white'
                  : 'bg-white dark:bg-[#1C222B] border-gray-300 dark:border-[#303946] text-gray-800 dark:text-gray-200'
              }`}
            >
              Channel 2 (GPIO 27): {relay2 ? 'ON (LOW)' : 'OFF (HIGH)'}
            </button>
          </div>
        </div>
      )}

      {/* ESP-NOW Scenario */}
      {scenario === 'esp_now' && (
        <div className="p-4 space-y-4">
          <svg viewBox="0 0 420 148" className="w-full h-auto rounded-lg bg-[#F8FAFC] dark:bg-[#0D1117] border border-gray-200/80 dark:border-[#262C36]">
            {/* Sender */}
            <rect x="20" y="28" width="114" height="92" rx="8" className="fill-[#1E293B] stroke-[#334155]" strokeWidth="1.5" />
            <text x="77" y="56" textAnchor="middle" fill="#7DD3FC" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="600">SENDER NODE</text>
            <text x="77" y="74" textAnchor="middle" fill="#CBD5E1" fontSize="8" fontFamily="JetBrains Mono">MAC ...A1:B2:C3</text>
            <text x="77" y="96" textAnchor="middle" fill="#86EFAC" fontSize="8.5" fontFamily="JetBrains Mono">TX: {lastPayload.temp}°C</text>

            {/* RF Link */}
            <path d="M 140 74 L 280 74" stroke={txPulse ? '#38BDF8' : '#64748B'} strokeWidth={txPulse ? '3' : '2'} strokeDasharray="6 6" className={txPulse ? 'wire-flow' : ''} />
            <text x="210" y="60" textAnchor="middle" className="fill-gray-700 dark:fill-gray-300" fontSize="9" fontFamily="JetBrains Mono">
              {txPulse ? '2.4 GHz Packet In Flight' : 'ESP-NOW Direct · ~3.2 ms'}
            </text>
            <text x="210" y="92" textAnchor="middle" className="fill-gray-500 dark:fill-gray-400" fontSize="8" fontFamily="JetBrains Mono">
              No Router Required · 12B struct
            </text>

            {/* Receiver */}
            <rect x="286" y="28" width="114" height="92" rx="8" className="fill-[#1E293B] stroke-[#334155]" strokeWidth="1.5" />
            <text x="343" y="56" textAnchor="middle" fill="#4ADE80" fontSize="9.5" fontFamily="JetBrains Mono" fontWeight="600">HUB GATEWAY</text>
            <text x="343" y="74" textAnchor="middle" fill="#CBD5E1" fontSize="8" fontFamily="JetBrains Mono">MAC ...AA:BB:CC</text>
            <text x="343" y="96" textAnchor="middle" fill="#FDE047" fontSize="8.5" fontFamily="JetBrains Mono">RX #{packetCount} · {lastPayload.hum}%</text>
          </svg>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={sendEspNowPacket}
              className="inline-flex items-center gap-2 min-h-[40px] px-4 py-2 rounded-lg bg-sky-600 hover:bg-sky-700 text-white text-sm font-medium transition-colors"
            >
              <Radio className="w-4 h-4" />
              <span>Transmit ESP-NOW Packet</span>
            </button>
            <span className="text-xs font-mono tabular-nums text-gray-600 dark:text-gray-400">
              Packets received: {packetCount} · Last: {lastPayload.temp}°C / {lastPayload.hum}%
            </span>
          </div>
        </div>
      )}

      {/* Full Interactive 30-Pin ESP32 Pinout Explorer */}
      {scenario === 'pinout' && (
        <div className={`p-4 ${compact ? 'space-y-4' : 'grid lg:grid-cols-12 gap-5 items-start'}`}>
          <div className={`${compact ? '' : 'lg:col-span-7'} overflow-x-auto`}>
            <div className="min-w-[300px] mx-auto max-w-[440px] rounded-xl bg-[#0F172A] border border-[#334155] p-3">
              <div className="grid grid-cols-3 gap-2 items-center">
                {/* Left Column */}
                <div className="space-y-1">
                  {ESP32_DEVKIT_PINS.filter((p) => p.side === 'left').map((pin) => {
                    const active = selectedPin.label === pin.label && selectedPin.side === pin.side;
                    return (
                      <button
                        key={`l-${pin.position}`}
                        type="button"
                        onClick={() => setSelectedPin(pin)}
                        className={`w-full flex items-center justify-between px-2 py-1 rounded text-[10.5px] font-mono transition-colors ${
                          active
                            ? 'bg-sky-500/25 text-white ring-1 ring-sky-400'
                            : 'text-gray-300 hover:bg-white/10'
                        }`}
                      >
                        <span className="truncate">{pin.label}</span>
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 ml-1"
                          style={{ backgroundColor: PIN_COLOR[pin.category] }}
                        />
                      </button>
                    );
                  })}
                </div>

                {/* Center Module */}
                <div className="flex flex-col items-center justify-center py-6 px-2 rounded-lg bg-[#1E293B] border border-[#334155] text-center h-full">
                  <div className="w-full h-24 rounded bg-gradient-to-br from-slate-300 to-slate-400 flex flex-col items-center justify-center text-slate-900 font-mono text-[10px] font-semibold mb-4 shadow-inner">
                    <span>ESP-WROOM-32</span>
                    <span className="text-[8.5px] opacity-75 mt-1">240 MHz Dual</span>
                  </div>
                  <div className="text-[10px] font-mono text-gray-400">
                    Click any pin to inspect safety &amp; peripherals
                  </div>
                </div>

                {/* Right Column */}
                <div className="space-y-1">
                  {ESP32_DEVKIT_PINS.filter((p) => p.side === 'right').map((pin) => {
                    const active = selectedPin.label === pin.label && selectedPin.side === pin.side;
                    return (
                      <button
                        key={`r-${pin.position}`}
                        type="button"
                        onClick={() => setSelectedPin(pin)}
                        className={`w-full flex items-center justify-between px-2 py-1 rounded text-[10.5px] font-mono transition-colors ${
                          active
                            ? 'bg-sky-500/25 text-white ring-1 ring-sky-400'
                            : 'text-gray-300 hover:bg-white/10'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0 mr-1"
                          style={{ backgroundColor: PIN_COLOR[pin.category] }}
                        />
                        <span className="truncate">{pin.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          <div className={`${compact ? '' : 'lg:col-span-5'} space-y-3`}>
            <div className="space-y-1">
              <div className="text-xs text-gray-500 dark:text-gray-400">
                {PIN_CATEGORY_LABEL[selectedPin.category]} · {selectedPin.side === 'left' ? 'Left Header' : 'Right Header'}
              </div>
              <h4 className="text-lg font-semibold font-mono text-gray-900 dark:text-gray-100">
                {selectedPin.label} {typeof selectedPin.gpio === 'number' ? `(GPIO ${selectedPin.gpio})` : ''}
              </h4>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
              {selectedPin.note}
            </p>
            <div className="pt-1">
              <div className="text-xs font-medium text-gray-500 dark:text-gray-400 mb-1">Capabilities</div>
              <div className="text-xs font-mono text-gray-800 dark:text-gray-200">
                {selectedPin.capabilities.join(' · ')}
              </div>
            </div>
            <div className="pt-3 border-t border-gray-200 dark:border-[#28303C] grid grid-cols-2 gap-x-3 gap-y-1.5 text-[11px] text-gray-600 dark:text-gray-400">
              {Object.entries(PIN_CATEGORY_LABEL).map(([cat, label]) => (
                <div key={cat} className="flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: PIN_COLOR[cat as EspPinInfo['category']] }} />
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
