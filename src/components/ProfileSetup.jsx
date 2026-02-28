import { useState } from 'react';

const PROFILE_OPTIONS = {
  gender: {
    label: '\uD83D\uDC64 Gender',
    options: [
      { value: 'male', label: 'Male' },
      { value: 'female', label: 'Female' },
      { value: 'non-binary', label: 'Non-Binary' },
    ],
  },
  race: {
    label: '\uD83C\uDF0D Race/Ethnicity',
    options: [
      { value: 'white', label: 'White' },
      { value: 'black', label: 'Black/African American' },
      { value: 'hispanic', label: 'Hispanic/Latino' },
      { value: 'asian', label: 'Asian' },
      { value: 'native-american', label: 'Native American' },
      { value: 'pacific-islander', label: 'Pacific Islander' },
      { value: 'middle-eastern', label: 'Middle Eastern' },
      { value: 'multiracial', label: 'Multiracial' },
    ],
  },
  socioeconomic: {
    label: '\uD83D\uDCB0 Socioeconomic Status',
    options: [
      { value: 'poverty', label: 'Below Poverty Line' },
      { value: 'working-class', label: 'Working Class' },
      { value: 'middle-class', label: 'Middle Class' },
      { value: 'upper-middle', label: 'Upper Middle Class' },
      { value: 'wealthy', label: 'Wealthy' },
    ],
  },
  education: {
    label: '\uD83C\uDF93 Education',
    options: [
      { value: 'no-diploma', label: 'No High School Diploma' },
      { value: 'high-school', label: 'High School Diploma/GED' },
      { value: 'trade-school', label: 'Trade School' },
      { value: 'some-college', label: 'Some College' },
      { value: 'bachelors', label: "Bachelor's Degree" },
      { value: 'masters', label: "Master's Degree" },
      { value: 'doctorate', label: 'Doctorate/Professional' },
    ],
  },
  religion: {
    label: '\uD83D\uDE4F Religion',
    options: [
      { value: 'christian', label: 'Protestant Christian' },
      { value: 'catholic', label: 'Catholic' },
      { value: 'jewish', label: 'Jewish' },
      { value: 'muslim', label: 'Muslim' },
      { value: 'hindu', label: 'Hindu' },
      { value: 'buddhist', label: 'Buddhist' },
      { value: 'atheist', label: 'Atheist' },
      { value: 'agnostic', label: 'Agnostic' },
      { value: 'other', label: 'Other' },
    ],
  },
  military: {
    label: '\uD83C\uDF96\uFE0F Military Status',
    options: [
      { value: 'active-duty', label: 'Active Duty' },
      { value: 'veteran', label: 'Veteran' },
      { value: 'reserve', label: 'Reserve/National Guard' },
      { value: 'military-family', label: 'Military Family' },
      { value: 'none', label: 'No Military Affiliation' },
    ],
  },
  age: {
    label: '\uD83C\uDF82 Age Group',
    options: [
      { value: '18-24', label: '18-24' },
      { value: '25-34', label: '25-34' },
      { value: '35-44', label: '35-44' },
      { value: '45-54', label: '45-54' },
      { value: '55-64', label: '55-64' },
      { value: '65+', label: '65+' },
    ],
  },
  disability: {
    label: '\u267F Disability Status',
    options: [
      { value: 'yes', label: 'Has Disability' },
      { value: 'no', label: 'No Disability' },
    ],
  },
  housingStatus: {
    label: '\uD83C\uDFE0 Housing Status',
    options: [
      { value: 'homeowner', label: 'Homeowner' },
      { value: 'renter', label: 'Renter' },
      { value: 'homeless', label: 'Experiencing Homelessness' },
    ],
  },
  employment: {
    label: '\uD83D\uDCBC Employment',
    options: [
      { value: 'employed-full', label: 'Full-Time Employed' },
      { value: 'employed-part', label: 'Part-Time Employed' },
      { value: 'self-employed', label: 'Self-Employed' },
      { value: 'unemployed', label: 'Unemployed' },
      { value: 'student', label: 'Student' },
      { value: 'retired', label: 'Retired' },
    ],
  },
  location: {
    label: '\uD83D\uDCCD Location Type',
    options: [
      { value: 'urban', label: 'Urban (City)' },
      { value: 'suburban', label: 'Suburban' },
      { value: 'small-town', label: 'Small Town' },
      { value: 'rural', label: 'Rural' },
    ],
  },
};

const KEYWORD_SUGGESTIONS = [
  'student loans', 'small business', 'social security', 'medicare',
  'childcare', 'climate change', 'gun control', 'abortion',
  'minimum wage', 'rent prices', 'gas prices', 'grocery prices',
  'immigration reform', 'police reform', 'tech layoffs', 'ai regulation',
  'tariffs', 'trade war', 'federal jobs', 'veterans benefits',
];

export default function ProfileSetup({ profile, onProfileChange, onComplete, theme, onToggleTheme }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [keywordInput, setKeywordInput] = useState('');
  const categories = Object.keys(PROFILE_OPTIONS);
  const totalSteps = categories.length + 1; // +1 for keywords step
  const isKeywordsStep = currentStep === categories.length;

  const handleSelect = (category, value) => {
    onProfileChange({ ...profile, [category]: value });
  };

  const handleAddKeyword = (kw) => {
    const trimmed = (kw || keywordInput).trim().toLowerCase();
    const current = profile.keywords || [];
    if (trimmed && !current.includes(trimmed)) {
      onProfileChange({ ...profile, keywords: [...current, trimmed] });
    }
    setKeywordInput('');
  };

  const handleRemoveKeyword = (kw) => {
    onProfileChange({ ...profile, keywords: (profile.keywords || []).filter(k => k !== kw) });
  };

  const handleKeywordKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddKeyword();
    }
  };

  const currentCategory = !isKeywordsStep ? categories[currentStep] : null;
  const currentOptions = currentCategory ? PROFILE_OPTIONS[currentCategory] : null;
  const progress = ((currentStep + 1) / totalSteps) * 100;
  const profileKeywords = profile.keywords || [];

  return (
    <div className="profile-setup">
      <div className="profile-setup-inner">
        <button className="theme-toggle setup-theme-toggle" onClick={onToggleTheme} title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}>
          {theme === 'light' ? '\u263E' : '\u2600'}
        </button>
        <h1 className="setup-title">The Daily Impact</h1>
        <p className="setup-subtitle">Tell us about yourself so we can show how news affects you</p>

        <div className="progress-bar-container">
          <div className="progress-bar" style={{ width: `${progress}%` }} />
          <span className="progress-text">{currentStep + 1} of {totalSteps}</span>
        </div>

        {isKeywordsStep ? (
          <div className="step-card">
            <h2 className="step-label">{'\uD83C\uDFAF'} Keywords That Matter To You</h2>
            <p className="keywords-step-desc">
              Add topics or phrases you care about. Articles matching your keywords get a relevance boost.
            </p>

            <div className="keyword-input-row">
              <input
                className="keyword-input setup-keyword-input"
                type="text"
                value={keywordInput}
                onChange={(e) => setKeywordInput(e.target.value)}
                onKeyDown={handleKeywordKeyDown}
                placeholder="Type a keyword and press Enter..."
              />
              <button className="keyword-add-btn" onClick={() => handleAddKeyword()}>Add</button>
            </div>

            {profileKeywords.length > 0 && (
              <div className="keywords-selected">
                <span className="keywords-selected-label">Your keywords:</span>
                <div className="keywords-tags">
                  {profileKeywords.map(kw => (
                    <span key={kw} className="keyword-tag">
                      {kw}
                      <button className="keyword-remove" onClick={() => handleRemoveKeyword(kw)}>&times;</button>
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="keyword-suggestions">
              <span className="keyword-suggestions-label">Suggestions:</span>
              <div className="keyword-suggestions-grid">
                {KEYWORD_SUGGESTIONS
                  .filter(s => !profileKeywords.includes(s))
                  .map(suggestion => (
                    <button
                      key={suggestion}
                      className="keyword-suggestion-btn"
                      onClick={() => handleAddKeyword(suggestion)}
                    >
                      + {suggestion}
                    </button>
                  ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="step-card">
            <h2 className="step-label">{currentOptions.label}</h2>
            <div className="options-grid">
              {currentOptions.options.map((opt) => (
                <button
                  key={opt.value}
                  className={`option-btn ${profile[currentCategory] === opt.value ? 'selected' : ''}`}
                  onClick={() => handleSelect(currentCategory, opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="nav-buttons">
          {currentStep > 0 && (
            <button className="nav-btn back-btn" onClick={() => setCurrentStep(currentStep - 1)}>
              {'\u2190'} Back
            </button>
          )}
          {currentStep < totalSteps - 1 ? (
            <button
              className="nav-btn next-btn"
              onClick={() => setCurrentStep(currentStep + 1)}
              disabled={!isKeywordsStep && currentCategory && !profile[currentCategory]}
            >
              Next {'\u2192'}
            </button>
          ) : (
            <button
              className="nav-btn finish-btn"
              onClick={onComplete}
            >
              {'\uD83D\uDE80'} See My News Impact
            </button>
          )}
        </div>

        <div className="skip-link">
          <button className="skip-btn" onClick={onComplete}>
            Skip and use defaults {'\u2192'}
          </button>
        </div>
      </div>
    </div>
  );
}
