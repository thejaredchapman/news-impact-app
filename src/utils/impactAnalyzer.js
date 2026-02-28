// Impact analysis engine - analyzes how news/policies affect different demographics
// Enhanced with policy-specific topics for Trump second term tracking

const TOPIC_KEYWORDS = {
  economy: ['economy', 'gdp', 'inflation', 'recession', 'jobs', 'unemployment', 'wage', 'salary', 'market', 'stock', 'trade', 'tariff', 'interest rate', 'federal reserve', 'fed', 'cost of living', 'price', 'housing', 'rent', 'mortgage'],
  healthcare: ['health', 'hospital', 'medical', 'insurance', 'medicare', 'medicaid', 'drug', 'pharmaceutical', 'vaccine', 'pandemic', 'covid', 'mental health', 'obamacare', 'aca', 'prescription', 'doctor', 'nurse'],
  education: ['education', 'school', 'college', 'university', 'student', 'loan', 'tuition', 'teacher', 'degree', 'scholarship', 'pell grant', 'k-12', 'curriculum', 'graduation'],
  military: ['military', 'veteran', 'defense', 'pentagon', 'army', 'navy', 'marine', 'air force', 'deployment', 'va ', 'veterans affairs', 'gi bill', 'national guard', 'war', 'troops', 'missile', 'nato'],
  immigration: ['immigration', 'immigrant', 'border', 'visa', 'deportation', 'asylum', 'refugee', 'daca', 'citizenship', 'undocumented', 'ice ', 'green card', 'migration', 'alien', 'border wall', 'border patrol', 'cbp', 'remain in mexico'],
  civil_rights: ['discrimination', 'civil rights', 'equality', 'racism', 'sexism', 'lgbtq', 'transgender', 'voting rights', 'affirmative action', 'diversity', 'inclusion', 'dei', 'hate crime', 'police', 'justice'],
  taxes: ['tax', 'irs', 'refund', 'deduction', 'bracket', 'income tax', 'property tax', 'sales tax', 'corporate tax', 'estate tax', 'capital gains'],
  environment: ['climate', 'environment', 'pollution', 'carbon', 'renewable', 'solar', 'wind energy', 'fossil fuel', 'oil', 'gas', 'epa', 'clean water', 'air quality', 'wildfire', 'flood', 'hurricane', 'paris agreement', 'drilling', 'pipeline'],
  technology: ['technology', 'tech', 'ai', 'artificial intelligence', 'automation', 'robot', 'cyber', 'privacy', 'data', 'surveillance', 'social media', 'internet', 'broadband', 'digital', 'tiktok', 'crypto', 'bitcoin'],
  housing: ['housing', 'rent', 'mortgage', 'eviction', 'homeless', 'affordable housing', 'section 8', 'zoning', 'real estate', 'property', 'home price', 'foreclosure'],
  religion: ['religion', 'religious', 'church', 'mosque', 'synagogue', 'faith', 'prayer', 'christian', 'muslim', 'jewish', 'hindu', 'buddhist', 'atheist', 'abortion', 'reproductive', 'religious freedom'],
  social_security: ['social security', 'retirement', 'pension', 'senior', 'elderly', 'aging', 'medicare', 'aarp', '401k', 'ssa'],
  crime: ['crime', 'gun', 'shooting', 'firearm', 'violence', 'murder', 'theft', 'prison', 'incarceration', 'bail', 'sentencing', 'police', 'law enforcement', 'fbi'],
  food: ['food', 'agriculture', 'farm', 'snap', 'food stamps', 'nutrition', 'hunger', 'grocery', 'organic', 'gmo'],
  // Policy-specific topics for Trump's second term
  tariffs: ['tariff', 'trade war', 'import duty', 'import tax', 'trade deficit', 'trade agreement', 'trade deal', 'customs', 'protectionism', 'reciprocal tariff', 'trade barrier'],
  executive_order: ['executive order', 'executive action', 'presidential memorandum', 'proclamation', 'presidential directive', 'executive mandate'],
  deportation: ['deportation', 'mass deportation', 'ice raid', 'removal', 'illegal alien', 'undocumented', 'sanctuary city', 'border enforcement', 'immigration enforcement'],
  government_reform: ['doge', 'government efficiency', 'federal workforce', 'agency reduction', 'bureaucracy', 'government spending', 'government waste', 'federal employee', 'civil service', 'government shutdown'],
  trade_war: ['trade war', 'china trade', 'trade sanctions', 'economic warfare', 'trade retaliation', 'trade dispute', 'supply chain', 'reshoring', 'nearshoring'],
  sanctions: ['sanctions', 'embargo', 'foreign aid', 'diplomatic', 'diplomacy', 'foreign policy', 'state department', 'international relations', 'treaty', 'alliance'],
  energy: ['energy independence', 'drill', 'keystone', 'lng', 'natural gas', 'coal', 'nuclear', 'energy policy', 'energy production', 'opec', 'oil production'],
};

function detectTopics(article, customKeywords = []) {
  const text = `${article.title || ''} ${article.description || ''} ${article.content || ''} ${article.abstract || ''} ${article.summary || ''}`.toLowerCase();
  const topics = [];
  for (const [topic, keywords] of Object.entries(TOPIC_KEYWORDS)) {
    for (const keyword of keywords) {
      if (text.includes(keyword)) {
        topics.push(topic);
        break;
      }
    }
  }

  // Check custom keywords — if any match the article text, boost by adding a 'custom_match' topic
  if (customKeywords.length > 0) {
    const matched = customKeywords.filter(kw => text.includes(kw.toLowerCase()));
    if (matched.length > 0) {
      topics.push('custom_match');
      // Also store matched keywords on the article for display
      article._matchedKeywords = matched;
    }
  }

  return topics.length > 0 ? topics : ['general'];
}

// Impact scores by demographic and topic (-3 to +3)
const IMPACT_MATRIX = {
  gender: {
    male: {
      military: 2, civil_rights: 0, healthcare: 1, economy: 1, crime: 1,
      tariffs: 1, government_reform: 1, energy: 1,
    },
    female: {
      healthcare: 2, civil_rights: 2, religion: -1, economy: 1, education: 1,
      government_reform: 1,
    },
    'non-binary': {
      civil_rights: 3, healthcare: 2, religion: -1,
      executive_order: 2,
    },
  },
  race: {
    white: {
      taxes: 1, economy: 1, housing: 1, tariffs: 1,
    },
    black: {
      civil_rights: 3, crime: 2, education: 2, housing: 2, economy: 2, healthcare: 2,
      deportation: 1, government_reform: 1,
    },
    hispanic: {
      immigration: 3, civil_rights: 2, economy: 2, education: 2, healthcare: 2,
      deportation: 3, tariffs: 2,
    },
    asian: {
      immigration: 2, education: 2, civil_rights: 2, technology: 1,
      trade_war: 3, tariffs: 2, sanctions: 2,
    },
    'native-american': {
      environment: 3, civil_rights: 3, healthcare: 2, education: 2,
      energy: 3,
    },
    'pacific-islander': {
      environment: 3, immigration: 2, healthcare: 2,
    },
    'middle-eastern': {
      immigration: 2, civil_rights: 2, military: 2, religion: 2,
      sanctions: 3, deportation: 2,
    },
    multiracial: {
      civil_rights: 2, education: 1, healthcare: 1,
    },
  },
  socioeconomic: {
    'poverty': {
      economy: 3, healthcare: 3, housing: 3, food: 3, education: 2, taxes: -1, social_security: 2, crime: 2,
      tariffs: 3, government_reform: 2,
    },
    'working-class': {
      economy: 3, healthcare: 2, housing: 2, taxes: 2, education: 2, food: 2,
      tariffs: 3, trade_war: 2, energy: 2,
    },
    'middle-class': {
      economy: 2, taxes: 2, housing: 2, education: 2, healthcare: 1,
      tariffs: 2, trade_war: 1,
    },
    'upper-middle': {
      taxes: 2, economy: 1, education: 1, technology: 1, housing: 1,
      tariffs: 1,
    },
    'wealthy': {
      taxes: 3, economy: 1, technology: 1,
      government_reform: 1,
    },
  },
  education: {
    'no-diploma': {
      economy: 3, education: 3, housing: 2, healthcare: 2, crime: 2,
      deportation: 2, tariffs: 2,
    },
    'high-school': {
      economy: 2, education: 2, military: 1, housing: 2,
      tariffs: 2,
    },
    'some-college': {
      education: 3, economy: 2, technology: 1,
    },
    'bachelors': {
      education: 2, economy: 1, technology: 1, taxes: 1,
    },
    'masters': {
      education: 1, technology: 1, taxes: 1, economy: 1,
      government_reform: 1,
    },
    'doctorate': {
      education: 1, technology: 2, taxes: 1,
      government_reform: 2,
    },
    'trade-school': {
      economy: 2, education: 2, housing: 1,
      tariffs: 2, energy: 2,
    },
  },
  religion: {
    'christian': { religion: 2, civil_rights: 1, education: 1 },
    'catholic': { religion: 2, immigration: 1, healthcare: 1 },
    'jewish': { religion: 2, civil_rights: 2, military: 1, sanctions: 2 },
    'muslim': { religion: 3, immigration: 2, civil_rights: 2, military: 2, deportation: 2, sanctions: 2 },
    'hindu': { religion: 2, immigration: 1, technology: 1, trade_war: 1 },
    'buddhist': { religion: 2, environment: 1 },
    'atheist': { religion: 1, civil_rights: 1, education: 1 },
    'agnostic': { religion: 1, civil_rights: 1 },
    'other': { religion: 1 },
  },
  military: {
    'active-duty': {
      military: 3, healthcare: 2, housing: 2, economy: 2, education: 1,
      sanctions: 2, executive_order: 2,
    },
    'veteran': {
      military: 3, healthcare: 3, housing: 2, economy: 2, social_security: 2, education: 2,
      government_reform: 2,
    },
    'reserve': { military: 2, healthcare: 1, economy: 1 },
    'military-family': { military: 2, healthcare: 2, housing: 2, education: 1 },
    'none': { military: 0 },
  },
  age: {
    '18-24': {
      education: 3, economy: 2, technology: 2, housing: 2, civil_rights: 2,
      government_reform: 1,
    },
    '25-34': {
      economy: 2, housing: 3, education: 2, healthcare: 1, technology: 2,
      tariffs: 2,
    },
    '35-44': {
      economy: 2, housing: 2, education: 2, healthcare: 2, taxes: 2,
      tariffs: 2,
    },
    '45-54': {
      economy: 2, healthcare: 2, taxes: 2, social_security: 1,
      tariffs: 1,
    },
    '55-64': {
      healthcare: 3, social_security: 3, economy: 2, taxes: 1,
      government_reform: 2,
    },
    '65+': {
      healthcare: 3, social_security: 3, taxes: 1, housing: 1,
      government_reform: 2,
    },
  },
  disability: {
    'yes': {
      healthcare: 3, civil_rights: 3, economy: 2, housing: 2, social_security: 2, education: 2,
      government_reform: 2,
    },
    'no': {},
  },
  housingStatus: {
    'homeowner': { housing: 2, taxes: 2, economy: 1, environment: 1, energy: 1 },
    'renter': { housing: 3, economy: 2, taxes: 1, tariffs: 1 },
    'homeless': { housing: 3, healthcare: 3, economy: 3, food: 3, crime: 2, government_reform: 2 },
  },
  employment: {
    'employed-full': { economy: 2, taxes: 2, healthcare: 1, tariffs: 1, trade_war: 1 },
    'employed-part': { economy: 2, healthcare: 2, taxes: 1, tariffs: 2 },
    'self-employed': { economy: 2, taxes: 3, healthcare: 2, tariffs: 2, trade_war: 1 },
    'unemployed': { economy: 3, healthcare: 3, housing: 2, food: 2, government_reform: 2 },
    'student': { education: 3, economy: 2, technology: 1 },
    'retired': { social_security: 3, healthcare: 3, taxes: 1, government_reform: 2 },
  },
  location: {
    'urban': { housing: 3, crime: 2, economy: 2, technology: 2, environment: 1, immigration: 1 },
    'suburban': { housing: 2, economy: 2, education: 2, tariffs: 1, environment: 1 },
    'small-town': { economy: 2, agriculture: 2, tariffs: 2, energy: 1, healthcare: 1 },
    'rural': { agriculture: 3, energy: 3, tariffs: 2, healthcare: 2, trade_war: 2, environment: 2 },
  },
};

/**
 * Extract most and least affected demographics from impact breakdown
 * Used for "Who's Most/Least Affected" sections across the app
 */
export function getAffectedDemographics(impact, limit = 3) {
  if (!impact?.breakdown) {
    return { mostAffected: [], leastAffected: [] };
  }

  // Convert breakdown to array with category info
  const demographics = Object.entries(impact.breakdown).map(([category, data]) => ({
    category,
    normalized: data.normalized,
    score: data.score,
    max: data.max,
    explanation: data.explanation,
  }));

  // Sort by impact score (highest to lowest)
  const sorted = demographics.sort((a, b) => b.normalized - a.normalized);

  return {
    mostAffected: sorted.slice(0, limit),
    leastAffected: sorted.slice(-limit).reverse(),
    all: sorted,
  };
}

export function analyzeImpact(article, profile, customKeywords = []) {
  const topics = detectTopics(article, customKeywords);
  let totalScore = 0;
  let maxPossible = 0;
  const breakdown = {};

  // Count active profile categories (non-empty values)
  const activeCategories = Object.entries(profile).filter(([, value]) => value).length;

  for (const [category, value] of Object.entries(profile)) {
    if (!value || !IMPACT_MATRIX[category] || !IMPACT_MATRIX[category][value]) continue;
    const catImpacts = IMPACT_MATRIX[category][value];
    let catScore = 0;
    let catMax = 0;

    for (const topic of topics) {
      const impact = catImpacts[topic] || 0;
      catScore += impact;
      catMax += 3;
    }

    if (catMax > 0) {
      breakdown[category] = {
        score: catScore,
        max: catMax,
        normalized: catScore / catMax,
        explanation: getImpactExplanation(category, value, topics),
      };
      totalScore += catScore;
      maxPossible += catMax;
    }
  }

  // If no profile data filled in, use base scoring (general news relevance)
  // Article gets baseline score based on topic count (at least some news is always relevant)
  let overallScore = 0;
  if (maxPossible > 0) {
    overallScore = totalScore / maxPossible;
  } else if (topics.length > 0) {
    // Incomplete profile: assign base scores by topic type
    // This ensures articles show meaningful impact even with empty profiles
    overallScore = getBaseRelevanceScore(article, topics);
  }

  // Boost score when user's custom keywords match the article
  if (topics.includes('custom_match')) {
    const matchCount = article._matchedKeywords?.length || 1;
    const boost = Math.min(matchCount * 0.1, 0.3); // Up to 30% boost
    overallScore = Math.min(overallScore + boost, 1.0);

    breakdown.keywords = {
      score: matchCount,
      max: matchCount,
      normalized: 1.0,
      explanation: `Matched your keywords: ${(article._matchedKeywords || []).join(', ')}.`,
    };
  }

  return {
    topics,
    overallScore,
    totalScore,
    maxPossible,
    breakdown,
    grade: getGrade(overallScore),
    emoji: getEmoji(overallScore),
    matchedKeywords: article._matchedKeywords || [],
  };
}

/**
 * Calculate base relevance score for articles with incomplete/empty profile
 * Ensures all articles get meaningful impact percentages even without profile data
 * Scores based on topic importance and prevalence
 */
function getBaseRelevanceScore(article, topics) {
  // High-importance topics (always relevant to someone)
  const highImportance = ['economy', 'healthcare', 'education', 'taxes', 'immigration', 'civil_rights', 'tariffs', 'trade_war'];
  // Medium-importance topics
  const mediumImportance = ['military', 'technology', 'environment', 'government_reform', 'energy', 'housing', 'crime', 'food'];
  // Lower-importance topics
  const lowerImportance = ['religion', 'social_security', 'executive_order', 'sanctions', 'deportation'];

  let relevanceScore = 0;
  const topicCount = Math.max(topics.length, 1);

  for (const topic of topics) {
    if (highImportance.includes(topic)) {
      relevanceScore += 0.4;  // 40% per high-importance topic
    } else if (mediumImportance.includes(topic)) {
      relevanceScore += 0.25; // 25% per medium-importance topic
    } else {
      relevanceScore += 0.15; // 15% per lower-importance topic
    }
  }

  // Normalize: divide by topic count to get average, cap at 1.0
  const normalized = Math.min(relevanceScore / topicCount, 1.0);

  // Add baseline for any article with detected topics: minimum 20% relevance
  // (news is generally relevant even without profile data)
  const withBaseline = Math.max(normalized, 0.2);

  return withBaseline;
}

function getGrade(score) {
  // Recalibrated for realistic impact scoring
  if (score >= 0.6) return 'A';   // Strong impact on profile
  if (score >= 0.45) return 'B';  // Moderate-strong impact
  if (score >= 0.3) return 'C';   // Moderate impact
  if (score >= 0.15) return 'D';  // Light impact
  return 'F';                      // Minimal/no impact
}

function getEmoji(score) {
  // Recalibrated to match grading thresholds
  if (score >= 0.6) return '🚨🔥';   // Critical
  if (score >= 0.45) return '⚠️😰';  // High
  if (score >= 0.3) return '📢🤔';   // Moderate
  if (score >= 0.15) return '📰👀';  // Low
  return '💤😴';                      // Minimal
}

// Grading rubric - recalibrated for realistic impact distribution
export const IMPACT_RUBRIC = [
  { grade: 'A', emoji: '🚨🔥', range: '60-100%', label: 'CRITICAL IMPACT', description: 'This directly changes your daily life. Pay attention NOW.', color: '#d32f2f' },
  { grade: 'B', emoji: '⚠️😰', range: '45-59%', label: 'HIGH IMPACT', description: 'Significant effects on your situation. Worth understanding deeply.', color: '#f57c00' },
  { grade: 'C', emoji: '📢🤔', range: '30-44%', label: 'MODERATE IMPACT', description: 'Some effects on your life. Good to be aware of.', color: '#fbc02d' },
  { grade: 'D', emoji: '📰👀', range: '15-29%', label: 'LOW IMPACT', description: 'Minor effects. Interesting but not urgent for you.', color: '#388e3c' },
  { grade: 'F', emoji: '💤😴', range: '0-14%', label: 'MINIMAL IMPACT', description: 'Little to no direct effect on your circumstances.', color: '#1565c0' },
];

// Who benefits most/least analysis
export function analyzeBeneficiaries(article) {
  const topics = detectTopics(article);
  const allProfiles = {};

  for (const [category, values] of Object.entries(IMPACT_MATRIX)) {
    for (const [value, topicScores] of Object.entries(values)) {
      let score = 0;
      let count = 0;
      for (const topic of topics) {
        if (topicScores[topic]) {
          score += topicScores[topic];
          count++;
        }
      }
      const key = `${formatLabel(category)}: ${formatLabel(value)}`;
      allProfiles[key] = { score, count, category, value };
    }
  }

  const sorted = Object.entries(allProfiles)
    .filter(([, v]) => v.score > 0)
    .sort((a, b) => b[1].score - a[1].score);

  const benefitsmost = sorted.slice(0, 5).map(([k, v]) => ({
    label: k,
    score: v.score,
    emoji: v.score >= 5 ? '🏆' : v.score >= 3 ? '📈' : '👍',
    explanation: getImpactExplanation(v.category, v.value, topics),
  }));

  const benefitsLeast = sorted.slice(-5).reverse().map(([k, v]) => ({
    label: k,
    score: v.score,
    emoji: '🤷',
    explanation: getImpactExplanation(v.category, v.value, topics),
  }));

  const mostAffected = sorted.slice(0, 3).map(([k]) => k);

  return { benefitsmost, benefitsLeast, mostAffected };
}

export function analyzeClassImpact(bill, socioeconomicValue) {
  const topics = detectTopics(bill);
  const matrix = IMPACT_MATRIX.socioeconomic[socioeconomicValue] || {};
  const flags = [];
  let score = 0;
  let max = 0;

  for (const topic of topics) {
    const topicScore = matrix[topic] || 0;
    score += topicScore;
    max += 3;
    if (topicScore > 0) {
      flags.push({ topic, score: topicScore });
    }
  }

  return {
    normalized: max > 0 ? score / max : 0,
    score,
    flags,
    topics,
  };
}

const TOPIC_DESCRIPTIONS = {
  economy: 'economic policy',
  healthcare: 'healthcare policy',
  education: 'education policy',
  military: 'military & defense policy',
  immigration: 'immigration policy',
  civil_rights: 'civil rights issues',
  taxes: 'tax policy',
  environment: 'environmental policy',
  technology: 'technology & privacy policy',
  housing: 'housing policy',
  religion: 'religious freedom & policy',
  social_security: 'Social Security & retirement policy',
  crime: 'crime & public safety policy',
  food: 'food & agriculture policy',
  tariffs: 'tariff & trade policy',
  executive_order: 'executive actions',
  deportation: 'deportation & enforcement policy',
  government_reform: 'government reform & efficiency',
  trade_war: 'trade war & economic competition',
  sanctions: 'sanctions & foreign policy',
  energy: 'energy & drilling policy',
  general: 'general policy',
  custom_match: 'your tracked keywords',
};

export function getImpactExplanation(category, value, topics) {
  const label = formatLabel(value);
  const catLabel = formatLabel(category);

  const matrix = IMPACT_MATRIX[category]?.[value];
  if (!matrix) return `${catLabel}: ${label} — no specific impact data available.`;

  const relevantTopics = topics
    .filter(t => t !== 'general' && matrix[t] && matrix[t] > 0)
    .sort((a, b) => (matrix[b] || 0) - (matrix[a] || 0));

  if (relevantTopics.length === 0) {
    return `${label} individuals have minimal direct exposure to the topics in this policy.`;
  }

  const topicNames = relevantTopics.slice(0, 3).map(t => TOPIC_DESCRIPTIONS[t] || t.replace(/_/g, ' '));
  const highImpact = relevantTopics.filter(t => matrix[t] >= 3);

  let intensity = 'affected by';
  if (highImpact.length > 0) intensity = 'highly impacted by';
  else if (relevantTopics.some(t => matrix[t] >= 2)) intensity = 'significantly affected by';

  const topicStr = topicNames.length === 1
    ? topicNames[0]
    : topicNames.slice(0, -1).join(', ') + ' and ' + topicNames[topicNames.length - 1];

  return `${catLabel}: ${label} — ${intensity} ${topicStr}.`;
}

function formatLabel(str) {
  return str.replace(/-/g, ' ').replace(/_/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

// Generate dialect summary
export function generateDialectSummary(article, profile) {
  const desc = article.description || article.title || 'No details available.';
  const impact = analyzeImpact(article, profile);
  const topics = impact.topics;
  const topicStr = topics.map(t => t.replace(/_/g, ' ')).join(', ');

  const summaries = {};

  const severity = impact.overallScore >= 0.6 ? 'high' :
    impact.overallScore >= 0.3 ? 'moderate' : 'low';

  summaries.standard = `${desc} This has a ${severity} impact on your profile across ${topicStr}.`;
  summaries.southern = rewriteSouthern(desc, severity, topicStr);
  summaries.newYork = rewriteNewYork(desc, severity, topicStr);
  summaries.valleyGirl = rewriteValleyGirl(desc, severity, topicStr);
  summaries.academic = rewriteAcademic(desc, severity, topicStr);
  summaries.genZ = rewriteGenZ(desc, severity, topicStr, impact.overallScore);
  summaries.military = rewriteMilitary(desc, severity, topicStr);
  summaries.pirate = rewritePirate(desc, severity, topicStr);
  summaries.corporate = rewriteCorporate(desc, severity, topicStr);
  summaries.grandparent = rewriteGrandparent(desc, severity, topicStr);

  return summaries;
}

function rewriteSouthern(desc, severity, topics) {
  const intro = severity === 'high' ? "Well I'll be, this is a big deal —" :
    severity === 'moderate' ? "Now listen here, y'all —" : "Bless your heart, nothin' too wild —";
  const sentences = splitAndTrim(desc);
  const body = sentences.map(s => southernize(s)).join(' ');
  return `${intro} ${body} It touches on ${topics}, I tell you what.`;
}

function rewriteNewYork(desc, severity, topics) {
  const intro = severity === 'high' ? "Yo, this is huge —" :
    severity === 'moderate' ? "Alright, check it out —" : "Eh, not a big deal, but listen —";
  const sentences = splitAndTrim(desc);
  const body = sentences.map(s => newyorkize(s)).join(' ');
  return `${intro} ${body} We're talkin' ${topics} here.`;
}

function rewriteValleyGirl(desc, severity, topics) {
  const intro = severity === 'high' ? "Oh my GOD, okay so —" :
    severity === 'moderate' ? "So like, get this —" : "Okay so like, whatever, but —";
  const sentences = splitAndTrim(desc);
  const body = sentences.map(s => valleyize(s)).join(' ');
  return `${intro} ${body} It's like, all about ${topics} and stuff.`;
}

function rewriteAcademic(desc, severity, topics) {
  const intro = severity === 'high' ? "This development carries significant implications." :
    severity === 'moderate' ? "This warrants measured consideration." : "This bears peripheral relevance.";
  const sentences = splitAndTrim(desc);
  const body = sentences.map(s => academicize(s)).join(' ');
  return `${intro} ${body} The pertinent domains include ${topics}.`;
}

function rewriteGenZ(desc, severity, topics, score) {
  const intro = severity === 'high' ? "okay this is NOT a drill —" :
    severity === 'moderate' ? "lowkey important tbh —" : "not that deep but still —";
  const sentences = splitAndTrim(desc);
  const body = sentences.map(s => genzify(s)).join(' ');
  const outro = score >= 0.5 ? "this is giving main character energy fr fr" : "anyway it's giving side plot vibes";
  return `${intro} ${body} it's about ${topics}. ${outro}`;
}

function rewriteMilitary(desc, severity, topics) {
  const priority = severity === 'high' ? 'PRIORITY: HIGH.' :
    severity === 'moderate' ? 'PRIORITY: MODERATE.' : 'PRIORITY: LOW.';
  const sentences = splitAndTrim(desc);
  const body = sentences.map(s => militarize(s)).join(' ');
  return `SITREP — ${priority} ${body} Sectors affected: ${topics}. Maintain situational awareness.`;
}

function rewritePirate(desc, severity, topics) {
  const intro = severity === 'high' ? "Shiver me timbers!" :
    severity === 'moderate' ? "Ahoy, mateys!" : "Arr, not much wind in these sails, but —";
  const sentences = splitAndTrim(desc);
  const body = sentences.map(s => piratize(s)).join(' ');
  return `${intro} ${body} It be about ${topics}, savvy?`;
}

function rewriteCorporate(desc, severity, topics) {
  const intro = severity === 'high' ? "Flagging this as a critical action item." :
    severity === 'moderate' ? "Putting this on your radar." : "Low-priority FYI for your awareness.";
  const sentences = splitAndTrim(desc);
  const body = sentences.map(s => corporatize(s)).join(' ');
  return `${intro} ${body} Key verticals: ${topics}. Let's circle back on next steps.`;
}

function rewriteGrandparent(desc, severity, topics) {
  const intro = severity === 'high' ? "Oh my, sweetheart, you need to hear this —" :
    severity === 'moderate' ? "Now dear, let me tell you what I saw —" : "Oh it's nothing too serious, honey, but —";
  const sentences = splitAndTrim(desc);
  const body = sentences.map(s => grandparentize(s)).join(' ');
  return `${intro} ${body} It's about ${topics}. Now have you eaten today?`;
}

// --- Sentence-level rewriters ---

function splitAndTrim(text) {
  return text.split(/(?<=[.!?])\s+/).filter(s => s.trim().length > 0).slice(0, 3);
}

function southernize(sentence) {
  return sentence
    .replace(/\bvery\b/gi, "mighty")
    .replace(/\bpeople\b/gi, "folks")
    .replace(/\beveryone\b/gi, "everybody and their mama")
    .replace(/\bsaid\b/gi, "done said")
    .replace(/\bbig\b/gi, "big ol'")
    .replace(/\bgoing to\b/gi, "fixin' to")
    .replace(/\bisn't\b/gi, "ain't")
    .replace(/\bare not\b/gi, "ain't")
    .replace(/\bwant to\b/gi, "wanna")
    .replace(/\bmore than\b/gi, "more'n");
}

function newyorkize(sentence) {
  return sentence
    .replace(/\bvery\b/gi, "real")
    .replace(/\bpeople\b/gi, "people over here")
    .replace(/\beveryone\b/gi, "everybody and their mother")
    .replace(/\bgoing to\b/gi, "gonna")
    .replace(/\bbig\b/gi, "massive")
    .replace(/\bterrible\b/gi, "absolutely terrible")
    .replace(/\bgood\b/gi, "solid")
    .replace(/\bwant to\b/gi, "wanna")
    .replace(/\bsaid\b/gi, "was like");
}

function valleyize(sentence) {
  return sentence
    .replace(/\bvery\b/gi, "like, SO")
    .replace(/\bpeople\b/gi, "literally everyone")
    .replace(/\bimportant\b/gi, "super important")
    .replace(/\bsaid\b/gi, "was literally like")
    .replace(/\bbig\b/gi, "literally huge")
    .replace(/\bbad\b/gi, "SO bad")
    .replace(/\bgood\b/gi, "literally amazing")
    .replace(/\bgoing to\b/gi, "like, totally gonna")
    .replace(/\breally\b/gi, "like, really");
}

function academicize(sentence) {
  return sentence
    .replace(/\bbig\b/gi, "substantial")
    .replace(/\bbad\b/gi, "deleterious")
    .replace(/\bgood\b/gi, "favorable")
    .replace(/\bpeople\b/gi, "the populace")
    .replace(/\bsaid\b/gi, "indicated")
    .replace(/\bshows?\b/gi, "demonstrates")
    .replace(/\btry\b/gi, "endeavor")
    .replace(/\bget\b/gi, "obtain")
    .replace(/\bmany\b/gi, "numerous")
    .replace(/\bimportant\b/gi, "of considerable significance");
}

function genzify(sentence) {
  return sentence.toLowerCase()
    .replace(/\bvery\b/g, "deadass")
    .replace(/\bpeople\b/g, "people")
    .replace(/\bimportant\b/g, "lowkey important")
    .replace(/\bsaid\b/g, "literally said")
    .replace(/\bbad\b/g, "trash")
    .replace(/\bgood\b/g, "bussin")
    .replace(/\bsurprising\b/g, "no cap wild")
    .replace(/\breally\b/g, "fr")
    .replace(/\bserious\b/g, "dead serious");
}

function militarize(sentence) {
  return sentence
    .replace(/\bpeople\b/gi, "personnel")
    .replace(/\barea\b/gi, "AO")
    .replace(/\bsituation\b/gi, "operational environment")
    .replace(/\bproblem\b/gi, "threat")
    .replace(/\bbad\b/gi, "compromised")
    .replace(/\bgood\b/gi, "favorable")
    .replace(/\bimportant\b/gi, "mission-critical")
    .replace(/\bplan\b/gi, "operational directive")
    .replace(/\bgroup\b/gi, "unit");
}

function piratize(sentence) {
  return sentence
    .replace(/\bpeople\b/gi, "scallywags")
    .replace(/\bfriends?\b/gi, "mateys")
    .replace(/\bmoney\b/gi, "doubloons")
    .replace(/\bthe world\b/gi, "the seven seas")
    .replace(/\bcountry\b/gi, "land")
    .replace(/\bsteal\b/gi, "plunder")
    .replace(/\bfight\b/gi, "battle")
    .replace(/\bbig\b/gi, "mighty")
    .replace(/\bbad\b/gi, "cursed")
    .replace(/\bgood\b/gi, "fine as gold");
}

function corporatize(sentence) {
  return sentence
    .replace(/\bpeople\b/gi, "stakeholders")
    .replace(/\bwork\b/gi, "deliverables")
    .replace(/\bproblem\b/gi, "pain point")
    .replace(/\bplan\b/gi, "strategic roadmap")
    .replace(/\bbig\b/gi, "enterprise-scale")
    .replace(/\bimportant\b/gi, "mission-critical")
    .replace(/\bchange\b/gi, "pivot")
    .replace(/\btalk\b/gi, "sync")
    .replace(/\bhelp\b/gi, "enable")
    .replace(/\bnew\b/gi, "net-new");
}

function grandparentize(sentence) {
  return sentence
    .replace(/\bpeople\b/gi, "folks")
    .replace(/\bvery\b/gi, "oh so")
    .replace(/\bbad\b/gi, "just awful")
    .replace(/\bgood\b/gi, "wonderful")
    .replace(/\bsaid\b/gi, "mentioned")
    .replace(/\bbig\b/gi, "great big")
    .replace(/\bimportant\b/gi, "quite important")
    .replace(/\byoung people\b/gi, "the young ones")
    .replace(/\bkids\b/gi, "the little ones");
}

export { detectTopics };
