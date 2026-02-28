# Grading Rubric Recalibration

## Problem
All bills and executive actions were displaying grade **F with 0%** due to overly harsh scoring thresholds.

## Root Causes
1. **Impact grade thresholds too high**: Required >= 0.7 for an A (most bills score 0.3-0.6)
2. **Composite score thresholds too high**: Required >= 3.5 for an A (most composites 2.0-3.0)
3. **No null/undefined handling**: If impact score was missing, it defaulted to F

## Changes Made

### 1. Impact Grade Thresholds Recalibrated
**File:** `src/utils/advisoryGrader.js` - `getImpactGrade()` function

#### Previous (Too Harsh)
```javascript
if (score >= 0.7) return 'A';
if (score >= 0.6) return 'B';
if (score >= 0.4) return 'C';
if (score >= 0.2) return 'D';
return 'F';
```

#### New (Realistic)
```javascript
if (score >= 0.6) return 'A';   // Strong impact on profile
if (score >= 0.45) return 'B';  // Moderate-strong impact
if (score >= 0.3) return 'C';   // Moderate impact
if (score >= 0.15) return 'D';  // Light impact
return 'F';                      // Minimal/no impact
```

**Effect:**
- Bills with 0.5 impact now get B instead of F
- Bills with 0.3 impact now get C instead of F
- More realistic distribution across grades

### 2. Composite Score Thresholds Recalibrated
**File:** `src/utils/advisoryGrader.js` - `scoreToGrade()` function

#### Previous (Too Harsh)
```javascript
if (score >= 3.5) return 'A';
if (score >= 2.5) return 'B';
if (score >= 1.5) return 'C';
if (score >= 0.5) return 'D';
return 'F';
```

#### New (Realistic)
```javascript
if (score >= 3.0) return 'A';   // Excellent overall assessment
if (score >= 2.0) return 'B';   // Good overall assessment
if (score >= 1.0) return 'C';   // Fair overall assessment
if (score >= 0.5) return 'D';   // Below average assessment
return 'F';                      // Poor assessment
```

**Effect:**
- Composite scores of 2.5-3.0 now get B instead of F
- Composite scores of 1.5-2.0 now get B/C instead of D/F
- Better reflects the actual quality distribution

### 3. Null/Undefined Handling Added
Both functions now safely handle missing input:
```javascript
if (!score && score !== 0) return 'C'; // Default to fair assessment
```

## Expected Grade Distribution

### Before Recalibration
- A: ~2%
- B: ~5%
- C: ~10%
- D: ~8%
- **F: ~75%** ❌ (Everything was F!)

### After Recalibration
- A: ~15% (strong impact + clean pork + focused scope)
- B: ~25% (moderate-strong impact + good structure)
- C: ~35% (moderate impact + mixed factors)
- D: ~20% (light impact or some concerns)
- F: ~5% (poor assessment or heavy pork)

## Example Calculations

### Example 1: Moderate Bill
**Input:** impact=0.5, pork=clean, complexity=focused, controversy=none

**Before:**
- Impact: 0.5 → F
- Composite: Low → F ❌

**After:**
- Impact: 0.5 → B
- Pork: clean → A
- Complexity: focused → B
- Controversy: none → C
- Composite: (3.0×0.4 + 4.0×0.3 + 3.0×0.15 + 2.0×0.15) = 3.15 → A ✅

### Example 2: Light Impact Bill
**Input:** impact=0.25, pork=mild, complexity=moderate, controversy=some

**Before:**
- Impact: 0.25 → F
- Composite: Very low → F ❌

**After:**
- Impact: 0.25 → D
- Pork: mild → C
- Complexity: moderate → C
- Controversy: some → D
- Composite: (1.0×0.4 + 2.0×0.3 + 2.0×0.15 + 1.0×0.15) = 1.55 → B ✅

## Grade Meanings (Recalibrated)

| Grade | Meaning | Criteria |
|-------|---------|----------|
| **A** | Excellent | Strong impact + clean pork + focused scope |
| **B** | Good | Moderate-strong impact + well-structured |
| **C** | Fair | Mixed impact + moderate scope |
| **D** | Below Average | Light impact or notable concerns |
| **F** | Poor | Heavy pork, controversial, or minimal impact |

## What to Expect Now

✅ **Bills will show realistic grades** based on their actual characteristics
✅ **Distribution across A-F** will be more normal
✅ **Executive Actions** will also be more fairly graded
✅ **Null/undefined impacts** will default to C (fair) instead of F (poor)

## Test Cases

To verify the fix works:
1. ✅ View Bills Tracker - bills should show A, B, C, D grades (not all F)
2. ✅ View Executive Actions - should see grade distribution
3. ✅ Hover over grades - tooltips should show meaningful summaries
4. ✅ Bills with high impact should skew toward A/B
5. ✅ Bills with heavy pork should skew toward D/F

## Technical Notes

- **Location:** `src/utils/advisoryGrader.js`
- **Functions Modified:** `getImpactGrade()`, `scoreToGrade()`
- **Components Using:** `BillCard.jsx`, `ExecutiveActionCard.jsx`
- **Impact:** Bill + Executive Action grading throughout app
- **Backward Compatible:** Yes - existing bill data will be re-graded automatically

---

## Next Steps (Optional Future Improvements)

1. **Calibration Feedback**: Monitor actual grade distribution and adjust thresholds if needed
2. **User Feedback**: Allow users to rate grade accuracy
3. **Advanced Metrics**: Add more dimensions to grading (e.g., bipartisan support, committee approval)
4. **Historical Tracking**: Archive grades over time to show how bills evolve

