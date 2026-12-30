import { Module } from '../types';

export const HERO_WORKBENCH_IMAGE = '/src/assets/images/hero_esp32_workbench_1798641357956.jpg';

export const CURRICULUM_MODULES: Module[] = [
  {
    id: 'mod-1-gpio',
    number: 1,
    title: 'ESP32 Architecture & GPIOs',
    subtitle: 'Pinout safety, 3.3V logic, digital I/O, and hardware interrupts',
    phase: 'Phase 1 · Foundations',
    estimatedHours: '3.5 hrs',
    lessons: [
      {
        id: 'm1-pinout-safety',
        moduleId: 'mod-1-gpio',
        order: 1,
        title: 'Pinout Map & 3.3V Logic Rules',
        durationMin: 20,
        xpReward: 100,
        rntUrl: 'https://randomnerdtutorials.com/esp32-pinout-reference-gpios/',
        circuitScenario: 'pinout',
        overview:
          'Unlike 5V Arduino Uno boards, the ESP32 operates strictly at 3.3V logic. Understanding input-only pins, strapping pins, and flash-connected GPIOs prevents mysterious boot loops and damaged silicon.',
        concepts: [
          {
            title: '3.3V Absolute Maximum',
            body: 'Never apply 5V directly to an ESP32 GPIO pin. Use a resistor voltage divider or logic-level shifter when interfacing with 5V sensors like the HC-SR04.',
          },
          {
            title: 'Input-Only GPIOs (34, 35, 36, 39)',
            body: 'These four pins lack internal pull-up and pull-down resistors and cannot be configured as OUTPUT. They are ideal for analog sensors and external pull-up signals.',
          },
          {
            title: 'Strapping Pins & Boot Behavior',
            body: 'GPIO 0, 2, 5, 12, and 15 sample voltage at reset to select flash boot mode. Pulling GPIO 12 HIGH at boot prevents booting from 3.3V flash.',
          },
        ],
        notebookSummary: [
          {
            heading: 'Logic Level Rule',
            detail: 'ESP32 operates at 3.3V. Max source/sink current per GPIO ≈ 12 mA continuous (40 mA peak abs max).',
            formula: 'V_OH ≈ 2.64V – 3.3V  |  V_IL ≤ 0.82V',
          },
          {
            heading: 'Safe General-Purpose Pins',
            detail: 'Prefer GPIO 16, 17, 18, 19, 21, 22, 23, 25, 26, 27, 32, 33 for relays, buttons, and SPI/I2C peripherals.',
          },
          {
            heading: 'Never Use Directly',
            detail: 'GPIO 6–11 are wired to internal SPI Flash. Using them crashes the firmware immediately.',
          },
        ],
        wiringTable: [
          { espPin: '3V3', target: 'Breadboard + Rail', note: 'Regulated 3.3V logic rail (~500mA max)' },
          { espPin: 'GND', target: 'Breadboard - Rail', note: 'Common ground reference for all parts' },
          { espPin: 'GPIO 34', target: 'Analog Input Only', note: 'No internal pull-up/pull-down' },
          { espPin: 'GPIO 2', target: 'Onboard LED', note: 'Must be LOW or floating at boot' },
        ],
        codeCaption: 'Inspect chip model, CPU frequency, and safe GPIO configuration',
        cppCode: `#include <Arduino.h>

const uint8_t STATUS_LED = 2;
const uint8_t SENSOR_IN  = 34; // Input-only pin

void setup() {
  Serial.begin(115200);
  pinMode(STATUS_LED, OUTPUT);
  pinMode(SENSOR_IN, INPUT);

  Serial.printf("Chip: %s | Cores: %d | CPU: %d MHz\\n",
    ESP.getChipModel(),
    ESP.getChipCores(),
    ESP.getCpuFreqMHz());
}

void loop() {
  int raw = analogRead(SENSOR_IN);
  digitalWrite(STATUS_LED, raw > 2048 ? HIGH : LOW);
  delay(250);
}`,
        cCode: `#include <stdio.h>
#include "esp_chip_info.h"
#include "driver/gpio.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"

#define STATUS_LED GPIO_NUM_2

void app_main(void) {
  esp_chip_info_t chip_info;
  esp_chip_info(&chip_info);
  printf("Cores: %d | Revision: %d\\n", chip_info.cores, chip_info.revision);

  gpio_reset_pin(STATUS_LED);
  gpio_set_direction(STATUS_LED, GPIO_MODE_OUTPUT);

  while (1) {
    gpio_set_level(STATUS_LED, 1);
    vTaskDelay(pdMS_TO_TICKS(500));
    gpio_set_level(STATUS_LED, 0);
    vTaskDelay(pdMS_TO_TICKS(500));
  }
}`,
        quiz: {
          prompt: 'Which group of ESP32 GPIOs are strictly input-only and lack internal pull-up resistors?',
          options: ['GPIO 21, 22, 23, 25', 'GPIO 34, 35, 36, 39', 'GPIO 12, 13, 14, 15', 'GPIO 16, 17, 18, 19'],
          correctIndex: 1,
          explanation: 'GPIO 34, 35, 36 (VP), and 39 (VN) are input-only hardware pads without output drivers or internal pull resistors.',
        },
      },
      {
        id: 'm1-digital-output',
        moduleId: 'mod-1-gpio',
        order: 2,
        title: 'Digital Output & Current Limiting',
        durationMin: 20,
        xpReward: 100,
        rntUrl: 'https://randomnerdtutorials.com/esp32-digital-inputs-outputs-arduino/',
        circuitScenario: 'led_pwm',
        overview:
          'Driving an LED correctly is the "Hello World" of embedded hardware. Calculating the series resistor using Ohm’s Law protects both your LED diode and the ESP32 output stage.',
        concepts: [
          {
            title: 'Calculating the Series Resistor',
            body: 'Subtract the LED forward voltage (red ≈ 2.0V, blue/white ≈ 3.0V) from the 3.3V supply, then divide by desired current (e.g. 5–10 mA).',
          },
          {
            title: 'Non-Blocking Timing with millis()',
            body: 'Professional firmware avoids delay() inside loop() because it stalls sensor polling and Wi-Fi servicing. Compare elapsed milliseconds instead.',
          },
        ],
        notebookSummary: [
          {
            heading: 'Ohm’s Law for LEDs',
            detail: 'For a red LED (Vf = 2.0V) at I = 6 mA, R = (3.3 - 2.0) / 0.006 = 216Ω → choose standard 220Ω resistor.',
            formula: 'R = (V_supply - V_f) / I_led',
          },
          {
            heading: 'Non-Blocking Blink Pattern',
            detail: 'Use unsigned long arithmetic: (now - prevMs >= interval). It handles 49-day millis() rollover safely!',
          },
        ],
        wiringTable: [
          { espPin: 'GPIO 16', target: '220Ω Resistor → LED Anode (+)', note: 'Longer leg of LED connects to resistor' },
          { espPin: 'GND', target: 'LED Cathode (-)', note: 'Shorter leg / flat rim connects to ground' },
        ],
        codeCaption: 'Non-blocking LED toggle using unsigned long rollover-safe timing',
        cppCode: `#include <Arduino.h>

const uint8_t LED_PIN = 16;
const uint32_t INTERVAL_MS = 500;

uint32_t lastToggle = 0;
bool ledState = false;

void setup() {
  pinMode(LED_PIN, OUTPUT);
  digitalWrite(LED_PIN, LOW);
}

void loop() {
  uint32_t now = millis();
  if (now - lastToggle >= INTERVAL_MS) {
    lastToggle = now;
    ledState = !ledState;
    digitalWrite(LED_PIN, ledState ? HIGH : LOW);
  }
}`,
        cCode: `#include "driver/gpio.h"
#include "esp_timer.h"

#define LED_PIN GPIO_NUM_16

static bool s_state = false;

static void blink_cb(void *arg) {
  s_state = !s_state;
  gpio_set_level(LED_PIN, s_state);
}

void app_main(void) {
  gpio_set_direction(LED_PIN, GPIO_MODE_OUTPUT);
  const esp_timer_create_args_t args = {
    .callback = &blink_cb,
    .name = "blink_timer"
  };
  esp_timer_handle_t timer;
  esp_timer_create(&args, &timer);
  esp_timer_start_periodic(timer, 500000); // 500 ms in us
}`,
        quiz: {
          prompt: 'With a 3.3V GPIO and a red LED (Vf = 2.0V), which resistor yields roughly 6 mA?',
          options: ['10 Ω', '220 Ω', '10 kΩ', '1 MΩ'],
          correctIndex: 1,
          explanation: 'R = (3.3V - 2.0V) / 0.006A ≈ 216Ω. The closest standard E12 value is 220Ω.',
        },
      },
      {
        id: 'm1-interrupts',
        moduleId: 'mod-1-gpio',
        order: 3,
        title: 'Pushbuttons, Pull-Ups & Interrupts',
        durationMin: 25,
        xpReward: 120,
        rntUrl: 'https://randomnerdtutorials.com/esp32-pir-motion-sensor-interrupts-timers/',
        circuitScenario: 'button_isr',
        overview:
          'Polling a button inside a busy loop misses fast edges. External GPIO interrupts react instantaneously in hardware while an ISR sets a volatile flag for your main task to process safely.',
        concepts: [
          {
            title: 'Active-LOW with INPUT_PULLUP',
            body: 'Enabling the internal pull-up resistor holds the pin cleanly at 3.3V (HIGH) until the button shorts it to GND (LOW). Zero floating noise.',
          },
          {
            title: 'IRAM_ATTR & Volatile Rules',
            body: 'Place ESP32 ISRs in fast internal RAM using IRAM_ATTR. Never call Serial.print(), malloc(), or delay() inside an ISR—set a volatile flag and exit fast.',
          },
        ],
        notebookSummary: [
          {
            heading: 'ISR Golden Rules',
            detail: '1) Keep ISRs under ~5µs. 2) Mark shared flags volatile. 3) Use IRAM_ATTR on ESP32. 4) Debounce mechanical switches (20–50ms).',
          },
          {
            heading: 'Pull-Up Resistor Value',
            detail: 'Internal ESP32 pull-ups are ≈ 45 kΩ. For long wires in noisy environments, add an external 10 kΩ resistor to 3.3V.',
          },
        ],
        wiringTable: [
          { espPin: 'GPIO 27', target: 'Pushbutton Terminal A', note: 'Configured with INPUT_PULLUP' },
          { espPin: 'GND', target: 'Pushbutton Terminal B', note: 'Press pulls GPIO 27 to LOW' },
          { espPin: 'GPIO 16', target: 'LED Indicator', note: 'Toggles on debounced press event' },
        ],
        codeCaption: 'Hardware interrupt with IRAM_ATTR and software debounce window',
        cppCode: `#include <Arduino.h>

const uint8_t BTN_PIN = 27;
const uint8_t LED_PIN = 16;

volatile bool btnFlag = false;
volatile uint32_t lastIsrMs = 0;

void IRAM_ATTR onButtonPress() {
  uint32_t now = millis();
  if (now - lastIsrMs > 50) { // 50ms debounce
    btnFlag = true;
    lastIsrMs = now;
  }
}

void setup() {
  Serial.begin(115200);
  pinMode(BTN_PIN, INPUT_PULLUP);
  pinMode(LED_PIN, OUTPUT);
  attachInterrupt(digitalPinToInterrupt(BTN_PIN), onButtonPress, FALLING);
}

void loop() {
  if (btnFlag) {
    btnFlag = false;
    digitalWrite(LED_PIN, !digitalRead(LED_PIN));
    Serial.println("Button edge handled cleanly");
  }
}`,
        cCode: `#include "driver/gpio.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"

#define BTN_PIN GPIO_NUM_27
static volatile uint32_t s_press_count = 0;

static void IRAM_ATTR btn_isr(void *arg) {
  s_press_count++;
}

void app_main(void) {
  gpio_config_t io = {
    .pin_bit_mask = 1ULL << BTN_PIN,
    .mode = GPIO_MODE_INPUT,
    .pull_up_en = GPIO_PULLUP_ENABLE,
    .intr_type = GPIO_INTR_NEGEDGE
  };
  gpio_config(&io);
  gpio_install_isr_service(0);
  gpio_isr_handler_add(BTN_PIN, btn_isr, NULL);

  while (1) {
    vTaskDelay(pdMS_TO_TICKS(1000));
  }
}`,
        quiz: {
          prompt: 'Why should an ESP32 GPIO interrupt handler be decorated with IRAM_ATTR?',
          options: [
            'To double the GPIO output current',
            'To place the ISR in internal RAM so it stays fast and safe during flash writes',
            'To enable Bluetooth automatically',
            'To turn on the internal 10k pull-up resistor',
          ],
          correctIndex: 1,
          explanation: 'IRAM_ATTR keeps the interrupt routine executable in RAM even while the SPI flash cache is disabled.',
        },
      },
    ],
  },
  {
    id: 'mod-2-analog',
    number: 2,
    title: 'PWM, ADC & Analog Signals',
    subtitle: 'LEDC hardware PWM, ADC attenuation curves, and capacitive touch',
    phase: 'Phase 2 · Peripherals',
    estimatedHours: '3 hrs',
    lessons: [
      {
        id: 'm2-pwm-ledc',
        moduleId: 'mod-2-analog',
        order: 1,
        title: 'PWM Brightness & Motor Speed (LEDC)',
        durationMin: 20,
        xpReward: 120,
        rntUrl: 'https://randomnerdtutorials.com/esp32-pwm-arduino-ide/',
        circuitScenario: 'led_pwm',
        overview:
          'Pulse Width Modulation fakes an analog voltage by switching a pin rapidly between 0V and 3.3V. The ESP32 LEDC peripheral offers up to 16 independent hardware PWM channels with configurable frequency and bit resolution.',
        concepts: [
          {
            title: 'Frequency vs Resolution Tradeoff',
            body: 'Higher PWM frequency reduces maximum bit depth. At 5 kHz, 8-bit (0–255) or 10-bit (0–1023) resolution gives silky smooth LED dimming with zero flicker.',
          },
          {
            title: 'Duty Cycle Formula',
            body: 'Average output voltage equals 3.3V multiplied by the duty fraction (duty / (2^bits - 1)).',
          },
        ],
        notebookSummary: [
          {
            heading: 'Duty Cycle & Effective Voltage',
            detail: 'At 8-bit resolution (0–255), duty = 128 produces ~50% duty cycle and ~1.65V average.',
            formula: 'V_avg = 3.3V × (duty / (2^res - 1))',
          },
          {
            heading: 'Common Frequencies',
            detail: 'LED dimming: 5000 Hz (8–12 bit). Hobby servos: 50 Hz (16 bit, 500–2400µs pulse). Motors: 15–20 kHz (above audible hum).',
          },
        ],
        wiringTable: [
          { espPin: 'GPIO 16', target: '220Ω → LED Anode', note: 'Hardware LEDC PWM output' },
          { espPin: 'GND', target: 'LED Cathode', note: 'Common ground return' },
        ],
        codeCaption: 'Smooth LED fade using Arduino-ESP32 v3.x ledcAttach API',
        cppCode: `#include <Arduino.h>

const uint8_t LED_PIN = 16;
const uint32_t PWM_FREQ = 5000;
const uint8_t PWM_RES = 8; // 0..255

void setup() {
  ledcAttach(LED_PIN, PWM_FREQ, PWM_RES);
}

void loop() {
  for (int duty = 0; duty <= 255; duty++) {
    ledcWrite(LED_PIN, duty);
    delay(4);
  }
  for (int duty = 255; duty >= 0; duty--) {
    ledcWrite(LED_PIN, duty);
    delay(4);
  }
}`,
        cCode: `#include "driver/ledc.h"
#include "freertos/FreeRTOS.h"
#include "freertos/task.h"

void app_main(void) {
  ledc_timer_config_t timer = {
    .speed_mode = LEDC_LOW_SPEED_MODE,
    .timer_num = LEDC_TIMER_0,
    .duty_resolution = LEDC_TIMER_8_BIT,
    .freq_hz = 5000,
    .clk_cfg = LEDC_AUTO_CLK
  };
  ledc_timer_config(&timer);

  ledc_channel_config_t ch = {
    .channel = LEDC_CHANNEL_0,
    .duty = 128,
    .gpio_num = 16,
    .speed_mode = LEDC_LOW_SPEED_MODE,
    .timer_sel = LEDC_TIMER_0
  };
  ledc_channel_config(&ch);
}`,
        quiz: {
          prompt: 'Which PWM frequency is standard for driving hobby servo motors like the SG90?',
          options: ['5 Hz', '50 Hz', '5 kHz', '1 MHz'],
          correctIndex: 1,
          explanation: 'Standard hobby servos expect a 50 Hz control signal (20 ms period) with 1–2 ms pulse width.',
        },
      },
      {
        id: 'm2-adc-reading',
        moduleId: 'mod-2-analog',
        order: 2,
        title: 'ADC Reading & Attenuation Accuracy',
        durationMin: 25,
        xpReward: 120,
        rntUrl: 'https://randomnerdtutorials.com/esp32-adc-analog-read-arduino-ide/',
        circuitScenario: 'pinout',
        overview:
          'The ESP32 includes two 12-bit SAR ADCs (values 0–4095). Knowing that ADC2 conflicts with Wi-Fi and using calibrated millivolt reads prevents inaccurate battery or sensor measurements.',
        concepts: [
          {
            title: 'Always Prefer ADC1 with Wi-Fi',
            body: 'ADC2 pins cannot be read while the Wi-Fi radio is active. Put potentiometers, thermistors, and battery dividers on ADC1 (GPIO 32–39).',
          },
          {
            title: 'Millivolt Calibration',
            body: 'Raw ESP32 ADC values are non-linear near 0V and 3.3V. Use analogReadMilliVolts() to apply eFuse factory calibration automatically.',
          },
        ],
        notebookSummary: [
          {
            heading: 'ADC1 Safe Pins (Wi-Fi Friendly)',
            detail: 'GPIO 32, 33, 34, 35, 36 (VP), 39 (VN). Never place analog sensors on ADC2 when using Wi-Fi!',
          },
          {
            heading: '12-Bit Scaling',
            detail: '0..4095 maps across 0..3300 mV with ADC_11db attenuation. Always average 8–16 samples to cut RF noise.',
            formula: 'V_in ≈ (raw / 4095) × 3.3V',
          },
        ],
        wiringTable: [
          { espPin: 'GPIO 34', target: 'Potentiometer Wiper', note: 'ADC1_CH6 — safe with Wi-Fi' },
          { espPin: '3V3', target: 'Potentiometer Pin 1', note: 'Reference high rail' },
          { espPin: 'GND', target: 'Potentiometer Pin 3', note: 'Reference ground' },
        ],
        codeCaption: 'Oversampled millivolt reading from ADC1 channel 6',
        cppCode: `#include <Arduino.h>

const uint8_t POT_PIN = 34;

uint32_t readAvgMilliVolts(uint8_t pin, uint8_t samples = 16) {
  uint32_t sum = 0;
  for (uint8_t i = 0; i < samples; i++) {
    sum += analogReadMilliVolts(pin);
  }
  return sum / samples;
}

void setup() {
  Serial.begin(115200);
  analogReadResolution(12);
  analogSetAttenuation(ADC_11db);
}

void loop() {
  uint32_t mv = readAvgMilliVolts(POT_PIN);
  Serial.printf("Voltage: %u mV\\n", mv);
  delay(250);
}`,
        cCode: `#include "esp_adc/adc_oneshot.h"

void app_main(void) {
  adc_oneshot_unit_handle_t handle;
  adc_oneshot_unit_init_cfg_t init = { .unit_id = ADC_UNIT_1 };
  adc_oneshot_new_unit(&init, &handle);

  adc_oneshot_chan_cfg_t cfg = {
    .atten = ADC_ATTEN_DB_12,
    .bitwidth = ADC_BITWIDTH_12
  };
  adc_oneshot_config_channel(handle, ADC_CHANNEL_6, &cfg);

  int raw = 0;
  adc_oneshot_read(handle, ADC_CHANNEL_6, &raw);
}`,
        quiz: {
          prompt: 'Which ADC unit remains fully usable while ESP32 Wi-Fi is active?',
          options: ['ADC1 (GPIO 32–39)', 'ADC2 (GPIO 0, 2, 4, 12–15)', 'Only DAC1', 'Neither ADC works with Wi-Fi'],
          correctIndex: 0,
          explanation: 'ADC2 shares internal hardware with the Wi-Fi subsystem, so always use ADC1 for analog reads in IoT apps.',
        },
      },
      {
        id: 'm2-dac-touch',
        moduleId: 'mod-2-analog',
        order: 3,
        title: 'True DAC & Capacitive Touch Pins',
        durationMin: 18,
        xpReward: 100,
        rntUrl: 'https://randomnerdtutorials.com/esp32-touch-pins-arduino-ide/',
        circuitScenario: 'button_isr',
        overview:
          'Beyond PWM, the classic ESP32 features two true 8-bit Digital-to-Analog converters (GPIO 25, 26) and ten built-in capacitive touch sensors requiring nothing more than a foil pad or jumper wire.',
        concepts: [
          {
            title: 'True Analog Output (DAC)',
            body: 'GPIO 25 (DAC1) and GPIO 26 (DAC2) output continuous voltages from 0V to 3.3V with 256 discrete steps—useful for audio waveforms or analog control.',
          },
          {
            title: 'Capacitive Touch Thresholds',
            body: 'touchRead(T0) returns a lower capacitance count when a finger approaches the pad. Sample ambient baseline at startup rather than hardcoding thresholds.',
          },
        ],
        notebookSummary: [
          {
            heading: 'ESP32 DAC Pins',
            detail: 'GPIO 25 = DAC1, GPIO 26 = DAC2. Resolution: 8-bit (0–255 → 0V–3.3V).',
          },
          {
            heading: 'Touch Calibration Rule',
            detail: 'Measure untouched baseline at boot, trigger when reading drops below 70% of baseline.',
          },
        ],
        wiringTable: [
          { espPin: 'GPIO 4 (T0)', target: 'Copper Tape / Touch Wire', note: 'Count drops when finger touches' },
          { espPin: 'GPIO 25', target: 'Oscilloscope / Audio Amp', note: 'True analog DAC1 output' },
        ],
        codeCaption: 'Baseline-calibrated capacitive touch button trigger',
        cppCode: `#include <Arduino.h>

const uint8_t TOUCH_PIN = T0; // GPIO 4
uint16_t baseline = 0;

void setup() {
  Serial.begin(115200);
  uint32_t acc = 0;
  for (int i = 0; i < 16; i++) acc += touchRead(TOUCH_PIN);
  baseline = acc / 16;
  Serial.printf("Baseline: %u\\n", baseline);
}

void loop() {
  uint16_t val = touchRead(TOUCH_PIN);
  if (val < baseline * 0.7f) {
    Serial.printf("Touched! val=%u\\n", val);
  }
  delay(100);
}`,
        cCode: `#include "driver/touch_pad.h"

void app_main(void) {
  touch_pad_init();
  touch_pad_config(TOUCH_PAD_NUM0, 0);
  uint16_t touch_value = 0;
  touch_pad_read(TOUCH_PAD_NUM0, &touch_value);
}`,
        quiz: {
          prompt: 'What happens to the raw touchRead() number when a finger touches an ESP32 touch pin?',
          options: ['It stays constant', 'It drops significantly', 'It jumps to 4095', 'It outputs a PWM wave'],
          correctIndex: 1,
          explanation: 'Human touch adds capacitance, lengthening the charge cycle and lowering the oscillator count returned by touchRead().',
        },
      },
    ],
  },
  {
    id: 'mod-3-buses',
    number: 3,
    title: 'Serial Buses: I2C, SPI & OLED',
    subtitle: 'Multi-device sensor buses, pull-ups, and graphics rendering',
    phase: 'Phase 2 · Peripherals',
    estimatedHours: '4 hrs',
    lessons: [
      {
        id: 'm3-i2c-bme280',
        moduleId: 'mod-3-buses',
        order: 1,
        title: 'I2C Bus & BME280 Environmental Sensor',
        durationMin: 25,
        xpReward: 130,
        rntUrl: 'https://randomnerdtutorials.com/esp32-bme280-arduino-ide-pressure-temperature-humidity/',
        circuitScenario: 'i2c_bme_oled',
        overview:
          'I2C connects dozens of sensors and displays over just two wires: SDA (data) and SCL (clock). Every slave device listens for its unique 7-bit address (e.g. BME280 at 0x76, OLED at 0x3C).',
        concepts: [
          {
            title: 'Open-Drain Bus & Pull-Ups',
            body: 'I2C devices only pull lines LOW; external 4.7 kΩ pull-up resistors bring SDA and SCL back to 3.3V. Breakout boards usually include them.',
          },
          {
            title: 'Always Run an I2C Scanner First',
            body: 'Before debugging sensor libraries, run a 15-line address scanner to confirm ACKs from every connected module.',
          },
        ],
        notebookSummary: [
          {
            heading: 'Default ESP32 I2C Pins',
            detail: 'SDA = GPIO 21  |  SCL = GPIO 22  |  Standard clock: 100 kHz, Fast mode: 400 kHz.',
          },
          {
            heading: 'Common 7-Bit Addresses',
            detail: 'SSD1306 OLED: 0x3C  ·  BME280: 0x76 or 0x77  ·  MPU6050 IMU: 0x68  ·  DS3231 RTC: 0x68.',
          },
        ],
        wiringTable: [
          { espPin: 'GPIO 21 (SDA)', target: 'BME280 SDA + OLED SDA', note: 'Shared I2C data line' },
          { espPin: 'GPIO 22 (SCL)', target: 'BME280 SCL + OLED SCL', note: 'Shared I2C clock line' },
          { espPin: '3V3 / GND', target: 'VIN / GND', note: 'Power both modules at 3.3V' },
        ],
        codeCaption: 'Read temperature, humidity, and pressure over I2C with BME280',
        cppCode: `#include <Wire.h>
#include <Adafruit_BME280.h>

Adafruit_BME280 bme;

void setup() {
  Serial.begin(115200);
  Wire.begin(21, 22);
  if (!bme.begin(0x76)) {
    Serial.println("BME280 not found at 0x76!");
    while (true) delay(100);
  }
}

void loop() {
  float t = bme.readTemperature();
  float h = bme.readHumidity();
  float p = bme.readPressure() / 100.0F;
  Serial.printf("T: %.1f C | H: %.1f%% | P: %.1f hPa\\n", t, h, p);
  delay(2000);
}`,
        cCode: `#include "driver/i2c.h"

#define I2C_SDA 21
#define I2C_SCL 22

void init_i2c(void) {
  i2c_config_t conf = {
    .mode = I2C_MODE_MASTER,
    .sda_io_num = I2C_SDA,
    .scl_io_num = I2C_SCL,
    .sda_pullup_en = GPIO_PULLUP_ENABLE,
    .scl_pullup_en = GPIO_PULLUP_ENABLE,
    .master.clk_speed = 100000
  };
  i2c_param_config(I2C_NUM_0, &conf);
  i2c_driver_install(I2C_NUM_0, conf.mode, 0, 0, 0);
}`,
        quiz: {
          prompt: 'Which two GPIOs are the default I2C SDA and SCL pins on the ESP32 DevKit?',
          options: ['GPIO 18 and 19', 'GPIO 21 and 22', 'GPIO 4 and 5', 'GPIO 32 and 33'],
          correctIndex: 1,
          explanation: 'By convention on ESP32 Arduino boards, GPIO 21 is SDA and GPIO 22 is SCL (though the IO MUX allows remapping).',
        },
      },
      {
        id: 'm3-oled-display',
        moduleId: 'mod-3-buses',
        order: 2,
        title: 'SSD1306 OLED Graphics & Framebuffers',
        durationMin: 22,
        xpReward: 120,
        rntUrl: 'https://randomnerdtutorials.com/esp32-ssd1306-oled-display-arduino-ide/',
        circuitScenario: 'i2c_bme_oled',
        overview:
          'A 128×64 SSD1306 OLED shares the exact same I2C wires as your BME280 sensor, letting you build standalone instrumentation dashboards without a laptop.',
        concepts: [
          {
            title: 'Framebuffer Concept',
            body: 'Drawing commands modify a 1024-byte RAM buffer (128 × 64 / 8 bits). Nothing appears on glass until you invoke display.display().',
          },
          {
            title: 'Burn-In Prevention',
            body: 'OLED pixels dim slowly when lit continuously. Refresh only on value change or sleep the display panel in battery-powered builds.',
          },
        ],
        notebookSummary: [
          {
            heading: 'OLED Memory Math',
            detail: '128 × 64 monochrome pixels ÷ 8 pixels/byte = 1,024 bytes of SRAM for the full framebuffer.',
            formula: 'RAM = (W × H) / 8 = 1024 B',
          },
          {
            heading: 'Sharing I2C Safely',
            detail: 'BME280 (0x76) + SSD1306 (0x3C) share GPIO 21/22 cleanly because their addresses differ.',
          },
        ],
        wiringTable: [
          { espPin: 'GPIO 21', target: 'OLED SDA', note: 'Shared with BME280' },
          { espPin: 'GPIO 22', target: 'OLED SCL', note: 'Shared with BME280' },
          { espPin: '3V3', target: 'OLED VCC', note: 'Do not exceed 3.3V on raw glass' },
        ],
        codeCaption: 'Render crisp sensor telemetry onto a 128x64 I2C OLED display',
        cppCode: `#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

Adafruit_SSD1306 display(128, 64, &Wire, -1);

void setup() {
  display.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  display.clearDisplay();
  display.setTextColor(SSD1306_WHITE);
  display.setTextSize(1);
  display.setCursor(0, 0);
  display.println("ESP32 WEATHER NODE");
  display.drawFastHLine(0, 12, 128, SSD1306_WHITE);
  display.setTextSize(2);
  display.setCursor(0, 24);
  display.println("23.4 C");
  display.display(); // Push framebuffer
}

void loop() {}`,
        cCode: `// Framebuffer update pattern in pure C
#include <stdint.h>
#include <string.h>

#define OLED_WIDTH  128
#define OLED_HEIGHT 64
static uint8_t fb[OLED_WIDTH * OLED_HEIGHT / 8];

void oled_clear(void) {
  memset(fb, 0x00, sizeof(fb));
}

void oled_set_pixel(uint8_t x, uint8_t y, uint8_t on) {
  if (x >= OLED_WIDTH || y >= OLED_HEIGHT) return;
  uint16_t idx = x + (y / 8) * OLED_WIDTH;
  if (on) fb[idx] |=  (1 << (y & 7));
  else    fb[idx] &= ~(1 << (y & 7));
}`,
        quiz: {
          prompt: 'How many bytes of SRAM does a monochrome 128×64 SSD1306 framebuffer consume?',
          options: ['128 bytes', '512 bytes', '1,024 bytes', '8,192 bytes'],
          correctIndex: 2,
          explanation: 'Each pixel is 1 bit, so 128 × 64 = 8,192 bits ÷ 8 bits/byte = 1,024 bytes.',
        },
      },
      {
        id: 'm3-spi-bus',
        moduleId: 'mod-3-buses',
        order: 3,
        title: 'High-Speed SPI Bus (SD Cards & TFTs)',
        durationMin: 22,
        xpReward: 120,
        rntUrl: 'https://randomnerdtutorials.com/esp32-microsd-card-arduino/',
        circuitScenario: 'pinout',
        overview:
          'When I2C’s 400 kHz is too slow—for color TFT displays, SD card logging, or RFID modules—SPI delivers full-duplex transfers at tens of megahertz using four signals: SCK, MOSI, MISO, and CS.',
        concepts: [
          {
            title: 'Chip Select (CS) Routing',
            body: 'SCK, MOSI, and MISO are shared across all SPI devices, while each device needs its own dedicated CS pin pulled LOW to start a transaction.',
          },
          {
            title: 'VSPI Default Mapping',
            body: 'On ESP32 DevKit boards, VSPI maps cleanly to GPIO 18 (SCK), 19 (MISO), 23 (MOSI), and 5 (CS).',
          },
        ],
        notebookSummary: [
          {
            heading: 'ESP32 VSPI Pinout',
            detail: 'SCK = 18 · MISO = 19 · MOSI = 23 · CS = 5 (any free output pin can act as extra CS).',
          },
          {
            heading: 'I2C vs SPI Quick Rule',
            detail: 'I2C: 2 wires, slower, easy multi-sensor. SPI: 4+ wires, 10–40 MHz, ideal for displays & flash/SD.',
          },
        ],
        wiringTable: [
          { espPin: 'GPIO 18', target: 'SD / TFT SCK', note: 'Hardware clock' },
          { espPin: 'GPIO 19', target: 'SD MISO', note: 'Peripheral → ESP32 data' },
          { espPin: 'GPIO 23', target: 'SD / TFT MOSI', note: 'ESP32 → Peripheral data' },
          { espPin: 'GPIO 5', target: 'CS (Active LOW)', note: 'One unique pin per device' },
        ],
        codeCaption: 'Initialize microSD logging over VSPI and append CSV telemetry',
        cppCode: `#include <SPI.h>
#include <SD.h>

const uint8_t SD_CS = 5;

void setup() {
  Serial.begin(115200);
  if (!SD.begin(SD_CS)) {
    Serial.println("SD Mount Failed");
    return;
  }
  File logFile = SD.open("/readings.csv", FILE_APPEND);
  if (logFile) {
    logFile.println("timestamp_ms,temp_c,hum_pct");
    logFile.printf("%lu,23.4,45.8\\n", millis());
    logFile.close();
  }
}

void loop() {}`,
        cCode: `#include "driver/spi_master.h"

void init_spi(void) {
  spi_bus_config_t bus = {
    .mosi_io_num = 23,
    .miso_io_num = 19,
    .sclk_io_num = 18,
    .quadwp_io_num = -1,
    .quadhd_io_num = -1,
    .max_transfer_sz = 4096
  };
  spi_bus_initialize(VSPI_HOST, &bus, SPI_DMA_CH_AUTO);
}`,
        quiz: {
          prompt: 'How do you connect a second SPI device to the same ESP32 SPI bus?',
          options: [
            'Assign it a different 7-bit I2C address',
            'Share SCK/MOSI/MISO and give it a unique CS pin',
            'Use a pull-down resistor on GPIO 2',
            'Disable Wi-Fi first',
          ],
          correctIndex: 1,
          explanation: 'SPI devices share clock and data lines; only the active-LOW Chip Select (CS) line uniquely selects each device.',
        },
      },
    ],
  },
  {
    id: 'mod-4-wireless',
    number: 4,
    title: 'Wi-Fi, HTTP APIs & ESP-NOW',
    subtitle: 'Network modes, REST JSON clients, and routerless peer-to-peer links',
    phase: 'Phase 3 · Wireless',
    estimatedHours: '3.5 hrs',
    lessons: [
      {
        id: 'm4-wifi-modes',
        moduleId: 'mod-4-wireless',
        order: 1,
        title: 'Wi-Fi Station & Access Point Modes',
        durationMin: 20,
        xpReward: 130,
        rntUrl: 'https://randomnerdtutorials.com/esp32-useful-wi-fi-functions-arduino/',
        circuitScenario: 'esp_now',
        overview:
          'The ESP32 can join your home router as a Station (STA), broadcast its own hotspot as an Access Point (AP) for field configuration, or run both modes simultaneously (AP_STA).',
        concepts: [
          {
            title: 'Auto-Reconnect Discipline',
            body: 'Real IoT products lose Wi-Fi regularly. Always attach WiFi.onEvent() handlers or non-blocking reconnect timers with exponential backoff.',
          },
          {
            title: 'Credentials Hygiene',
            body: 'Store SSIDs and passwords in Preferences (NVS flash) or an untracked secrets.h header—never commit live credentials to Git.',
          },
        ],
        notebookSummary: [
          {
            heading: '3 Wi-Fi Modes',
            detail: 'WIFI_STA (client on router) · WIFI_AP (creates hotspot) · WIFI_AP_STA (both concurrently).',
          },
          {
            heading: 'Power & Range Tip',
            detail: 'ESP32 supports 2.4 GHz 802.11 b/g/n only (no 5 GHz). Peak TX burst current hits ~240–350 mA.',
          },
        ],
        wiringTable: [
          { espPin: '5V / USB', target: 'Clean Regulated Supply', note: 'Peak Wi-Fi TX bursts cause brownouts on weak cables' },
        ],
        codeCaption: 'Non-blocking Wi-Fi Station connect with event logging',
        cppCode: `#include <WiFi.h>

const char* SSID = "YOUR_NETWORK";
const char* PASS = "YOUR_PASSWORD";

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  WiFi.setAutoReconnect(true);
  WiFi.begin(SSID, PASS);

  Serial.print("Connecting");
  while (WiFi.status() != WL_CONNECTED) {
    delay(400);
    Serial.print(".");
  }
  Serial.printf("\\nIP: %s | RSSI: %d dBm\\n",
    WiFi.localIP().toString().c_str(),
    WiFi.RSSI());
}

void loop() {}`,
        cCode: `#include "esp_wifi.h"
#include "nvs_flash.h"

void start_wifi_sta(void) {
  nvs_flash_init();
  esp_netif_init();
  esp_event_loop_create_default();
  esp_netif_create_default_wifi_sta();

  wifi_init_config_t cfg = WIFI_INIT_CONFIG_DEFAULT();
  esp_wifi_init(&cfg);
  esp_wifi_set_mode(WIFI_MODE_STA);
  esp_wifi_start();
}`,
        quiz: {
          prompt: 'Which Wi-Fi frequency band does the standard ESP32-WROOM-32 support?',
          options: ['5 GHz only', '2.4 GHz (802.11 b/g/n)', 'Dual-band 2.4/5 GHz', 'Sub-GHz 915 MHz'],
          correctIndex: 1,
          explanation: 'The classic ESP32 radio only supports 2.4 GHz Wi-Fi. Always connect it to a 2.4 GHz SSID.',
        },
      },
      {
        id: 'm4-http-json',
        moduleId: 'mod-4-wireless',
        order: 2,
        title: 'HTTP REST Requests & JSON Parsing',
        durationMin: 24,
        xpReward: 130,
        rntUrl: 'https://randomnerdtutorials.com/esp32-http-get-post-arduino/',
        circuitScenario: 'i2c_bme_oled',
        overview:
          'Fetch live weather forecasts, post telemetry to cloud APIs, or send alert notifications using HTTPClient paired with the zero-allocation ArduinoJson library.',
        concepts: [
          {
            title: 'Avoid Dynamic String Fragmentation',
            body: 'On microcontrollers without an MMU, repeated String concatenation fragments heap RAM over days of uptime. Prefer fixed buffers and JsonDocument.',
          },
          {
            title: 'Check Status Codes Explicitly',
            body: 'Verify httpCode == HTTP_CODE_OK (200) and always call http.end() to free TCP sockets promptly.',
          },
        ],
        notebookSummary: [
          {
            heading: 'HTTP Verb Cheat Sheet',
            detail: 'GET = fetch data · POST = create/push sensor reading · PUT = update state · DELETE = remove record.',
          },
          {
            heading: 'Heap Protection Rule',
            detail: 'Always close HTTP connections with http.end() and check ESP.getFreeHeap() during soak tests.',
          },
        ],
        wiringTable: [
          { espPin: 'Onboard Wi-Fi', target: 'HTTPS / HTTP Server', note: 'TLS needs ~40 KB free RAM' },
        ],
        codeCaption: 'Send JSON telemetry via HTTP POST and parse server response',
        cppCode: `#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

void postReading(float tempC, float humPct) {
  if (WiFi.status() != WL_CONNECTED) return;

  HTTPClient http;
  http.begin("https://example.com/api/telemetry");
  http.addHeader("Content-Type", "application/json");

  JsonDocument doc;
  doc["temp"] = tempC;
  doc["humidity"] = humPct;
  char payload[128];
  serializeJson(doc, payload, sizeof(payload));

  int code = http.POST(payload);
  Serial.printf("HTTP status: %d\\n", code);
  http.end();
}`,
        cCode: `#include "esp_http_client.h"

void send_post(const char *json_body) {
  esp_http_client_config_t cfg = {
    .url = "https://example.com/api/telemetry",
    .method = HTTP_METHOD_POST
  };
  esp_http_client_handle_t client = esp_http_client_init(&cfg);
  esp_http_client_set_header(client, "Content-Type", "application/json");
  esp_http_client_set_post_field(client, json_body, strlen(json_body));
  esp_http_client_perform(client);
  esp_http_client_cleanup(client);
}`,
        quiz: {
          prompt: 'Why should embedded engineers call http.end() after every HTTPClient request?',
          options: [
            'To turn off the onboard LED',
            'To release TCP socket buffers and prevent heap exhaustion',
            'To erase flash memory',
            'To reset the I2C bus',
          ],
          correctIndex: 1,
          explanation: 'Leaving sockets open leaks heap RAM and socket descriptors, eventually causing resets on long-running nodes.',
        },
      },
      {
        id: 'm4-esp-now',
        moduleId: 'mod-4-wireless',
        order: 3,
        title: 'ESP-NOW Routerless Peer-to-Peer',
        durationMin: 25,
        xpReward: 150,
        rntUrl: 'https://randomnerdtutorials.com/esp-now-esp32-arduino-ide/',
        circuitScenario: 'esp_now',
        overview:
          'Developed by Espressif, ESP-NOW sends compact encrypted packets (up to 250 bytes) directly between ESP32 boards in milliseconds—with zero router handshake and ultra-low battery consumption.',
        concepts: [
          {
            title: 'No DHCP or Router Overhead',
            body: 'Because nodes address each other by MAC address on a shared Wi-Fi channel, wake-transmit-sleep cycles complete in under 20 ms.',
          },
          {
            title: 'Shared Packed Structs',
            body: 'Define identical C structs on sender and receiver so binary payloads map cleanly without slow JSON parsing.',
          },
        ],
        notebookSummary: [
          {
            heading: 'ESP-NOW Key Specs',
            detail: 'Max payload: 250 bytes · Range: ~100–220 m LOS · Typical latency: < 5 ms · Supports encryption (CCMP).',
          },
          {
            heading: 'One-to-Many Architecture',
            detail: 'Use battery-powered ESP-NOW sensor nodes sending to one always-on mains-powered ESP32 Wi-Fi/MQTT gateway.',
          },
        ],
        wiringTable: [
          { espPin: 'Node A (Sender)', target: 'Node B (Receiver)', note: 'Wireless 2.4 GHz link by MAC address' },
        ],
        codeCaption: 'Send binary sensor struct over ESP-NOW using peer MAC address',
        cppCode: `#include <WiFi.h>
#include <esp_now.h>

typedef struct {
  uint8_t nodeId;
  float temperature;
  float humidity;
} TelemetryPacket;

uint8_t peerMac[] = {0x24, 0x6F, 0x28, 0xAA, 0xBB, 0xCC};

void setup() {
  Serial.begin(115200);
  WiFi.mode(WIFI_STA);
  esp_now_init();

  esp_now_peer_info_t peer = {};
  memcpy(peer.peer_addr, peerMac, 6);
  peer.channel = 0;
  peer.encrypt = false;
  esp_now_add_peer(&peer);

  TelemetryPacket pkt = {1, 24.2f, 51.0f};
  esp_now_send(peerMac, (uint8_t*)&pkt, sizeof(pkt));
}

void loop() {}`,
        cCode: `#include <string.h>
#include "esp_now.h"

static void on_recv(const esp_now_recv_info_t *info,
                    const uint8_t *data, int len) {
  // Handle binary payload quickly or push to FreeRTOS queue
  (void)info; (void)data; (void)len;
}

void init_esp_now_rx(void) {
  esp_now_init();
  esp_now_register_recv_cb(on_recv);
}`,
        quiz: {
          prompt: 'What is the maximum payload size of a single standard ESP-NOW packet?',
          options: ['32 bytes', '128 bytes', '250 bytes', '1,500 bytes'],
          correctIndex: 2,
          explanation: 'Standard ESP-NOW v1 action frames carry up to 250 bytes of user payload per packet.',
        },
      },
    ],
  },
  {
    id: 'mod-5-iot',
    number: 5,
    title: 'Web Servers, MQTT & BLE',
    subtitle: 'Async dashboards, pub/sub messaging, and smartphone BLE beacons',
    phase: 'Phase 4 · IoT Systems',
    estimatedHours: '4 hrs',
    lessons: [
      {
        id: 'm5-web-server',
        moduleId: 'mod-5-iot',
        order: 1,
        title: 'Asynchronous Web Server & LittleFS',
        durationMin: 25,
        xpReward: 140,
        rntUrl: 'https://randomnerdtutorials.com/esp32-async-web-server-espasyncwebserver-library/',
        circuitScenario: 'relay_driver',
        overview:
          'Turn your ESP32 into a fast local web dashboard serving HTML, CSS, and JS directly from the onboard LittleFS flash filesystem while toggling relays non-blockingly.',
        concepts: [
          {
            title: 'LittleFS vs SPIFFS',
            body: 'LittleFS replaces legacy SPIFFS with power-loss resilience, faster directory lookups, and better flash wear leveling.',
          },
          {
            title: 'Async Request Handling',
            body: 'ESPAsyncWebServer handles multiple browser connections simultaneously without halting your sensor loop.',
          },
        ],
        notebookSummary: [
          {
            heading: 'LittleFS Storage Workflow',
            detail: 'Put index.html, app.css, app.js inside /data folder → upload filesystem image → serve via server.serveStatic().',
          },
          {
            heading: 'Relay Safety Note',
            detail: 'Keep mains AC isolated, use optocoupled relays, and initialize output pins to safe OFF state before pinMode().',
          },
        ],
        wiringTable: [
          { espPin: 'GPIO 26', target: 'Relay IN1', note: 'Digital switch control' },
          { espPin: 'GPIO 27', target: 'Relay IN2', note: 'Secondary load channel' },
          { espPin: '5V / GND', target: 'Relay VCC / GND', note: 'Use external supply for coil loads' },
        ],
        codeCaption: 'Async REST endpoint toggling a relay safely with LittleFS UI',
        cppCode: `#include <WiFi.h>
#include <LittleFS.h>
#include <ESPAsyncWebServer.h>

AsyncWebServer server(80);
const uint8_t RELAY_PIN = 26;

void setup() {
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, HIGH); // Active-LOW relay OFF
  LittleFS.begin(true);

  server.serveStatic("/", LittleFS, "/").setDefaultFile("index.html");
  server.on("/api/relay", HTTP_POST, [](AsyncWebServerRequest *req) {
    bool on = req->hasParam("on") && req->getParam("on")->value() == "1";
    digitalWrite(RELAY_PIN, on ? LOW : HIGH);
    req->send(200, "application/json", on ? "{\\"relay\\":true}" : "{\\"relay\\":false}");
  });
  server.begin();
}`,
        cCode: `#include "esp_http_server.h"
#include "driver/gpio.h"

static esp_err_t relay_handler(httpd_req_t *req) {
  gpio_set_level(GPIO_NUM_26, 0);
  const char *resp = "{\\"status\\":\\"ok\\"}";
  httpd_resp_set_type(req, "application/json");
  return httpd_resp_send(req, resp, HTTPD_RESP_USE_STRLEN);
}`,
        quiz: {
          prompt: 'Which flash filesystem is recommended over legacy SPIFFS for storing ESP32 web assets?',
          options: ['FAT12', 'LittleFS', 'NTFS', 'ext4'],
          correctIndex: 1,
          explanation: 'LittleFS offers built-in power-fail safety, directories, and superior wear leveling compared to SPIFFS.',
        },
      },
      {
        id: 'm5-mqtt',
        moduleId: 'mod-5-iot',
        order: 2,
        title: 'MQTT Publish / Subscribe Architecture',
        durationMin: 25,
        xpReward: 150,
        rntUrl: 'https://randomnerdtutorials.com/esp32-mqtt-publish-subscribe-arduino-ide/',
        circuitScenario: 'relay_driver',
        overview:
          'MQTT is the backbone of industrial and smart-home IoT. Decoupled publishers and subscribers exchange tiny binary-framed topics through a central broker (Mosquitto, EMQX, or Home Assistant).',
        concepts: [
          {
            title: 'Topic Hierarchy Design',
            body: 'Structure topics cleanly like home/lab/esp32-01/temperature and home/lab/esp32-01/relay/set for wildcard subscriptions (+ and #).',
          },
          {
            title: 'QoS & Last Will (LWT)',
            body: 'Register a Last Will message on topic .../status = "offline" so the broker notifies your dashboard automatically if power drops.',
          },
        ],
        notebookSummary: [
          {
            heading: 'MQTT Ports & QoS',
            detail: 'Port 1883 (TCP plain) · Port 8883 (TLS). QoS 0: at most once · QoS 1: at least once · QoS 2: exactly once.',
          },
          {
            heading: 'Retained Status Pattern',
            detail: 'Publish online/offline state with retained=true so late-joining dashboards immediately see device health.',
          },
        ],
        wiringTable: [
          { espPin: 'GPIO 26', target: 'Relay Module', note: 'Subscribed to command topic' },
          { espPin: 'GPIO 21 / 22', target: 'BME280 Sensor', note: 'Published every 30 s' },
        ],
        codeCaption: 'Publish telemetry and subscribe to command topics using PubSubClient',
        cppCode: `#include <WiFi.h>
#include <PubSubClient.h>

WiFiClient espClient;
PubSubClient mqtt(espClient);

void onMessage(char* topic, byte* payload, unsigned int len) {
  if (String(topic) == "lab/relay/set") {
    digitalWrite(26, payload[0] == '1' ? LOW : HIGH);
  }
}

void setup() {
  mqtt.setServer("192.168.1.10", 1883);
  mqtt.setCallback(onMessage);
}

void publishTemp(float tempC) {
  char buf[16];
  dtostrf(tempC, 4, 2, buf);
  mqtt.publish("lab/bme280/temp", buf, true);
}`,
        cCode: `#include "mqtt_client.h"

void start_mqtt(void) {
  esp_mqtt_client_config_t cfg = {
    .broker.address.uri = "mqtt://192.168.1.10:1883"
  };
  esp_mqtt_client_handle_t client = esp_mqtt_client_init(&cfg);
  esp_mqtt_client_start(client);
  esp_mqtt_client_publish(client, "lab/status", "online", 0, 1, 1);
}`,
        quiz: {
          prompt: 'Which MQTT feature alerts subscribers when an ESP32 disconnects unexpectedly without sending a disconnect frame?',
          options: ['Retained Flag', 'Last Will and Testament (LWT)', 'Topic Wildcard', 'Keep-Alive Zero'],
          correctIndex: 1,
          explanation: 'The broker automatically publishes the registered LWT message if the client stops responding to keep-alive pings.',
        },
      },
      {
        id: 'm5-ble',
        moduleId: 'mod-5-iot',
        order: 3,
        title: 'Bluetooth Low Energy (BLE) GATT',
        durationMin: 22,
        xpReward: 140,
        rntUrl: 'https://randomnerdtutorials.com/esp32-bluetooth-low-energy-ble-arduino-ide/',
        circuitScenario: 'pinout',
        overview:
          'BLE enables direct smartphone communication with milliwatt power budgets. Organize data using Services and Characteristics identified by 128-bit UUIDs.',
        concepts: [
          {
            title: 'GATT Hierarchy',
            body: 'A BLE Server exposes Services (e.g. Environmental Sensing 0x181A) containing readable, writable, or notifiable Characteristics (e.g. Temperature 0x2A6E).',
          },
          {
            title: 'Notify vs Read Polling',
            body: 'Use NOTIFY so the ESP32 pushes updates only when sensor values change instead of making the phone poll continuously.',
          },
        ],
        notebookSummary: [
          {
            heading: 'BLE Roles',
            detail: 'Peripheral/Server (ESP32 advertises) ↔ Central/Client (iPhone/Android connects and subscribes to notifications).',
          },
          {
            heading: 'Flash Saving Tip',
            detail: 'Classic Bluedroid BLE uses ~500 KB flash. NimBLE-Arduino cuts RAM/flash footprint roughly in half!',
          },
        ],
        wiringTable: [
          { espPin: '2.4 GHz Antenna', target: 'Smartphone BLE App', note: 'Shared RF antenna with Wi-Fi' },
        ],
        codeCaption: 'Advertise a custom BLE GATT characteristic with notifications',
        cppCode: `#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLEUtils.h>

#define SVC_UUID  "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define CHAR_UUID "beb5483e-36e1-4688-b7f5-ea07361b26a8"

BLECharacteristic *pChar;

void setup() {
  BLEDevice::init("ESP32-LabNode");
  BLEServer *pServer = BLEDevice::createServer();
  BLEService *pService = pServer->createService(SVC_UUID);
  pChar = pService->createCharacteristic(
    CHAR_UUID,
    BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_NOTIFY
  );
  pChar->setValue("23.4");
  pService->start();
  BLEDevice::getAdvertising()->start();
}

void loop() {}`,
        cCode: `// NimBLE GATT characteristic definition sketch
#include "host/ble_hs.h"

static int access_temp_cb(uint16_t conn, uint16_t attr,
                          struct ble_gatt_access_ctxt *ctxt, void *arg) {
  const char *val = "23.4";
  os_mbuf_append(ctxt->om, val, 4);
  return 0;
}`,
        quiz: {
          prompt: 'Which BLE characteristic property lets the ESP32 push updates to a phone without waiting for a read request?',
          options: ['BROADCAST_ONLY', 'NOTIFY', 'STATIC', 'HIDDEN'],
          correctIndex: 1,
          explanation: 'NOTIFY sends asynchronous updates from the GATT server whenever the subscribed characteristic value changes.',
        },
      },
    ],
  },
  {
    id: 'mod-6-pro',
    number: 6,
    title: 'Deep Sleep, FreeRTOS & OTA',
    subtitle: 'Battery life engineering, dual-core tasks, and wireless firmware updates',
    phase: 'Phase 5 · Pro Engineering',
    estimatedHours: '4 hrs',
    lessons: [
      {
        id: 'm6-deep-sleep',
        moduleId: 'mod-6-pro',
        order: 1,
        title: 'Deep Sleep & RTC Memory Retention',
        durationMin: 24,
        xpReward: 150,
        rntUrl: 'https://randomnerdtutorials.com/esp32-deep-sleep-arduino-ide-wake-up-sources/',
        circuitScenario: 'i2c_bme_oled',
        overview:
          'Active Wi-Fi draws ~160–240 mA, draining a 2000 mAh LiPo in under 10 hours. In Deep Sleep, the ESP32 chip core drops to ~10 µA while preserving counters inside RTC SRAM.',
        concepts: [
          {
            title: 'Wake-Up Sources',
            body: 'Wake up on a periodic timer, an external RTC GPIO edge (EXT0/EXT1), or capacitive touch pads. Deep sleep resets the CPU and restarts setup().',
          },
          {
            title: 'DevKit Quiescent Current Warning',
            body: 'USB-UART chips and linear AMS1117 regulators on cheap DevKits waste 5–12 mA even during deep sleep. Use custom PCBs or low-IQ LDOs for multi-month battery nodes.',
          },
        ],
        notebookSummary: [
          {
            heading: 'Battery Life Formula',
            detail: 'Average current combines active duty fraction + sleep current.',
            formula: 'I_avg = (I_active·t_on + I_sleep·t_off) / (t_on + t_off)',
          },
          {
            heading: 'RTC_DATA_ATTR',
            detail: 'Prefix variables with RTC_DATA_ATTR to persist them across deep sleep reboots without wearing out flash.',
          },
        ],
        wiringTable: [
          { espPin: 'GPIO 33', target: 'EXT0 Wake Switch', note: 'RTC-capable GPIO for external wake' },
        ],
        codeCaption: 'Timer deep sleep retaining boot count in RTC slow memory',
        cppCode: `#include <Arduino.h>

RTC_DATA_ATTR uint32_t bootCount = 0;
const uint64_t SLEEP_US = 60ULL * 1000000ULL; // 60 seconds

void setup() {
  Serial.begin(115200);
  bootCount++;
  Serial.printf("Wake #%u | Cause: %d\\n",
    bootCount, esp_sleep_get_wakeup_cause());

  // Read sensor & transmit quickly here...

  esp_sleep_enable_timer_wakeup(SLEEP_US);
  Serial.flush();
  esp_deep_sleep_start();
}

void loop() {} // Never reached`,
        cCode: `#include "esp_sleep.h"

RTC_DATA_ATTR static uint32_t s_boots = 0;

void app_main(void) {
  s_boots++;
  esp_sleep_enable_timer_wakeup(60ULL * 1000000ULL);
  esp_deep_sleep_start();
}`,
        quiz: {
          prompt: 'Which attribute retains a C/C++ variable in RTC memory across ESP32 deep sleep wake cycles?',
          options: ['FLASH_ATTR', 'RTC_DATA_ATTR', 'STATIC_LOOP', 'CONST_RAM'],
          correctIndex: 1,
          explanation: 'RTC_DATA_ATTR places the variable inside the always-powered RTC slow memory region (~8 KB).',
        },
      },
      {
        id: 'm6-freertos',
        moduleId: 'mod-6-pro',
        order: 2,
        title: 'Dual-Core FreeRTOS Tasks & Queues',
        durationMin: 28,
        xpReward: 160,
        rntUrl: 'https://randomnerdtutorials.com/esp32-dual-core-arduino-ide/',
        circuitScenario: 'pinout',
        overview:
          'Unlike single-loop microcontrollers, the ESP32 runs FreeRTOS across two Xtensa LX6 cores. Pin Wi-Fi/networking on Core 0 and deterministic sensor sampling or display UI on Core 1.',
        concepts: [
          {
            title: 'Decouple with Queues, Not Globals',
            body: 'FreeRTOS queues pass sensor readings safely between tasks without race conditions or tearing.',
          },
          {
            title: 'Always Yield with vTaskDelay()',
            body: 'A tight while(1) task without vTaskDelay() starves the Idle Task and trips the Task Watchdog Timer (TWDT) reboot.',
          },
        ],
        notebookSummary: [
          {
            heading: 'Core Assignment Convention',
            detail: 'Core 0: Wi-Fi, BLE, TCP/IP stack. Core 1: Arduino loop(), sensor DSP, display rendering.',
          },
          {
            heading: 'Stack Sizing Rule',
            detail: 'Give tasks using Wi-Fi or printf at least 4096 bytes of stack; monitor uxTaskGetStackHighWaterMark().',
          },
        ],
        wiringTable: [
          { espPin: 'Core 0 / Core 1', target: 'FreeRTOS Scheduler', note: 'Inter-task queue transfers readings safely' },
        ],
        codeCaption: 'Two pinned FreeRTOS tasks communicating safely via a Queue',
        cppCode: `#include <Arduino.h>

QueueHandle_t sensorQueue;

void sensorTask(void *pv) {
  float temp = 22.0f;
  for (;;) {
    temp += 0.1f;
    xQueueSend(sensorQueue, &temp, 0);
    vTaskDelay(pdMS_TO_TICKS(1000));
  }
}

void displayTask(void *pv) {
  float received;
  for (;;) {
    if (xQueueReceive(sensorQueue, &received, portMAX_DELAY) == pdTRUE) {
      Serial.printf("[Core %d] Temp: %.1f C\\n", xPortGetCoreID(), received);
    }
  }
}

void setup() {
  Serial.begin(115200);
  sensorQueue = xQueueCreate(8, sizeof(float));
  xTaskCreatePinnedToCore(sensorTask, "Sensor", 2048, NULL, 1, NULL, 1);
  xTaskCreatePinnedToCore(displayTask, "Display", 2048, NULL, 1, NULL, 0);
}

void loop() { vTaskDelay(portMAX_DELAY); }`,
        cCode: `#include "freertos/FreeRTOS.h"
#include "freertos/task.h"
#include "freertos/queue.h"

static QueueHandle_t s_q;

void producer(void *arg) {
  int count = 0;
  while (1) {
    count++;
    xQueueSend(s_q, &count, pdMS_TO_TICKS(10));
    vTaskDelay(pdMS_TO_TICKS(500));
  }
}`,
        quiz: {
          prompt: 'Which FreeRTOS primitive passes data safely between two tasks without manual mutex locking?',
          options: ['delay()', 'QueueHandle_t (Queue)', 'IRAM_ATTR', 'Serial.flush()'],
          correctIndex: 1,
          explanation: 'FreeRTOS queues copy items atomically and handle blocking/synchronization internally.',
        },
      },
      {
        id: 'm6-ota',
        moduleId: 'mod-6-pro',
        order: 3,
        title: 'Over-The-Air (OTA) Firmware Updates',
        durationMin: 22,
        xpReward: 150,
        rntUrl: 'https://randomnerdtutorials.com/esp32-ota-over-the-air-arduino/',
        circuitScenario: 'esp_now',
        overview:
          'Once your weather station or smart relay is bolted inside a ceiling box, USB flashing is impractical. OTA partitions flash new firmware safely over Wi-Fi with automatic rollback if a boot fails.',
        concepts: [
          {
            title: 'Dual-OTA Partition Table',
            body: 'The flash chip keeps two app slots (app0 and app1). The running firmware writes the update into the inactive slot, verifies its checksum, then flips the boot pointer.',
          },
          {
            title: 'Security First',
            body: 'Always set an OTA password (or pull signed HTTPS binaries) so unauthorized devices on the LAN cannot overwrite firmware.',
          },
        ],
        notebookSummary: [
          {
            heading: 'Minimum Flash Layout',
            detail: '4 MB Flash = Bootloader + Partition Table + NVS + app0 (~1.2 MB) + app1 (~1.2 MB) + LittleFS.',
          },
          {
            heading: 'Non-Blocking Requirement',
            detail: 'Call ArduinoOTA.handle() every loop iteration and pause heavy motor/ISR work during onStart().',
          },
        ],
        wiringTable: [
          { espPin: 'Flash App0 / App1', target: 'Wi-Fi LAN / HTTPS', note: 'Atomic slot swap on reboot' },
        ],
        codeCaption: 'Password-protected ArduinoOTA listener ready for wireless flashing',
        cppCode: `#include <WiFi.h>
#include <ArduinoOTA.h>

void setupOTA() {
  ArduinoOTA.setHostname("esp32-workbench");
  ArduinoOTA.setPassword("ChangeThisStrongPass!");
  ArduinoOTA.onStart([]() {
    Serial.println("OTA update started");
  });
  ArduinoOTA.onEnd([]() {
    Serial.println("\\nOTA complete — rebooting");
  });
  ArduinoOTA.onError([](ota_error_t err) {
    Serial.printf("OTA Error[%u]\\n", err);
  });
  ArduinoOTA.begin();
}

void loop() {
  ArduinoOTA.handle();
}`,
        cCode: `#include "esp_https_ota.h"

void run_ota_update(const char *url) {
  esp_http_client_config_t http_cfg = { .url = url };
  esp_https_ota_config_t ota_cfg = { .http_config = &http_cfg };
  if (esp_https_ota(&ota_cfg) == ESP_OK) {
    esp_restart();
  }
}`,
        quiz: {
          prompt: 'How does the ESP32 avoid bricking itself if power drops halfway through downloading an OTA update?',
          options: [
            'It stores the firmware in RAM only',
            'It writes to an inactive second flash partition and only switches after verification',
            'It pauses Wi-Fi forever',
            'It disables the bootloader',
          ],
          correctIndex: 1,
          explanation: 'Dual app partitions (ota_0 and ota_1) keep the currently working firmware intact until the new image passes validation.',
        },
      },
    ],
  },
];

export const ALL_LESSONS = CURRICULUM_MODULES.flatMap((m) => m.lessons);
