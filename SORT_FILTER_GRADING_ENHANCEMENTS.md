# Sort, Filter, and Grading Enhancements

## Overview
Implemented comprehensive sorting/filtering for the News Feed and enhanced grading systems for Bills and Executive Actions.

---

## Part 1: News Feed Enhancements

### New Sorting Options

#### 1. **Most Recent** (Default)
- Sorts articles by publication date (newest first)
- Standard reverse chronological order
- Best for staying current on breaking news

#### 2. **Trending (Hot Topics)**
- Prioritizes recent articles from mainstream sources
- Combines recency with source credibility
- Algorithm: source prominence (10 points if center-bias) + article age factor (up to 30 points for fresh content)
- Best for popular and widely-covered topics

#### 3. **Alphabetical (A-Z)**
- Sorts by article title in ascending order
- Useful for finding specific stories

#### 4. **Alphabetical (Z-A)**
- Sorts by article title in descending order
- Alternative alphabetical view

### New Date Range Filters

#### 1. **All Time**
- Shows all articles from the entire dataset

#### 2. **Today**
- Only articles published in the last 24 hours
- Articles must have `publishedAt` date of 0 days old

#### 3. **This Week**
- Only articles from the last 7 days
- Good for recent developments

#### 4. **This Month**
- Only articles from the last 30 days
- Broader recent timeframe

### Existing Filters (Maintained)

#### Political Bias
- Left-Leaning (Far-Left + Left sources)
- Center (Center-Left, Center, Center-Right)
- Right-Leaning (Right + Far-Right sources)

#### Specific Source
- Dynamic dropdown populated from current articles
- Allows filtering by individual news organizations

### How Filters Combine
All filters work together (not exclusive):
- Select bias + date range + source + sort
- System applies all filters sequentially
- Edition bar shows all active filters

### UI Changes

#### New Filter Section Layout
```
Political Bias:     [All] [Left] [Center] [Right]
Specific Source:    [Dropdown select]
Date Range:         [All Time] [Today] [Week] [Month]
Sort By:            [Dropdown select]
[Reset All] button  (appears when filters are active)
```

#### Edition Bar
Updated to display all active filters:
- Category (if selected)
- Search term (if searching)
- Bias filter (if active)
- Source (if selected)
- Date filter (if not "All Time")
- Sort method (if not "Most Recent")

---

## Part 2: Enhanced Grading Systems

### New Grading Framework
Created `src/utils/advisoryGrader.js` with composite grading functions.

### For Bills

#### Grading Dimensions

**1. Impact Score (40% weight)**
- Based on policy impact analysis
- Derived from `analyzeImpact()` function
- Scale: 0-1, converted to letter grade

**2. Pork Analysis (30% weight)**
- Clean → A
- Mild → C
- Heavy → F
- Detects earmarks, riders, unnecessary spending

**3. Complexity (15% weight)**
- A: 1 or fewer subjects (focused)
- B: 2-3 subjects (moderate)
- C: 4-5 subjects (some scope creep)
- D: 6-8 subjects (significant scope)
- F: 9+ subjects (likely has riders attached)

**4. Controversy (15% weight)**
- Assessed by:
  - Pork level (heavy = controversial)
  - Number of red flags in analysis
  - Keywords in title (controversial, debate, oppose)
  - Combination of other factors

#### Composite Grade Calculation
```
Composite Score =
  (Impact Score × 0.40) +
  (Pork Grade × 0.30) +
  (Complexity Grade × 0.15) +
  (Controversy Grade × 0.15)

Final Grade = scoreToGrade(Composite Score)
```

**Grade Mapping:**
- A: 3.5-4.0 (Highly focused, clean, strong impact)
- B: 2.5-3.5 (Well-structured, good impact, some concerns)
- C: 1.5-2.5 (Mixed assessment, moderate impact)
- D: 0.5-1.5 (Significant concerns, broad scope, pork indicators)
- F: 0.0-0.5 (Critical issues, heavy pork, controversial)

#### Summary Examples
- **A Grade:** "Highly focused bill with clean provisions and strong impact potential."
- **B Grade:** "Well-structured bill with good impact but some scope considerations."
- **C Grade:** "Mixed assessment: moderate impact but potential concerns flagged."
- **D Grade:** "Bill shows significant concerns with broad scope or pork indicators."
- **F Grade:** "Bill has critical issues: heavy pork, controversial provisions, or broad scope."

### For Executive Actions

#### Grading Dimensions

**1. Impact Score (35% weight)**
- Based on policy impact analysis
- Scale: 0-1, converted to letter grade

**2. Scope (25% weight)**
- A: Narrow, limited scope (pilot programs, specific agencies)
- B: Moderate scope (some agencies, limited reach)
- C: Broad scope (federal government-wide)
- D: Very broad scope (nationwide, multiple sectors)
- F: Extremely broad/sweeping (emergency, all-encompassing)

**3. Type (20% weight)**
- A: Executive Order (broadest authority)
- B: Presidential Memorandum (targeted)
- C: Proclamation (ceremonial, limited)

**4. Urgency (20% weight)**
- A: Emergency/urgent/immediate
- B: Reversals, suspensions, corrections
- C: Standard/routine (default)

#### Composite Grade Calculation
```
Composite Score =
  (Impact Score × 0.35) +
  (Scope Grade × 0.25) +
  (Type Grade × 0.20) +
  (Urgency Grade × 0.20)

Final Grade = scoreToGrade(Composite Score)
```

**Grade Mapping:** Same as Bills (A-F scale)

#### Summary Examples
- **A Grade:** "Strong {Type} with clear impact and focused scope."
- **B Grade:** "Significant {Type} with good impact and reasonable scope."
- **C Grade:** "Moderate {Type} with mixed impact assessment."
- **D Grade:** "Broad {Type} with potential wide-ranging implications."
- **F Grade:** "Sweeping {Type} with extensive scope and high impact."

### UI Display Changes

#### Bill Cards
- Old badge: Shows only impact grade (A-F based on impact score)
- New badge: Shows composite grade with "Composite" label
- Hover tooltip: Shows composite grade summary
- Components: emoji + letter grade + "Composite" notation

#### Executive Action Cards
- Old badge: Shows impact grade + percentage
- New badge: Shows composite grade with "Composite" label
- Hover tooltip: Shows composite grade summary
- Components: emoji + letter grade + "Composite" notation

### New Grade Note Styling
```css
.grade-note {
  font-size: 0.6rem;
  opacity: 0.8;
  display: block;
  margin-top: 2px;
  font-style: italic;
}
```

---

## Implementation Details

### Files Modified
1. **src/components/NewsFeed.jsx**
   - Added SORT_OPTIONS and DATE_FILTERS constants
   - Added state for sortBy, dateFilter
   - Implemented getDaysOld() helper
   - Updated filteredArticles() callback with sorting/filtering logic
   - Added sort and date filter UI components
   - Updated edition bar to show active filters
   - Updated resetFilters() to clear all options

2. **src/components/BillCard.jsx**
   - Imported gradeBill from advisoryGrader
   - Updated grading logic to use composite system
   - Updated badge to show composite grade
   - Added tooltip with grade summary

3. **src/components/ExecutiveActionCard.jsx**
   - Imported gradeExecutiveAction from advisoryGrader
   - Updated grading logic to use composite system
   - Updated badge to show composite grade
   - Added tooltip with grade summary

4. **src/components/BillsTracker.jsx**
   - Pass subjects prop to BillCard for complexity grading

5. **src/utils/advisoryGrader.js** (NEW FILE)
   - gradeBill() - Enhanced bill grading function
   - gradeExecutiveAction() - Enhanced action grading function
   - Helper functions for individual dimensions
   - Grade conversions (letter to score and back)
   - Summary generation functions

6. **src/App.css**
   - Updated .sort-select styling
   - Added .grade-note styling

---

## User Experience

### News Feed Workflow
1. User selects category/searches
2. User applies filters:
   - Political bias preference
   - Specific news source (optional)
   - Date range
3. User chooses sort order
4. Articles display with filters applied
5. Edition bar shows all active filters
6. Infinite scroll loads more articles
7. Reset All button clears everything

### Bills/Executive Actions Workflow
1. User views bill/action cards
2. Cards show composite grade (A-F) with "Composite" label
3. User hovers over grade to see summary explanation
4. Composite grade reflects multiple quality factors
5. Better informed decision-making on which to read

---

## Performance Considerations

### News Feed
- Filtering applied client-side (all 100 articles in memory)
- Sorting applied after filtering
- Pagination: 20 articles per page
- No additional API calls for filtering/sorting
- Date calculation uses native JavaScript Date objects

### Bills/Actions
- Grading calculations done at card render time
- No additional API calls
- Composite grade cached in component state
- Tooltip uses browser native title attribute

---

## Future Enhancements

### News Feed
- Save user's preferred sort/filter settings (localStorage)
- Advanced date range picker (custom dates)
- Search within filtered results
- More sophisticated trending algorithm
- Multi-select for multiple sources
- Topic-based filtering

### Bills/Actions
- Break down composite grade visually (show individual scores)
- Detailed grade explanation modal
- Committee progress tracking for bills
- Amendment tracking
- Co-sponsor analysis for bills
- Implementation timeline for actions

---

## Testing Checklist

### News Feed
- [ ] Sort by Most Recent shows newest first
- [ ] Sort by Trending promotes recent mainstream sources
- [ ] Alphabetical sorts work in both directions
- [ ] Today filter only shows 0-day-old articles
- [ ] Week filter shows 0-7 day old articles
- [ ] Month filter shows 0-30 day old articles
- [ ] All filters work in combination
- [ ] Edition bar shows all active filters
- [ ] Reset All clears all filters and sort
- [ ] Infinite scroll still works with filters

### Bills
- [ ] Composite grade appears with "Composite" label
- [ ] Hover tooltip shows grade summary
- [ ] Complex bills (many subjects) get lower complexity grade
- [ ] High-pork bills get affected pork grade
- [ ] Grade is reasonable based on all factors

### Executive Actions
- [ ] Composite grade appears with "Composite" label
- [ ] Hover tooltip shows grade summary
- [ ] Executive Orders get highest type grade
- [ ] Proclamations get lower type grade
- [ ] Broad scope actions get lower scope grade
