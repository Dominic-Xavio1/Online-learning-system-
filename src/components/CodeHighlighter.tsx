import React, { useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';

interface CodeHighlighterProps {
  code: string;
  language: 'cpp' | 'c';
  altCode?: string;
  onLanguageChange?: (lang: 'cpp' | 'c') => void;
  caption?: string;
  compact?: boolean;
}

type TokenKind =
  | 'plain'
  | 'comment'
  | 'string'
  | 'number'
  | 'preproc'
  | 'keyword'
  | 'type'
  | 'fn'
  | 'const';

interface Token {
  kind: TokenKind;
  value: string;
}

const KEYWORDS = new Set([
  'void', 'if', 'else', 'for', 'while', 'return', 'const', 'static',
  'volatile', 'struct', 'typedef', 'true', 'false', 'NULL', 'nullptr',
  'sizeof', 'unsigned', 'long', 'switch', 'case', 'break', 'do', 'IRAM_ATTR',
  'RTC_DATA_ATTR',
]);

const TYPES = new Set([
  'int', 'float', 'double', 'bool', 'char', 'byte', 'uint8_t', 'uint16_t',
  'uint32_t', 'uint64_t', 'int32_t', 'size_t', 'String', 'File',
  'Adafruit_BME280', 'Adafruit_SSD1306', 'HTTPClient', 'JsonDocument',
  'WiFiClient', 'PubSubClient', 'AsyncWebServer', 'AsyncWebServerRequest',
  'BLECharacteristic', 'BLEServer', 'BLEService', 'QueueHandle_t',
  'esp_chip_info_t', 'esp_timer_handle_t', 'esp_timer_create_args_t',
  'gpio_config_t', 'ledc_timer_config_t', 'ledc_channel_config_t',
  'adc_oneshot_unit_handle_t', 'adc_oneshot_unit_init_cfg_t',
  'adc_oneshot_chan_cfg_t', 'i2c_config_t', 'spi_bus_config_t',
  'wifi_init_config_t', 'esp_http_client_config_t', 'esp_http_client_handle_t',
  'esp_now_peer_info_t', 'esp_now_recv_info_t', 'esp_mqtt_client_config_t',
  'esp_mqtt_client_handle_t', 'httpd_req_t', 'esp_err_t', 'camera_config_t',
  'TelemetryPacket', 'Msg', 'ota_error_t',
]);

const TOKEN_CLASSES: Record<TokenKind, string> = {
  plain: 'text-[#E6EDF3]',
  comment: 'text-[#7D8590] italic',
  string: 'text-[#A5D6FF]',
  number: 'text-[#F2CC60]',
  preproc: 'text-[#FF7B72]',
  keyword: 'text-[#FF7B72]',
  type: 'text-[#FFA657]',
  fn: 'text-[#79C0FF]',
  const: 'text-[#7EE787]',
};

function tokenizeLine(line: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  // Preprocessor line
  if (line.trimStart().startsWith('#')) {
    const leading = line.match(/^\s*/)?.[0] ?? '';
    if (leading) tokens.push({ kind: 'plain', value: leading });
    const rest = line.slice(leading.length);
    const spaceIdx = rest.search(/\s/);
    if (spaceIdx === -1) {
      tokens.push({ kind: 'preproc', value: rest });
      return tokens;
    }
    tokens.push({ kind: 'preproc', value: rest.slice(0, spaceIdx) });
    const tail = rest.slice(spaceIdx);
    const angleMatch = tail.match(/^(\s*)(<[^>]+>|"[^"]*")(.*)$/);
    if (angleMatch) {
      if (angleMatch[1]) tokens.push({ kind: 'plain', value: angleMatch[1] });
      tokens.push({ kind: 'string', value: angleMatch[2] });
      if (angleMatch[3]) tokens.push(...tokenizeLine(angleMatch[3]));
      return tokens;
    }
    tokens.push(...tokenizeLine(tail));
    return tokens;
  }

  while (i < line.length) {
    // Line comment
    if (line[i] === '/' && line[i + 1] === '/') {
      tokens.push({ kind: 'comment', value: line.slice(i) });
      break;
    }
    // String or char literal
    if (line[i] === '"' || line[i] === "'") {
      const quote = line[i];
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === '\\' && j + 1 < line.length) {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j++;
          break;
        }
        j++;
      }
      tokens.push({ kind: 'string', value: line.slice(i, j) });
      i = j;
      continue;
    }
    // Hex or decimal number
    if (/[0-9]/.test(line[i]) && (i === 0 || !/[a-zA-Z_]/.test(line[i - 1]))) {
      const rest = line.slice(i);
      const numMatch = rest.match(/^(0x[0-9a-fA-F]+|\d+(\.\d+)?(ULL|UL|LL|U|f|F)?)/);
      if (numMatch) {
        tokens.push({ kind: 'number', value: numMatch[0] });
        i += numMatch[0].length;
        continue;
      }
    }
    // Identifier
    if (/[a-zA-Z_]/.test(line[i])) {
      let j = i + 1;
      while (j < line.length && /[a-zA-Z0-9_]/.test(line[j])) j++;
      const word = line.slice(i, j);
      const nextChar = line[j];
      if (KEYWORDS.has(word)) {
        tokens.push({ kind: 'keyword', value: word });
      } else if (TYPES.has(word)) {
        tokens.push({ kind: 'type', value: word });
      } else if (nextChar === '(') {
        tokens.push({ kind: 'fn', value: word });
      } else if (/^[A-Z][A-Z0-9_]{2,}$/.test(word)) {
        tokens.push({ kind: 'const', value: word });
      } else {
        tokens.push({ kind: 'plain', value: word });
      }
      i = j;
      continue;
    }
    // Single punctuation/whitespace
    tokens.push({ kind: 'plain', value: line[i] });
    i++;
  }
  return tokens;
}

export const CodeHighlighter: React.FC<CodeHighlighterProps> = ({
  code,
  language,
  altCode,
  onLanguageChange,
  caption,
  compact = false,
}) => {
  const [copied, setCopied] = useState(false);

  const lines = useMemo(() => code.split('\n'), [code]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-xl overflow-hidden border border-[#28303C] bg-[#0B0F15] text-[#E6EDF3]">
      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 px-3.5 py-2 bg-[#131922] border-b border-[#222933]">
        <div className="flex items-center gap-3 min-w-0">
          {altCode && onLanguageChange ? (
            <div className="flex items-center gap-1 p-0.5 rounded-lg bg-[#0B0F15] border border-[#28303C]">
              <button
                type="button"
                onClick={() => onLanguageChange('cpp')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  language === 'cpp'
                    ? 'bg-[#212A36] text-sky-300'
                    : 'text-[#8B949E] hover:text-[#E6EDF3]'
                }`}
              >
                Arduino C++
              </button>
              <button
                type="button"
                onClick={() => onLanguageChange('c')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  language === 'c'
                    ? 'bg-[#212A36] text-sky-300'
                    : 'text-[#8B949E] hover:text-[#E6EDF3]'
                }`}
              >
                ESP-IDF C
              </button>
            </div>
          ) : (
            <span className="text-xs font-mono text-[#8B949E] whitespace-nowrap">
              {language === 'cpp' ? 'main.cpp' : 'main.c'}
            </span>
          )}
          {caption && (
            <span className="hidden sm:inline text-xs text-[#8B949E] truncate">
              {caption}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-medium text-[#C9D1D9] hover:text-white hover:bg-[#212A36] transition-colors whitespace-nowrap shrink-0"
          aria-label="Copy code"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* Code viewport */}
      <div className={`overflow-x-auto font-mono ${compact ? 'text-xs leading-5' : 'text-[12.5px] leading-6'} py-3`}>
        <table className="w-full border-collapse">
          <tbody>
            {lines.map((line, idx) => (
              <tr key={idx} className="hover:bg-white/[0.03]">
                <td className="select-none text-right pr-4 pl-3.5 text-[#484F58] tabular-nums w-10 align-top">
                  {idx + 1}
                </td>
                <td className="pr-4 whitespace-pre">
                  {line.length === 0 ? (
                    ' '
                  ) : (
                    tokenizeLine(line).map((tok, tIdx) => (
                      <span key={tIdx} className={TOKEN_CLASSES[tok.kind]}>
                        {tok.value}
                      </span>
                    ))
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
