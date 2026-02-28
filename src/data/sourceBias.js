// Political leaning mapping for major news sources
// Expanded scale with 12 levels for better color gradation
// far-left → left → lean-left → center-left → lean-center-left → center →
// lean-center-right → center-right → lean-right → right → far-right → unhinged

const SOURCE_BIAS = {
  // Far Left (darkest blue)
  'jacobin': { lean: 'far-left', color: '#1a237e', emoji: '🔵🔵' },
  'the-intercept': { lean: 'far-left', color: '#1a237e', emoji: '🔵🔵' },
  'democracy-now': { lean: 'far-left', color: '#1a237e', emoji: '🔵🔵' },
  'mother-jones': { lean: 'far-left', color: '#1a237e', emoji: '🔵🔵' },
  'current-affairs': { lean: 'far-left', color: '#1a237e', emoji: '🔵🔵' },
  'truthout': { lean: 'far-left', color: '#1a237e', emoji: '🔵🔵' },

  // Left (strong blue)
  'msnbc': { lean: 'left', color: '#283593', emoji: '🔵' },
  'cnn': { lean: 'left', color: '#283593', emoji: '🔵' },
  'the-huffington-post': { lean: 'left', color: '#283593', emoji: '🔵' },
  'buzzfeed-news': { lean: 'left', color: '#283593', emoji: '🔵' },
  'vice-news': { lean: 'left', color: '#283593', emoji: '🔵' },
  'vox': { lean: 'left', color: '#283593', emoji: '🔵' },
  'the-guardian-uk': { lean: 'left', color: '#283593', emoji: '🔵' },
  'nbc-news': { lean: 'left', color: '#283593', emoji: '🔵' },
  'cbs-news': { lean: 'left', color: '#283593', emoji: '🔵' },
  'abc-news': { lean: 'left', color: '#283593', emoji: '🔵' },
  'the-washington-post': { lean: 'left', color: '#283593', emoji: '🔵' },
  'slate': { lean: 'left', color: '#283593', emoji: '🔵' },
  'new-york-magazine': { lean: 'left', color: '#283593', emoji: '🔵' },
  'salon': { lean: 'left', color: '#283593', emoji: '🔵' },

  // Lean Left (medium-light blue)
  'politico': { lean: 'lean-left', color: '#3949ab', emoji: '🔵' },
  'the-guardian': { lean: 'lean-left', color: '#3949ab', emoji: '🔵' },
  'the-independent': { lean: 'lean-left', color: '#3949ab', emoji: '🔵' },

  // Center-Left (lighter blue)
  'the-new-york-times': { lean: 'center-left', color: '#5c6bc0', emoji: '🔵⚪' },
  'bbc-news': { lean: 'center-left', color: '#5c6bc0', emoji: '🔵⚪' },
  'npr': { lean: 'center-left', color: '#5c6bc0', emoji: '🔵⚪' },
  'pbs': { lean: 'center-left', color: '#5c6bc0', emoji: '🔵⚪' },
  'time': { lean: 'center-left', color: '#5c6bc0', emoji: '🔵⚪' },
  'the-atlantic': { lean: 'center-left', color: '#5c6bc0', emoji: '🔵⚪' },
  'axios': { lean: 'center-left', color: '#5c6bc0', emoji: '🔵⚪' },
  'usa-today': { lean: 'center-left', color: '#5c6bc0', emoji: '🔵⚪' },

  // Lean Center-Left (blue-gray blend)
  'bloomberg': { lean: 'lean-center-left', color: '#7986cb', emoji: '🔵⚪' },
  'newsweek': { lean: 'lean-center-left', color: '#7986cb', emoji: '🔵⚪' },
  'the-hill': { lean: 'lean-center-left', color: '#7986cb', emoji: '🔵⚪' },
  'marketwatch': { lean: 'lean-center-left', color: '#7986cb', emoji: '🔵⚪' },

  // True Center (neutral gray)
  'reuters': { lean: 'center', color: '#9e9e9e', emoji: '⚪' },
  'associated-press': { lean: 'center', color: '#9e9e9e', emoji: '⚪' },
  'bbc': { lean: 'center', color: '#9e9e9e', emoji: '⚪' },
  'al-jazeera-english': { lean: 'center', color: '#9e9e9e', emoji: '⚪' },
  'the-wall-street-journal': { lean: 'center', color: '#9e9e9e', emoji: '⚪' },
  'c-span': { lean: 'center', color: '#9e9e9e', emoji: '⚪' },
  'christian-science-monitor': { lean: 'center', color: '#9e9e9e', emoji: '⚪' },
  'techcrunch': { lean: 'center', color: '#9e9e9e', emoji: '⚪' },
  'engadget': { lean: 'center', color: '#9e9e9e', emoji: '⚪' },
  'hacker-news': { lean: 'center', color: '#9e9e9e', emoji: '⚪' },
  'techradar': { lean: 'center', color: '#9e9e9e', emoji: '⚪' },
  'cnet': { lean: 'center', color: '#9e9e9e', emoji: '⚪' },
  'the-verge': { lean: 'center', color: '#9e9e9e', emoji: '⚪' },
  'wired': { lean: 'center', color: '#9e9e9e', emoji: '⚪' },
  'ars-technica': { lean: 'center', color: '#9e9e9e', emoji: '⚪' },
  'recode': { lean: 'center', color: '#9e9e9e', emoji: '⚪' },

  // Lean Center-Right (gray-red blend)
  'the-economist': { lean: 'lean-center-right', color: '#f48fb1', emoji: '⚪🔴' },
  'financial-times': { lean: 'lean-center-right', color: '#f48fb1', emoji: '⚪🔴' },
  'quartz': { lean: 'lean-center-right', color: '#f48fb1', emoji: '⚪🔴' },

  // Center-Right (light red)
  'forbes': { lean: 'center-right', color: '#ef9a9a', emoji: '⚪🔴' },
  'reason': { lean: 'center-right', color: '#ef9a9a', emoji: '⚪🔴' },
  'the-american-conservative': { lean: 'center-right', color: '#ef9a9a', emoji: '⚪🔴' },
  'business-insider': { lean: 'center-right', color: '#ef9a9a', emoji: '⚪🔴' },
  'inc-magazine': { lean: 'center-right', color: '#ef9a9a', emoji: '⚪🔴' },

  // Lean Right (medium-light red)
  'the-washington-times': { lean: 'lean-right', color: '#e53935', emoji: '🔴' },
  'the-national-review': { lean: 'lean-right', color: '#e53935', emoji: '🔴' },
  'town-hall': { lean: 'lean-right', color: '#e53935', emoji: '🔴' },
  'american-thinker': { lean: 'lean-right', color: '#e53935', emoji: '🔴' },

  // Right (strong red)
  'fox-news': { lean: 'right', color: '#c62828', emoji: '🔴' },
  'new-york-post': { lean: 'right', color: '#c62828', emoji: '🔴' },
  'national-review': { lean: 'right', color: '#c62828', emoji: '🔴' },
  'daily-mail': { lean: 'right', color: '#c62828', emoji: '🔴' },
  'the-telegraph': { lean: 'right', color: '#c62828', emoji: '🔴' },
  'daily-wire': { lean: 'right', color: '#c62828', emoji: '🔴' },
  'the-federalist': { lean: 'right', color: '#c62828', emoji: '🔴' },
  'wnd': { lean: 'right', color: '#c62828', emoji: '🔴' },
  'newsbusters': { lean: 'right', color: '#c62828', emoji: '🔴' },

  // Far Right (darkest red)
  'breitbart-news': { lean: 'far-right', color: '#b71c1c', emoji: '🔴🔴' },
  'the-blaze': { lean: 'far-right', color: '#b71c1c', emoji: '🔴🔴' },
  'the-epoch-times': { lean: 'far-right', color: '#b71c1c', emoji: '🔴🔴' },
  'one-america-news-network': { lean: 'far-right', color: '#b71c1c', emoji: '🔴🔴' },
  'newsmax': { lean: 'far-right', color: '#b71c1c', emoji: '🔴🔴' },
  'the-gateway-pundit': { lean: 'far-right', color: '#b71c1c', emoji: '🔴🔴' },

  // Unhinged/Conspiracy (orange)
  'infowars': { lean: 'unhinged', color: '#ff6f00', emoji: '🤪💩' },
  'natural-news': { lean: 'unhinged', color: '#ff6f00', emoji: '🤪💩' },
  'zerohedge': { lean: 'unhinged', color: '#ff6f00', emoji: '🤪💩' },
  'the-liberty-daily': { lean: 'unhinged', color: '#ff6f00', emoji: '🤪💩' },
  'beforeitsnews': { lean: 'unhinged', color: '#ff6f00', emoji: '🤪💩' },
  'project-veritas': { lean: 'unhinged', color: '#ff6f00', emoji: '🤪💩' },
};

export function getSourceBias(sourceId) {
  const normalized = sourceId?.toLowerCase().replace(/\s+/g, '-');
  return SOURCE_BIAS[normalized] || { lean: 'unknown', color: '#616161', emoji: '❓' };
}

export function getSourceBiasFromName(sourceName) {
  const normalized = sourceName?.toLowerCase().replace(/\s+/g, '-').replace(/[.']/g, '');
  // Try exact match first
  if (SOURCE_BIAS[normalized]) return SOURCE_BIAS[normalized];
  // Try partial match
  for (const [key, value] of Object.entries(SOURCE_BIAS)) {
    if (normalized?.includes(key) || key.includes(normalized)) return value;
  }
  return { lean: 'unknown', color: '#616161', emoji: '❓' };
}

export const LEAN_LABELS = {
  'far-left': { label: 'FAR LEFT', color: '#1a237e', bg: '#e8eaf6', textColor: '#fff' },
  'left': { label: 'LEFT', color: '#283593', bg: '#c5cae9', textColor: '#fff' },
  'lean-left': { label: 'LEAN LEFT', color: '#3949ab', bg: '#e3f2fd', textColor: '#fff' },
  'center-left': { label: 'CENTER LEFT', color: '#5c6bc0', bg: '#ede7f6', textColor: '#fff' },
  'lean-center-left': { label: 'LEAN CENTER LEFT', color: '#7986cb', bg: '#f3e5f5', textColor: '#fff' },
  'center': { label: 'CENTER', color: '#757575', bg: '#f5f5f5', textColor: '#fff' },
  'lean-center-right': { label: 'LEAN CENTER RIGHT', color: '#f48fb1', bg: '#fce4ec', textColor: '#fff' },
  'center-right': { label: 'CENTER RIGHT', color: '#ef9a9a', bg: '#ffebee', textColor: '#fff' },
  'lean-right': { label: 'LEAN RIGHT', color: '#e53935', bg: '#ffcdd2', textColor: '#fff' },
  'right': { label: 'RIGHT', color: '#c62828', bg: '#ffcdd2', textColor: '#fff' },
  'far-right': { label: 'FAR RIGHT', color: '#b71c1c', bg: '#c62828', textColor: '#fff' },
  'unhinged': { label: '🤪 UNHINGED 💩', color: '#ff6f00', bg: '#fff3e0', textColor: '#fff' },
  'bat-shit-crazy': { label: '🤪 UNHINGED 💩', color: '#ff6f00', bg: '#fff3e0', textColor: '#fff' }, // Legacy name
  'unknown': { label: 'UNRATED', color: '#616161', bg: '#eeeeee', textColor: '#fff' },
};

export default SOURCE_BIAS;
