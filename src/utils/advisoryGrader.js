/**
 * Enhanced grading system for Bills and Executive Actions
 * Provides composite grades based on multiple factors
 */

/**
 * Grade a bill on multiple dimensions
 * Returns composite letter grade (A-F) and detailed breakdown
 */
export function gradeBill(bill, impactScore, porkAnalysis, subjects = null) {
  // Extract individual scores
  const impactGrade = getImpactGrade(impactScore);
  const porkGrade = getPorkGrade(porkAnalysis?.score);
  const complexityGrade = getComplexityGrade(bill, subjects);
  const controversyGrade = getControversyGrade(bill, porkAnalysis);

  // Calculate weighted composite score
  // Impact: 40%, Pork: 30%, Complexity: 15%, Controversy: 15%
  const weights = { impact: 0.4, pork: 0.3, complexity: 0.15, controversy: 0.15 };
  const scores = {
    impact: gradeToScore(impactGrade),
    pork: gradeToScore(porkGrade),
    complexity: gradeToScore(complexityGrade),
    controversy: gradeToScore(controversyGrade),
  };

  const compositeScore =
    (scores.impact * weights.impact) +
    (scores.pork * weights.pork) +
    (scores.complexity * weights.complexity) +
    (scores.controversy * weights.controversy);

  const compositeGrade = scoreToGrade(compositeScore);

  return {
    overall: compositeGrade,
    overallScore: compositeScore,
    breakdown: {
      impact: { grade: impactGrade, weight: weights.impact },
      pork: { grade: porkGrade, weight: weights.pork },
      complexity: { grade: complexityGrade, weight: weights.complexity },
      controversy: { grade: controversyGrade, weight: weights.controversy },
    },
    summary: generateBillGradeSummary(compositeGrade, scores),
  };
}

/**
 * Grade an executive action on multiple dimensions
 */
export function gradeExecutiveAction(action, impactScore, subjects = null) {
  const impactGrade = getImpactGrade(impactScore);
  const scopeGrade = getScopeGrade(action);
  const typeGrade = getTypeGrade(action.type);
  const urgencyGrade = getUrgencyGrade(action);

  // Calculate weighted composite score
  // Impact: 35%, Scope: 25%, Type: 20%, Urgency: 20%
  const weights = { impact: 0.35, scope: 0.25, type: 0.2, urgency: 0.2 };
  const scores = {
    impact: gradeToScore(impactGrade),
    scope: gradeToScore(scopeGrade),
    type: gradeToScore(typeGrade),
    urgency: gradeToScore(urgencyGrade),
  };

  const compositeScore =
    (scores.impact * weights.impact) +
    (scores.scope * weights.scope) +
    (scores.type * weights.type) +
    (scores.urgency * weights.urgency);

  const compositeGrade = scoreToGrade(compositeScore);

  return {
    overall: compositeGrade,
    overallScore: compositeScore,
    breakdown: {
      impact: { grade: impactGrade, weight: weights.impact },
      scope: { grade: scopeGrade, weight: weights.scope },
      type: { grade: typeGrade, weight: weights.type },
      urgency: { grade: urgencyGrade, weight: weights.urgency },
    },
    summary: generateActionGradeSummary(compositeGrade, scores, action.type),
  };
}

/**
 * Convert impact score (0-1) to letter grade
 * Recalibrated for realistic impact scoring
 */
function getImpactGrade(score) {
  // Handle null/undefined
  if (!score && score !== 0) return 'C';

  if (score >= 0.6) return 'A';  // Strong impact on profile
  if (score >= 0.45) return 'B'; // Moderate-strong impact
  if (score >= 0.3) return 'C';  // Moderate impact
  if (score >= 0.15) return 'D'; // Light impact
  return 'F';                     // Minimal/no impact
}

/**
 * Grade pork analysis result
 */
function getPorkGrade(porkScore) {
  // Clean = A, Mild = C, Heavy = F
  if (porkScore === 'clean') return 'A';
  if (porkScore === 'mild') return 'C';
  if (porkScore === 'heavy') return 'F';
  return 'C'; // unknown defaults to neutral
}

/**
 * Grade bill complexity based on scope
 * Higher subject count = less focused = lower grade
 */
function getComplexityGrade(bill, subjects) {
  if (!subjects) return 'C';

  const subjectCount = (subjects?.legislativeSubjects || []).length;
  const hasPolicyArea = !!(subjects?.policyArea?.name);

  // Simpler bills are better (more focused)
  if (subjectCount <= 1 && hasPolicyArea) return 'A'; // Focused, clear purpose
  if (subjectCount <= 3 && hasPolicyArea) return 'B'; // Moderately focused
  if (subjectCount <= 5) return 'C'; // Some scope creep
  if (subjectCount <= 8) return 'D'; // Significant scope creep
  return 'F'; // Very broad, likely has riders
}

/**
 * Grade bill controversy based on indicators
 */
function getControversyGrade(bill, porkAnalysis) {
  let score = 'C'; // neutral baseline

  // If pork is heavy, it's controversial
  if (porkAnalysis?.score === 'heavy') {
    score = 'F';
  }
  // If pork is mild, slightly controversial
  else if (porkAnalysis?.score === 'mild') {
    score = 'D';
  }
  // Check for high flag count even if not labeled "heavy"
  else if ((porkAnalysis?.flagCount || 0) > 5) {
    score = 'D';
  }
  // Check if bill has subjects with known controversy indicators
  else if (bill.title && /controversial|debate|dispute|oppose|resist/i.test(bill.title)) {
    score = 'D';
  }

  return score;
}

/**
 * Grade executive action scope
 * Broad = higher impact but also more controversial
 */
function getScopeGrade(action) {
  const title = (action.title || '').toLowerCase();
  const abstract = (action.abstract || '').toLowerCase();
  const combined = `${title} ${abstract}`;

  // Count scope indicators
  let scopeLevel = 0;

  // Narrow scope indicators
  if (/pilot|experimental|limited|specific|particular/i.test(combined)) scopeLevel -= 2;
  if (/agency|department/i.test(combined) && !/all/i.test(combined)) scopeLevel -= 1;

  // Broad scope indicators
  if (/nationwide|federal|government-wide|all agencies/i.test(combined)) scopeLevel += 2;
  if (/executive|administrative|regulatory/i.test(combined)) scopeLevel += 1;
  if (/emergency|immediate|urgent/i.test(combined)) scopeLevel += 1;

  // Convert to grade
  if (scopeLevel <= -2) return 'A'; // Narrow, focused
  if (scopeLevel <= 0) return 'B'; // Moderate
  if (scopeLevel <= 1) return 'C'; // Broad
  if (scopeLevel <= 2) return 'D'; // Very broad
  return 'F'; // Extremely broad/sweeping
}

/**
 * Grade executive action type
 * Orders < Memoranda < Proclamations
 */
function getTypeGrade(type) {
  // Executive Orders have broadest impact
  if (/executive order/i.test(type)) return 'A';
  // Memoranda are more targeted
  if (/memorandum/i.test(type)) return 'B';
  // Proclamations are often ceremonial
  if (/proclamation/i.test(type)) return 'C';
  // Other types default to neutral
  return 'C';
}

/**
 * Grade urgency/timeliness
 */
function getUrgencyGrade(action) {
  const title = (action.title || '').toLowerCase();

  // Emergency/urgent actions get higher urgency grade
  if (/emergency|urgent|immediate|expedited/i.test(title)) return 'A';
  // Normal actions are routine
  if (/routine|regular|standard/i.test(title)) return 'C';
  // Reversal/correction actions
  if (/reversal|rescind|terminate|suspend/i.test(title)) return 'B';

  return 'C'; // default
}

/**
 * Convert letter grade to numeric score (4.0 scale)
 */
function gradeToScore(grade) {
  if (grade === 'A') return 4.0;
  if (grade === 'B') return 3.0;
  if (grade === 'C') return 2.0;
  if (grade === 'D') return 1.0;
  return 0.0; // F
}

/**
 * Convert numeric score back to letter grade
 * Recalibrated for realistic composite scoring
 */
function scoreToGrade(score) {
  if (!score && score !== 0) return 'C'; // Handle null/undefined

  if (score >= 3.0) return 'A';   // Excellent overall assessment
  if (score >= 2.0) return 'B';   // Good overall assessment
  if (score >= 1.0) return 'C';   // Fair overall assessment
  if (score >= 0.5) return 'D';   // Below average assessment
  return 'F';                      // Poor assessment
}

/**
 * Generate human-readable summary for bill grade
 */
function generateBillGradeSummary(grade, scores) {
  if (grade === 'A') {
    return 'Highly focused bill with clean provisions and strong impact potential.';
  }
  if (grade === 'B') {
    return 'Well-structured bill with good impact but some scope considerations.';
  }
  if (grade === 'C') {
    return 'Mixed assessment: moderate impact but potential concerns flagged.';
  }
  if (grade === 'D') {
    return 'Bill shows significant concerns with broad scope or pork indicators.';
  }
  return 'Bill has critical issues: heavy pork, controversial provisions, or broad scope.';
}

/**
 * Generate human-readable summary for executive action grade
 */
function generateActionGradeSummary(grade, scores, type) {
  if (grade === 'A') {
    return `Strong ${type} with clear impact and focused scope.`;
  }
  if (grade === 'B') {
    return `Significant ${type} with good impact and reasonable scope.`;
  }
  if (grade === 'C') {
    return `Moderate ${type} with mixed impact assessment.`;
  }
  if (grade === 'D') {
    return `Broad ${type} with potential wide-ranging implications.`;
  }
  return `Sweeping ${type} with extensive scope and high impact.`;
}

export { gradeToScore, scoreToGrade };
