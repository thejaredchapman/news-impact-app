// Bill pork/earmark analysis engine
import {
  EARMARK_PHRASES,
  RIDER_INDICATORS,
  SPENDING_PATTERNS,
  PORK_INDICATOR_PHRASES,
  LOCALITY_INDICATORS,
  BILL_TOPIC_KEYWORDS,
  CORPORATE_BENEFIT_PHRASES,
  EMERGENCY_PROVISION_PHRASES,
} from '../data/porkKeywords';

function extractTopics(text) {
  const lower = text.toLowerCase();
  const found = [];
  for (const [topic, keywords] of Object.entries(BILL_TOPIC_KEYWORDS)) {
    for (const keyword of keywords) {
      if (lower.includes(keyword)) {
        found.push(topic);
        break;
      }
    }
  }
  return found;
}

function extractTopicsFromSubjectNames(subjectNames) {
  const found = [];
  for (const name of subjectNames) {
    if (!name) continue;
    const lower = name.toLowerCase();
    for (const [topic, keywords] of Object.entries(BILL_TOPIC_KEYWORDS)) {
      if (keywords.some(kw => lower.includes(kw))) {
        if (!found.includes(topic)) found.push(topic);
      }
    }
  }
  return found;
}

function checkTitleContentMatch(title, summaryText) {
  const titleTopics = extractTopics(title);
  const contentTopics = extractTopics(summaryText);
  const flags = [];

  if (titleTopics.length > 0 && contentTopics.length > 0) {
    const unrelatedTopics = contentTopics.filter(t => !titleTopics.includes(t));
    const matchRatio = 1 - (unrelatedTopics.length / contentTopics.length);

    if (matchRatio < 0.5 && unrelatedTopics.length >= 2) {
      flags.push({
        type: 'topic_drift',
        severity: 'high',
        message: `Bill title suggests ${titleTopics.join(', ')} but content also covers ${unrelatedTopics.join(', ')} — possible riders attached`,
      });
    } else if (matchRatio < 0.75 && unrelatedTopics.length >= 1) {
      flags.push({
        type: 'topic_drift',
        severity: 'medium',
        message: `Content includes topics beyond the bill's stated focus: ${unrelatedTopics.join(', ')}`,
      });
    }
  }

  return flags;
}

function checkEarmarkLanguage(text) {
  const lower = text.toLowerCase();
  const flags = [];

  for (const phrase of EARMARK_PHRASES) {
    if (lower.includes(phrase)) {
      flags.push({
        type: 'earmark',
        severity: 'medium',
        message: `Contains earmark language: "${phrase}"`,
      });
    }
  }

  return flags;
}

function checkRiderIndicators(text) {
  const lower = text.toLowerCase();
  const flags = [];

  for (const indicator of RIDER_INDICATORS) {
    if (lower.includes(indicator)) {
      flags.push({
        type: 'rider',
        severity: 'medium',
        message: `Contains rider indicator: "${indicator}"`,
      });
    }
  }

  return flags;
}

function checkSpendingPatterns(text) {
  const flags = [];

  for (const pattern of SPENDING_PATTERNS) {
    const matches = text.match(pattern);
    if (matches) {
      for (const match of matches) {
        flags.push({
          type: 'spending',
          severity: 'low',
          message: `Specific spending amount: ${match.trim()}`,
        });
      }
    }
  }

  return flags;
}

function checkPorkPhrases(text) {
  const lower = text.toLowerCase();
  const flags = [];

  for (const phrase of PORK_INDICATOR_PHRASES) {
    if (lower.includes(phrase)) {
      flags.push({
        type: 'pork_phrase',
        severity: 'high',
        message: `Contains known pork indicator: "${phrase}"`,
      });
    }
  }

  return flags;
}

function checkLocalityIndicators(text) {
  const lower = text.toLowerCase();
  const flags = [];

  for (const indicator of LOCALITY_INDICATORS) {
    if (lower.includes(indicator)) {
      flags.push({
        type: 'locality',
        severity: 'low',
        message: `References specific locality/institution: "${indicator}..."`,
      });
    }
  }

  return flags;
}

function checkCorporateBenefitPhrases(text) {
  const lower = text.toLowerCase();
  const flags = [];

  for (const phrase of CORPORATE_BENEFIT_PHRASES) {
    if (lower.includes(phrase)) {
      flags.push({
        type: 'corporate_benefit',
        severity: 'high',
        message: `Contains corporate benefit indicator: "${phrase}"`,
      });
    }
  }

  return flags;
}

function checkEmergencyProvisions(text) {
  const lower = text.toLowerCase();
  const flags = [];

  for (const phrase of EMERGENCY_PROVISION_PHRASES) {
    if (lower.includes(phrase)) {
      flags.push({
        type: 'emergency_provision',
        severity: 'medium',
        message: `Contains emergency provision language: "${phrase}"`,
      });
    }
  }

  return flags;
}

function checkSubjectDrift(title, subjects) {
  const flags = [];

  if (!subjects) return flags;

  const policyArea = subjects?.policyArea?.name || '';
  const legislativeSubjects = (subjects?.legislativeSubjects || []).map(s => s.name);

  if (!policyArea && legislativeSubjects.length === 0) return flags;

  const titleTopics = extractTopics(title);
  const subjectTopics = extractTopicsFromSubjectNames([policyArea, ...legislativeSubjects]);

  if (titleTopics.length > 0 && subjectTopics.length > 0) {
    const unrelated = subjectTopics.filter(t => !titleTopics.includes(t));
    const matchRatio = 1 - (unrelated.length / subjectTopics.length);

    if (matchRatio < 0.5 && unrelated.length >= 2) {
      flags.push({
        type: 'subject_drift',
        severity: 'high',
        message: `Official subjects (${subjectTopics.slice(0, 3).join(', ')}) diverge significantly from title topics — possible rider attached`,
      });
    } else if (matchRatio < 0.75 && unrelated.length >= 1) {
      flags.push({
        type: 'subject_drift',
        severity: 'medium',
        message: `Bill covers official subjects beyond its stated focus: ${unrelated.join(', ')}`,
      });
    }
  }

  // High subject count is itself suspicious (riders broaden subject lists)
  if (legislativeSubjects.length > 8) {
    flags.push({
      type: 'subject_sprawl',
      severity: 'medium',
      message: `Bill has ${legislativeSubjects.length} official legislative subjects — broad scope may indicate attached riders`,
    });
  }

  return flags;
}

export function analyzePork(bill, summaryText = '', subjects = null) {
  const combinedText = `${bill.title || ''} ${summaryText}`;

  if (!combinedText.trim()) {
    return {
      score: 'unknown',
      label: 'No Data',
      color: '#9e9e9e',
      flags: [],
      flagCount: 0,
      summary: 'Insufficient text data to analyze for pork.',
      weightedScore: 0,
    };
  }

  const flags = [
    ...checkTitleContentMatch(bill.title || '', summaryText),
    ...(subjects ? checkSubjectDrift(bill.title || '', subjects) : []),
    ...checkEarmarkLanguage(combinedText),
    ...checkRiderIndicators(combinedText),
    ...checkSpendingPatterns(combinedText),
    ...checkPorkPhrases(combinedText),
    ...checkLocalityIndicators(combinedText),
    ...checkCorporateBenefitPhrases(combinedText),
    ...checkEmergencyProvisions(combinedText),
  ];

  // Deduplicate by message
  const seen = new Set();
  const uniqueFlags = flags.filter(f => {
    if (seen.has(f.message)) return false;
    seen.add(f.message);
    return true;
  });

  const flagCount = uniqueFlags.length;
  const highCount = uniqueFlags.filter(f => f.severity === 'high').length;
  const mediumCount = uniqueFlags.filter(f => f.severity === 'medium').length;
  const lowCount = uniqueFlags.filter(f => f.severity === 'low').length;

  // Weighted scoring with recalibrated weights
  const weightedScore = (highCount * 4) + (mediumCount * 2) + (lowCount * 1);

  let score, label, color;
  if (weightedScore >= 6) {
    score = 'heavy';
    label = 'Heavy Pork';
    color = '#d32f2f';
  } else if (weightedScore >= 2) {
    score = 'mild';
    label = 'Mild Pork';
    color = '#f9a825';
  } else {
    score = 'clean';
    label = 'Clean';
    color = '#2e7d32';
  }

  let summary;
  if (score === 'heavy') {
    summary = `This bill shows ${flagCount} indicators of pork/earmarks including potentially unrelated provisions and targeted spending (weighted score: ${weightedScore}).`;
  } else if (score === 'mild') {
    summary = `This bill has ${flagCount} indicators that may include targeted provisions or earmark-like language (weighted score: ${weightedScore}).`;
  } else {
    summary = `This bill appears clean with no significant indicators of pork or earmarks (weighted score: ${weightedScore}).`;
  }

  return {
    score,
    label,
    color,
    flags: uniqueFlags,
    flagCount,
    summary,
    weightedScore,
  };
}
