// FEC.gov API client
// Uses the same api.data.gov key as Congress.gov (VITE_CONGRESS_API_KEY)
// Endpoint base: https://api.open.fec.gov/v1/

import { BILL_TOPIC_KEYWORDS } from '../data/porkKeywords';

const FEC_BASE_URL = 'https://api.open.fec.gov/v1';

function getApiKey() {
  // Reuses the same key source as congress.js
  return import.meta.env.VITE_CONGRESS_API_KEY || localStorage.getItem('congressApiKey') || '';
}

async function fecFetch(endpoint, params = {}) {
  const apiKey = getApiKey();
  if (!apiKey) throw new Error('API key not set. FEC data requires the same key as Congress.gov.');

  const url = new URL(`${FEC_BASE_URL}${endpoint}`);
  url.searchParams.set('api_key', apiKey);
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }

  const res = await fetch(url.toString());
  if (res.status === 429) throw new Error('FEC API rate limit reached. Try again in a moment.');
  if (res.status === 403) throw new Error('Invalid API key for FEC data.');
  if (!res.ok) throw new Error(`FEC API error: ${res.status}`);
  return res.json();
}

/**
 * Search for a candidate by name.
 * Returns array of candidate results.
 * FEC endpoint: GET /candidates/search/
 */
export async function searchCandidateByName(name) {
  if (!name || name === 'Unknown') return [];
  // FEC name search is fuzzy - use first 2 words for best results
  // "Rep. John Smith (D-CA)" → strip "Rep." prefix and party/state suffix
  const cleanName = name
    .replace(/^(Rep\.|Sen\.|Representative|Senator)\s+/i, '')
    .replace(/\s*\([A-Z]-[A-Z]+\).*$/, '')
    .trim();

  const data = await fecFetch('/candidates/search/', {
    name: cleanName,
    office: '',          // don't restrict - sponsor could be Senate or House
    per_page: 5,
  });
  return data.results || [];
}

/**
 * Get the most recent active candidate ID for a sponsor.
 * FEC has multiple entries per person across election cycles.
 * Returns the candidate_id string or null.
 */
export function selectBestCandidate(candidates, sponsorState = '') {
  if (!candidates || candidates.length === 0) return null;

  // Prefer candidates from matching state
  const stateMatches = sponsorState
    ? candidates.filter(c => c.state === sponsorState)
    : candidates;

  const pool = stateMatches.length > 0 ? stateMatches : candidates;

  // Sort by most recent election year descending
  const sorted = pool.sort((a, b) => {
    const aYear = Math.max(...(a.election_years || [0]));
    const bYear = Math.max(...(b.election_years || [0]));
    return bYear - aYear;
  });

  return sorted[0]?.candidate_id || null;
}

/**
 * Fetch itemized contributions (Schedule A) for a candidate.
 * Grouped by contributor employer/industry.
 * FEC endpoint: GET /schedules/schedule_a/
 *
 * Note: Schedule A returns individual itemized contributions TO committees
 * associated with the candidate. This is the correct endpoint for donor info.
 */
export async function fetchCandidateContributions(candidateId) {
  if (!candidateId) return [];

  const currentYear = new Date().getFullYear();
  const twoYearPeriod = currentYear % 2 === 0 ? currentYear : currentYear - 1;

  const data = await fecFetch('/schedules/schedule_a/', {
    candidate_id: candidateId,
    per_page: 100,
    sort: '-contribution_receipt_amount',  // largest first
    two_year_transaction_period: twoYearPeriod,
  });
  return data.results || [];
}

/**
 * Aggregate contributions by employer/industry.
 * Returns top N industries by total contribution amount.
 */
export function aggregateByIndustry(contributions, topN = 5) {
  const industryMap = {};

  for (const contrib of contributions) {
    // FEC Schedule A has contributor_employer and contributor_occupation
    const employer = contrib.contributor_employer || contrib.contributor_occupation || 'Unknown';
    const amount = contrib.contribution_receipt_amount || 0;

    if (!industryMap[employer]) {
      industryMap[employer] = { total: 0, count: 0 };
    }
    industryMap[employer].total += amount;
    industryMap[employer].count += 1;
  }

  return Object.entries(industryMap)
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, topN)
    .map(([employer, data]) => ({
      employer,
      total: data.total,
      count: data.count,
    }));
}

/**
 * Simplified topic keyword set for conflict matching
 */
const BILL_TOPIC_KEYWORDS_FOR_CONFLICT = {
  healthcare: ['health', 'medical', 'hospital', 'medicare', 'medicaid', 'drug', 'pharma'],
  energy: ['energy', 'oil', 'gas', 'nuclear', 'pipeline', 'drill'],
  defense: ['defense', 'military', 'armed forces', 'pentagon', 'weapon'],
  economy: ['bank', 'financial', 'tax', 'trade', 'economy', 'commerce'],
  technology: ['tech', 'cyber', 'digital', 'internet', 'broadband', 'ai'],
  agriculture: ['farm', 'agriculture', 'crop', 'food', 'livestock'],
  infrastructure: ['highway', 'bridge', 'road', 'transit', 'infrastructure'],
  housing: ['housing', 'rent', 'mortgage', 'real estate'],
  education: ['education', 'school', 'student', 'college'],
  environment: ['environment', 'climate', 'pollution', 'conservation'],
};

/**
 * Maps donor employer keywords to bill topics for conflict detection
 */
const INDUSTRY_TOPIC_MAP = {
  pharma: ['healthcare'],
  pharmaceutical: ['healthcare'],
  health: ['healthcare'],
  insurance: ['healthcare', 'economy'],
  hospital: ['healthcare'],
  oil: ['energy', 'environment'],
  petroleum: ['energy', 'environment'],
  gas: ['energy'],
  energy: ['energy', 'environment'],
  pipeline: ['energy', 'infrastructure'],
  defense: ['defense'],
  lockheed: ['defense'],
  raytheon: ['defense'],
  boeing: ['defense', 'infrastructure'],
  bank: ['economy'],
  financial: ['economy'],
  'wall street': ['economy'],
  investment: ['economy'],
  tech: ['technology'],
  software: ['technology'],
  telecom: ['technology', 'infrastructure'],
  broadband: ['technology', 'infrastructure'],
  farm: ['agriculture'],
  agriculture: ['agriculture'],
  food: ['agriculture'],
  construction: ['infrastructure'],
  real: ['housing'],       // "real estate"
  realt: ['housing'],      // "realtor"
  developer: ['housing'],
  education: ['education'],
  university: ['education'],
};

/**
 * Detect potential conflicts of interest between top donors and bill subjects.
 * Maps employer names to BILL_TOPIC_KEYWORDS categories using keyword matching.
 * Returns array of conflict objects.
 */
export function detectConflictsOfInterest(topDonors, billSubjects, billTitle) {
  const subjectLower = [
    ...(billSubjects?.legislativeSubjects || []).map(s => s.name.toLowerCase()),
    (billSubjects?.policyArea?.name || '').toLowerCase(),
    billTitle.toLowerCase(),
  ].join(' ');

  const conflicts = [];

  for (const donor of topDonors) {
    const employerLower = donor.employer.toLowerCase();

    for (const [keyword, topics] of Object.entries(INDUSTRY_TOPIC_MAP)) {
      if (employerLower.includes(keyword)) {
        // Check if any of these topics appear in the bill subjects
        const matchingTopics = topics.filter(topic => {
          const topicKeywords = BILL_TOPIC_KEYWORDS_FOR_CONFLICT[topic] || [topic];
          return topicKeywords.some(kw => subjectLower.includes(kw));
        });

        if (matchingTopics.length > 0) {
          conflicts.push({
            donor: donor.employer,
            amount: donor.total,
            matchedTopics: matchingTopics,
            severity: donor.total >= 50000 ? 'high' : donor.total >= 10000 ? 'medium' : 'low',
          });
          break; // one conflict per donor is enough
        }
      }
    }
  }

  return conflicts;
}

/**
 * Main entry point: given a sponsor name and state, fetch all FEC data.
 * Returns null if no candidate found, or an object with contributions and conflicts.
 */
export async function fetchSponsorFinanceData(sponsorName, sponsorState, billSubjects, billTitle) {
  try {
    const candidates = await searchCandidateByName(sponsorName);
    if (candidates.length === 0) return { found: false, candidateId: null };

    const candidateId = selectBestCandidate(candidates, sponsorState);
    if (!candidateId) return { found: false, candidateId: null };

    const contributions = await fetchCandidateContributions(candidateId);
    const topDonors = aggregateByIndustry(contributions, 5);
    const conflicts = detectConflictsOfInterest(topDonors, billSubjects, billTitle || '');

    return {
      found: true,
      candidateId,
      candidateName: candidates.find(c => c.candidate_id === candidateId)?.name || sponsorName,
      topDonors,
      conflicts,
      contributionCount: contributions.length,
    };
  } catch (err) {
    // Don't throw - FEC data is enhancement, not core feature
    console.warn('FEC data fetch failed:', err.message);
    return { found: false, error: err.message };
  }
}
