import { HardwareProject } from '../types';

export const HARDWARE_PROJECTS: HardwareProject[] = [
  {
    id: 'proj-weather-oled',
    title: 'BME280 & OLED Weather Station',
    summary:
      'Build a compact desk weather instrument reading temperature, humidity, and barometric pressure over I2C and rendering crisp live telemetry on a 0.96" SSD1306 OLED.',
    difficulty: 'Beginner',
    buildTime: '2 hrs',
    moduleId: 'mod-3-buses',
    xpReward: 250,
    rntUrl: 'https://randomnerdtutorials.com/esp32-bme280-arduino-ide-pressure-temperature-humidity/',
    imageUrl: '/src/assets/images/project_weather_station_1798641357563.jpg',
    circuitScenario: 'i2c_bme_oled',
    bom: [
      'ESP32 DevKit V1 (30-pin)',
      'BME280 3.3V I2C Breakout',
      '0.96" SSD1306 I2C OLED Display',
      '400-point Breadboard',
      '8× Female-to-Male Jumper Wires',
    ],
    wiring: [
      { espPin: 'GPIO 21', target: 'BME280 SDA & OLED SDA', note: 'Shared I2C data bus' },
      { espPin: 'GPIO 22', target: 'BME280 SCL & OLED SCL', note: 'Shared I2C clock bus' },
      { espPin: '3V3', target: 'VIN / VCC', note: 'Regulated 3.3V supply' },
      { espPin: 'GND', target: 'GND', note: 'Common ground rail' },
    ],
    learningGoals: [
      'Share a single I2C bus between two peripherals cleanly',
      'Manage SSD1306 framebuffer refreshes without flicker',
      'Compute altitude estimates from sea-level barometric pressure',
    ],
    starterCode: `#include <Wire.h>
#include <Adafruit_BME280.h>
#include <Adafruit_SSD1306.h>

Adafruit_BME280 bme;
Adafruit_SSD1306 oled(128, 64, &Wire, -1);

void setup() {
  Wire.begin(21, 22);
  bme.begin(0x76);
  oled.begin(SSD1306_SWITCHCAPVCC, 0x3C);
  oled.setTextColor(SSD1306_WHITE);
}

void loop() {
  oled.clearDisplay();
  oled.setCursor(0, 0);
  oled.printf("TEMP: %.1f C\\n", bme.readTemperature());
  oled.printf("HUM : %.1f %%\\n", bme.readHumidity());
  oled.printf("PRES: %.1f hPa\\n", bme.readPressure() / 100.0F);
  oled.display();
  delay(2000);
}`,
  },
  {
    id: 'proj-smart-relay',
    title: 'Web-Controlled 2-Channel Relay Node',
    summary:
      'Control two lamps or bench DC loads from any phone or laptop on your Wi-Fi network using an asynchronous web server hosted in LittleFS flash.',
    difficulty: 'Intermediate',
    buildTime: '3 hrs',
    moduleId: 'mod-5-iot',
    xpReward: 300,
    rntUrl: 'https://randomnerdtutorials.com/esp32-relay-module-ac-web-server/',
    imageUrl: '/src/assets/images/project_smart_relay_1798641358110.jpg',
    circuitScenario: 'relay_driver',
    bom: [
      'ESP32 DevKit V1',
      '2-Channel 5V Optocoupled Relay Module',
      '220Ω Resistor + Status LED',
      'External 5V 1A Power Supply',
      'Insulated Project Enclosure',
    ],
    wiring: [
      { espPin: 'GPIO 26', target: 'Relay IN1', note: 'Active-LOW trigger' },
      { espPin: 'GPIO 27', target: 'Relay IN2', note: 'Active-LOW trigger' },
      { espPin: 'GPIO 16', target: '220Ω → Status LED', note: 'Optional board heartbeat' },
      { espPin: '5V / GND', target: 'Relay VCC / GND', note: 'Common ground with ESP32' },
    ],
    learningGoals: [
      'Initialize relay outputs safely to avoid power-on chatter',
      'Serve responsive controls over LittleFS + AsyncWebServer',
      'Persist last relay state in NVS Preferences across reboots',
    ],
    starterCode: `#include <WiFi.h>
#include <ESPAsyncWebServer.h>

const uint8_t RELAY_1 = 26;
AsyncWebServer server(80);

void setup() {
  digitalWrite(RELAY_1, HIGH); // Keep OFF before pinMode
  pinMode(RELAY_1, OUTPUT);
  WiFi.begin("SSID", "PASS");
  server.on("/toggle", HTTP_POST, [](AsyncWebServerRequest *r) {
    digitalWrite(RELAY_1, !digitalRead(RELAY_1));
    r->send(200, "text/plain", "OK");
  });
  server.begin();
}`,
  },
  {
    id: 'proj-esp32-cam',
    title: 'ESP32-CAM Motion Snapshot Alert',
    summary:
      'Wire a PIR motion sensor to an AI-Thinker ESP32-CAM to capture crisp JPEG frames, save them onto microSD, and serve a live MJPEG video stream on your LAN.',
    difficulty: 'Intermediate',
    buildTime: '3.5 hrs',
    moduleId: 'mod-4-wireless',
    xpReward: 320,
    rntUrl: 'https://randomnerdtutorials.com/projects-esp32-cam/',
    imageUrl: '/src/assets/images/project_esp32_cam_1798641358223.jpg',
    circuitScenario: 'button_isr',
    bom: [
      'AI-Thinker ESP32-CAM Module (OV2640)',
      'FTDI USB-to-TTL Programmer (3.3V)',
      'HC-SR501 PIR Motion Sensor',
      'microSD Card (≤ 32 GB, FAT32)',
      '5V 2A Regulated Supply',
    ],
    wiring: [
      { espPin: 'GPIO 13', target: 'PIR OUT', note: 'Wake/trigger on motion edge' },
      { espPin: 'GPIO 0 → GND', target: 'Flash Mode Jumper', note: 'Remove after uploading sketch' },
      { espPin: 'U0R / U0T', target: 'FTDI TX / RX', note: '3.3V logic serial flashing' },
    ],
    learningGoals: [
      'Initialize PSRAM buffers for SXGA/UXGA JPEG capture',
      'Handle brownout protection with clean 5V decoupling capacitors',
      'Stream camera frames safely over HTTP multipart responses',
    ],
    starterCode: `#include "esp_camera.h"

void initCamera() {
  camera_config_t config;
  config.ledc_channel = LEDC_CHANNEL_0;
  config.pixel_format = PIXFORMAT_JPEG;
  config.frame_size = FRAMESIZE_SVGA;
  config.jpeg_quality = 12;
  config.fb_count = 2;
  esp_camera_init(&config);
}`,
  },
  {
    id: 'proj-esp-now-net',
    title: 'ESP-NOW Multi-Node Sensor Mesh',
    summary:
      'Link two or more ESP32 boards directly without Wi-Fi router overhead, forwarding live temperature packets in under 5 ms to a central desk hub.',
    difficulty: 'Intermediate',
    buildTime: '2.5 hrs',
    moduleId: 'mod-4-wireless',
    xpReward: 300,
    rntUrl: 'https://randomnerdtutorials.com/esp-now-many-to-one-esp32/',
    imageUrl: '/src/assets/images/project_esp_now_1798641360721.jpg',
    circuitScenario: 'esp_now',
    bom: [
      '2× ESP32 DevKit V1 Boards',
      '1× BME280 or DHT22 Sensor',
      '2× USB Power Cables',
      'Optional LiFePO4 3.2V Battery Pack',
    ],
    wiring: [
      { espPin: 'GPIO 21 / 22', target: 'Node 1 Sensor', note: 'Reads & transmits every 5 s' },
      { espPin: 'Wireless 2.4 GHz', target: 'Hub Board MAC', note: 'No router credentials needed' },
    ],
    learningGoals: [
      'Extract factory MAC addresses and register encrypted peers',
      'Transmit packed C structs cleanly across heterogeneous nodes',
      'Bridge ESP-NOW packets into an MQTT/HTTP gateway hub',
    ],
    starterCode: `#include <WiFi.h>
#include <esp_now.h>

typedef struct {
  int id;
  float temp;
} Msg;

void onRecv(const esp_now_recv_info_t *info, const uint8_t *d, int len) {
  Msg m;
  memcpy(&m, d, sizeof(m));
  Serial.printf("Node %d -> %.1f C\\n", m.id, m.temp);
}`,
  },
  {
    id: 'proj-mqtt-thermostat',
    title: 'MQTT Smart Thermostat Dashboard',
    summary:
      'Publish live room temperature to a Mosquitto MQTT broker and switch a relay with hysteresis logic so HVAC relays never chatter near the setpoint.',
    difficulty: 'Intermediate',
    buildTime: '3 hrs',
    moduleId: 'mod-5-iot',
    xpReward: 320,
    rntUrl: 'https://randomnerdtutorials.com/esp32-mqtt-publish-subscribe-arduino-ide/',
    circuitScenario: 'relay_driver',
    bom: [
      'ESP32 DevKit V1',
      'DS18B20 or BME280 Sensor',
      '1-Channel Relay Module',
      '4.7 kΩ Pull-Up Resistor (for DS18B20)',
    ],
    wiring: [
      { espPin: 'GPIO 4', target: 'DS18B20 Data', note: '4.7kΩ pull-up to 3.3V' },
      { espPin: 'GPIO 26', target: 'Relay IN', note: 'Switches heater/fan load' },
    ],
    learningGoals: [
      'Implement deadband hysteresis (±0.5°C) to protect mechanical relays',
      'Use MQTT Last Will & Testament for offline health alerting',
    ],
    starterCode: `const float SETPOINT = 22.0f;
const float HYSTERESIS = 0.5f;

void updateThermostat(float tempC, bool &relayOn) {
  if (tempC < SETPOINT - HYSTERESIS) relayOn = true;
  else if (tempC > SETPOINT + HYSTERESIS) relayOn = false;
  digitalWrite(26, relayOn ? LOW : HIGH);
}`,
  },
  {
    id: 'proj-solar-soil',
    title: 'Deep-Sleep Solar Soil Moisture Node',
    summary:
      'Build a field-ready garden monitor using a capacitive soil probe, voltage divider battery sense on ADC1, and 15-minute deep sleep intervals.',
    difficulty: 'Advanced',
    buildTime: '4 hrs',
    moduleId: 'mod-6-pro',
    xpReward: 400,
    rntUrl: 'https://randomnerdtutorials.com/esp32-deep-sleep-arduino-ide-wake-up-sources/',
    circuitScenario: 'pinout',
    bom: [
      'ESP32 Board (low-IQ LDO recommended)',
      'Capacitive Soil Moisture Sensor v1.2',
      '2× 100 kΩ Resistors (Battery Divider)',
      '18650 Li-Ion Cell + TP4056 + 6V Solar Panel',
    ],
    wiring: [
      { espPin: 'GPIO 34 (ADC1)', target: 'Soil Sensor AOUT', note: 'Safe with Wi-Fi active' },
      { espPin: 'GPIO 35 (ADC1)', target: 'Battery Divider Midpoint', note: 'Halves 4.2V max to 2.1V' },
    ],
    learningGoals: [
      'Calibrate dry/wet soil ADC endpoints cleanly',
      'Measure Li-Ion state of charge safely without exceeding 3.3V',
      'Minimize wake-on duration to push battery life past 3 months',
    ],
    starterCode: `const uint8_t SOIL_PIN = 34;
const uint8_t BATT_PIN = 35;

void setup() {
  int dry = 3200, wet = 1400;
  int raw = analogRead(SOIL_PIN);
  int pct = constrain(map(raw, dry, wet, 0, 100), 0, 100);
  esp_sleep_enable_timer_wakeup(15ULL * 60ULL * 1000000ULL);
  esp_deep_sleep_start();
}`,
  },
  {
    id: 'proj-ble-beacon',
    title: 'BLE Environmental Sensor Beacon',
    summary:
      'Stream battery-friendly temperature and humidity readings directly to your iPhone using custom BLE GATT characteristics and notify events.',
    difficulty: 'Beginner',
    buildTime: '1.5 hrs',
    moduleId: 'mod-5-iot',
    xpReward: 220,
    rntUrl: 'https://randomnerdtutorials.com/esp32-ble-server-client/',
    circuitScenario: 'i2c_bme_oled',
    bom: ['ESP32 DevKit V1', 'BME280 or DHT22 Sensor', 'Breadboard + Jumper Wires'],
    wiring: [
      { espPin: 'GPIO 21 / 22', target: 'BME280 SDA / SCL', note: 'Standard I2C bus' },
    ],
    learningGoals: [
      'Expose standard Bluetooth SIG UUIDs for instant mobile app compatibility',
      'Trigger low-power notifications only on measurable deltas',
    ],
    starterCode: `#include <BLEDevice.h>

void notifyTemp(BLECharacteristic *ch, float t) {
  char out[12];
  snprintf(out, sizeof(out), "%.1f C", t);
  ch->setValue(out);
  ch->notify();
}`,
  },
  {
    id: 'proj-telegram-alarm',
    title: 'PIR Door Alarm with HTTPS Alerts',
    summary:
      'Detect entry movement with a hardware interrupt PIR sensor and push instant encrypted HTTPS Telegram messages straight to your phone.',
    difficulty: 'Beginner',
    buildTime: '2 hrs',
    moduleId: 'mod-1-gpio',
    xpReward: 240,
    rntUrl: 'https://randomnerdtutorials.com/esp32-telegram-motion-detection-arduino/',
    circuitScenario: 'button_isr',
    bom: ['ESP32 DevKit V1', 'AM312 or HC-SR501 PIR Sensor', 'Magnetic Reed Switch', 'Active Buzzer (3.3V)'],
    wiring: [
      { espPin: 'GPIO 27', target: 'PIR Output', note: 'Rising-edge interrupt pin' },
      { espPin: 'GPIO 16', target: 'Status LED / Buzzer', note: 'Local arm/alarm alert' },
    ],
    learningGoals: [
      'Avoid blocking HTTPS TLS calls inside an interrupt handler',
      'Implement alert cooldown timers to prevent notification storms',
    ],
    starterCode: `volatile bool motionDetected = false;

void IRAM_ATTR onMotion() {
  motionDetected = true;
}

void setup() {
  pinMode(27, INPUT);
  attachInterrupt(digitalPinToInterrupt(27), onMotion, RISING);
}`,
  },
];
