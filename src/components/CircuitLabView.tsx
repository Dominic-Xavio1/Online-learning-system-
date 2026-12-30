import React, { useState } from 'react';
import { CircuitScenario } from '../types';
import { InteractiveCircuit } from './InteractiveCircuit';

const SCENARIOS: { id: CircuitScenario; label: string; description: string }[] = [
  { id: 'pinout', label: '30-Pin Pinout', description: 'Inspect every ESP32 DevKit GPIO for Wi-Fi ADC safety, strapping rules, and bus roles.' },
  { id: 'led_pwm', label: 'LED & PWM', description: 'Adjust resistor value and LEDC duty cycle to observe live current math and square-wave shape.' },
  { id: 'button_isr', label: 'Button & ISR', description: 'Simulate an active-LOW pull-up pushbutton triggering an IRAM_ATTR hardware interrupt.' },
  { id: 'i2c_bme_oled', label: 'I2C Bus', description: 'Test shared SDA/SCL lines with BME280 (0x76) telemetry feeding an SSD1306 OLED (0x3C).' },
  { id: 'relay_driver', label: 'Relay Stage', description: 'Toggle active-LOW optocoupled relay channels safely to switch external DC/AC loads.' },
  { id: 'esp_now', label: 'ESP-NOW', description: 'Transmit compact binary structs directly between two ESP32 boards without a router.' },
];

export const CircuitLabView: React.FC = () => {
  const [scenario, setScenario] = useState<CircuitScenario>('pinout');
  const activeMeta = SCENARIOS.find((s) => s.id === scenario) || SCENARIOS[0];

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight">
          Interactive Circuit Lab
        </h1>
        <p className="text-sm text-gray-600 dark:text-gray-400">
          Experiment with live pin states, PWM waveforms, resistor current math, and serial bus wiring before touching your breadboard.
        </p>
      </div>

      {/* Scenario Segmented Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {SCENARIOS.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setScenario(s.id)}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              scenario === s.id
                ? 'bg-sky-600 text-white'
                : 'bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] text-gray-700 dark:text-gray-300 hover:border-sky-400'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-300">{activeMeta.description}</p>

      <InteractiveCircuit scenario={scenario} />

      {/* Engineering Quick Reference Table */}
      <section className="rounded-2xl bg-white dark:bg-[#161B22] border border-gray-200 dark:border-[#28303C] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-gray-100 dark:border-[#262C36] text-sm font-semibold text-gray-900 dark:text-gray-100">
          ESP32 Pocket Reference Sheet
        </div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-gray-100 dark:divide-[#262C36] text-xs">
          <div className="p-4 space-y-1">
            <div className="font-semibold text-gray-900 dark:text-gray-100">Default I2C</div>
            <div className="font-mono text-sky-700 dark:text-sky-300">SDA: GPIO 21 · SCL: GPIO 22</div>
            <div className="text-gray-500 dark:text-gray-400">Add 4.7 kΩ pull-ups if bare IC</div>
          </div>
          <div className="p-4 space-y-1">
            <div className="font-semibold text-gray-900 dark:text-gray-100">Default VSPI</div>
            <div className="font-mono text-sky-700 dark:text-sky-300">18 CLK · 19 MISO · 23 MOSI · 5 CS</div>
            <div className="text-gray-500 dark:text-gray-400">Dedicated CS per device</div>
          </div>
          <div className="p-4 space-y-1">
            <div className="font-semibold text-gray-900 dark:text-gray-100">ADC1 (Wi-Fi Safe)</div>
            <div className="font-mono text-sky-700 dark:text-sky-300">GPIO 32, 33, 34, 35, 36, 39</div>
            <div className="text-gray-500 dark:text-gray-400">Avoid ADC2 when Wi-Fi is on</div>
          </div>
          <div className="p-4 space-y-1">
            <div className="font-semibold text-gray-900 dark:text-gray-100">True DAC &amp; LED</div>
            <div className="font-mono text-sky-700 dark:text-sky-300">DAC: 25, 26 · LED: GPIO 2</div>
            <div className="text-gray-500 dark:text-gray-400">Never exceed 3.3V on any pin</div>
          </div>
        </div>
      </section>
    </div>
  );
};
