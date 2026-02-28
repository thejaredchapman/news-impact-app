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

export default function ProfileEditor({ profile, keywords, onSave, onCancel }) {
  const [editProfile, setEditProfile] = useState({ ...profile });
  const [editKeywords, setEditKeywords] = useState([...keywords]);
  const [keywordInput, setKeywordInput] = useState('');

  const handleSelect = (category, value) => {
    setEditProfile(prev => ({ ...prev, [category]: value }));
  };

  const handleAddKeyword = (kw) => {
    const trimmed = (kw || keywordInput).trim().toLowerCase();
    if (trimmed && !editKeywords.includes(trimmed)) {
      setEditKeywords(prev => [...prev, trimmed]);
    }
    setKeywordInput('');
  };

  const handleRemoveKeyword = (kw) => {
    setEditKeywords(prev => prev.filter(k => k !== kw));
  };

  const handleKeywordKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleAddKeyword();
    }
  };

  const handleSave = () => {
    onSave({ ...editProfile, keywords: editKeywords }, editKeywords);
  };

  return (
    <div className="profile-editor-overlay">
      <div className="profile-editor">
        <div className="profile-editor-header">
          <h2 className="profile-editor-title">Edit Your Profile</h2>
          <button className="profile-editor-close" onClick={onCancel}>&times;</button>
        </div>

        <div className="profile-editor-body">
          {/* Demographics */}
          {Object.entries(PROFILE_OPTIONS).map(([category, config]) => (
            <div key={category} className="editor-section">
              <h3 className="editor-section-label">{config.label}</h3>
              <div className="editor-options">
                {config.options.map(opt => (
                  <button
                    key={opt.value}
                    className={`editor-option-btn ${editProfile[category] === opt.value ? 'selected' : ''}`}
                    onClick={() => handleSelect(category, opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          ))}

          {/* Keywords */}
          <div className="editor-section">
            <h3 className="editor-section-label">{'\uD83C\uDFAF'} Keywords That Matter To You</h3>
            <p className="editor-section-desc">
              Articles matching your keywords get a relevance boost in impact scoring.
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

            {editKeywords.length > 0 && (
              <div className="keywords-selected">
                <span className="keywords-selected-label">Your keywords:</span>
                <div className="keywords-tags">
                  {editKeywords.map(kw => (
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
                  .filter(s => !editKeywords.includes(s))
                  .slice(0, 12)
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
        </div>

        <div className="profile-editor-footer">
          <button className="nav-btn back-btn" onClick={onCancel}>Cancel</button>
          <button className="nav-btn finish-btn" onClick={handleSave}>Save Profile</button>
        </div>
      </div>
    </div>
  );
}
