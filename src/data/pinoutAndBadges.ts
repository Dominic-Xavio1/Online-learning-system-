import { AchievementBadge, EspPinInfo } from '../types';

export const ESP32_DEVKIT_PINS: EspPinInfo[] = [
  // Left side (top to bottom)
  { gpio: 'EN', label: 'EN', side: 'left', position: 0, category: 'power', capabilities: ['Reset'], note: 'Active-LOW chip enable / reset pin. Pulling LOW reboots the ESP32.' },
  { gpio: 36, label: 'VP / 36', side: 'left', position: 1, category: 'input_only', capabilities: ['ADC1_CH0', 'RTC'], note: 'Input-only. No internal pull-up/pull-down. Safe with Wi-Fi.' },
  { gpio: 39, label: 'VN / 39', side: 'left', position: 2, category: 'input_only', capabilities: ['ADC1_CH3', 'RTC'], note: 'Input-only. Ideal for analog sensors or battery dividers.' },
  { gpio: 34, label: 'D34', side: 'left', position: 3, category: 'input_only', capabilities: ['ADC1_CH6', 'RTC'], note: 'Input-only. Cannot drive LEDs or relays.' },
  { gpio: 35, label: 'D35', side: 'left', position: 4, category: 'input_only', capabilities: ['ADC1_CH7', 'RTC'], note: 'Input-only. Great for ADC1 voltage measurements.' },
  { gpio: 32, label: 'D32', side: 'left', position: 5, category: 'safe', capabilities: ['ADC1_CH4', 'Touch9', 'PWM', 'RTC'], note: 'Versatile safe GPIO with ADC1, touch, and output support.' },
  { gpio: 33, label: 'D33', side: 'left', position: 6, category: 'safe', capabilities: ['ADC1_CH5', 'Touch8', 'PWM', 'RTC'], note: 'Versatile safe GPIO. Common choice for EXT0 deep-sleep wake.' },
  { gpio: 25, label: 'D25', side: 'left', position: 7, category: 'safe', capabilities: ['DAC1', 'ADC2_CH8', 'PWM', 'RTC'], note: 'True 8-bit analog output (DAC1). ADC2 unavailable during Wi-Fi.' },
  { gpio: 26, label: 'D26', side: 'left', position: 8, category: 'safe', capabilities: ['DAC2', 'ADC2_CH9', 'PWM', 'RTC'], note: 'True 8-bit analog output (DAC2). Great for relay/motor outputs.' },
  { gpio: 27, label: 'D27', side: 'left', position: 9, category: 'safe', capabilities: ['ADC2_CH7', 'Touch7', 'PWM', 'RTC'], note: 'Safe digital I/O, interrupt input, and capacitive touch.' },
  { gpio: 14, label: 'D14', side: 'left', position: 10, category: 'strapping', capabilities: ['HSPI_CLK', 'PWM', 'ADC2_CH6'], note: 'Outputs brief PWM signal at boot. Safe after startup.' },
  { gpio: 12, label: 'D12', side: 'left', position: 11, category: 'strapping', capabilities: ['HSPI_MISO', 'Touch5', 'ADC2_CH5'], note: 'Boot fails if pulled HIGH during reset! Avoid pull-ups here.' },
  { gpio: 13, label: 'D13', side: 'left', position: 12, category: 'safe', capabilities: ['HSPI_MOSI', 'Touch4', 'ADC2_CH4'], note: 'Safe digital I/O and default HSPI MOSI pin.' },
  { gpio: 'GND', label: 'GND', side: 'left', position: 13, category: 'power', capabilities: ['Ground'], note: '0V common reference ground.' },
  { gpio: 'VIN', label: 'VIN / 5V', side: 'left', position: 14, category: 'power', capabilities: ['5V Input'], note: '5V supply feeding the onboard 3.3V regulator.' },

  // Right side (top to bottom)
  { gpio: 23, label: 'D23', side: 'right', position: 0, category: 'safe', capabilities: ['VSPI_MOSI', 'PWM'], note: 'Safe output and default VSPI MOSI data line.' },
  { gpio: 22, label: 'D22', side: 'right', position: 1, category: 'safe', capabilities: ['I2C_SCL', 'PWM'], note: 'Default I2C clock line (SCL) for OLED & BME280.' },
  { gpio: 1, label: 'TX0', side: 'right', position: 2, category: 'uart', capabilities: ['UART0_TX'], note: 'Debug serial TX & USB flashing. Avoid general peripherals.' },
  { gpio: 3, label: 'RX0', side: 'right', position: 3, category: 'uart', capabilities: ['UART0_RX'], note: 'Debug serial RX & USB flashing. HIGH at boot.' },
  { gpio: 21, label: 'D21', side: 'right', position: 4, category: 'safe', capabilities: ['I2C_SDA', 'PWM'], note: 'Default I2C data line (SDA) for OLED & BME280.' },
  { gpio: 19, label: 'D19', side: 'right', position: 5, category: 'safe', capabilities: ['VSPI_MISO', 'PWM'], note: 'Safe digital I/O and default VSPI MISO line.' },
  { gpio: 18, label: 'D18', side: 'right', position: 6, category: 'safe', capabilities: ['VSPI_CLK', 'PWM'], note: 'Safe digital I/O and default VSPI clock line.' },
  { gpio: 5, label: 'D5', side: 'right', position: 7, category: 'strapping', capabilities: ['VSPI_CS', 'PWM'], note: 'Strapping pin for SDIO timing; outputs PWM at boot.' },
  { gpio: 17, label: 'TX2', side: 'right', position: 8, category: 'safe', capabilities: ['UART2_TX', 'PWM'], note: 'Very safe general GPIO or secondary hardware serial TX.' },
  { gpio: 16, label: 'RX2', side: 'right', position: 9, category: 'safe', capabilities: ['UART2_RX', 'PWM'], note: 'Very safe general GPIO, LED PWM, or secondary serial RX.' },
  { gpio: 4, label: 'D4', side: 'right', position: 10, category: 'safe', capabilities: ['Touch0', 'ADC2_CH0', 'PWM'], note: 'Safe digital I/O and capacitive touch pad T0.' },
  { gpio: 2, label: 'D2', side: 'right', position: 11, category: 'strapping', capabilities: ['Onboard LED', 'Touch2', 'ADC2_CH2'], note: 'Wired to blue onboard LED. Must stay floating/LOW to flash.' },
  { gpio: 15, label: 'D15', side: 'right', position: 12, category: 'strapping', capabilities: ['HSPI_CS', 'Touch3', 'ADC2_CH3'], note: 'Controls boot ROM log output; brief PWM on boot.' },
  { gpio: 'GND', label: 'GND', side: 'right', position: 13, category: 'power', capabilities: ['Ground'], note: '0V common reference ground.' },
  { gpio: '3V3', label: '3V3', side: 'right', position: 14, category: 'power', capabilities: ['3.3V Output'], note: 'Regulated 3.3V logic power rail (~500 mA max).' },
];

export const ACHIEVEMENT_BADGES: AchievementBadge[] = [
  {
    id: 'badge-first-spark',
    title: 'First Spark',
    criteria: 'Complete your first ESP32 lesson',
    icon: 'zap',
  },
  {
    id: 'badge-notebook',
    title: 'Draftsman',
    criteria: 'Log 3 lesson summaries into your notebook',
    icon: 'book',
  },
  {
    id: 'badge-streak-3',
    title: '3-Day Streak',
    criteria: 'Study 3 days in a row',
    icon: 'flame',
  },
  {
    id: 'badge-gpio-master',
    title: 'GPIO Master',
    criteria: 'Complete all lessons in Module 1',
    icon: 'cpu',
  },
  {
    id: 'badge-wireless',
    title: 'RF Builder',
    criteria: 'Complete all lessons in Wi-Fi & ESP-NOW',
    icon: 'wifi',
  },
  {
    id: 'badge-first-project',
    title: 'Hardware Shipper',
    criteria: 'Complete your first hardware project build',
    icon: 'wrench',
  },
  {
    id: 'badge-scholar',
    title: 'Halfway Engineer',
    criteria: 'Complete 9 lessons across the curriculum',
    icon: 'layers',
  },
  {
    id: 'badge-pro',
    title: 'Embedded Pro',
    criteria: 'Reach 1,500 XP total',
    icon: 'award',
  },
];
