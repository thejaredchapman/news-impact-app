import { useState, useEffect, useRef } from 'react';
import ProfileSetup from './components/ProfileSetup';
import ProfileEditor from './components/ProfileEditor';
import NewsFeed from './components/NewsFeed';
import Dashboard from './components/Dashboard';
import ExecutiveActions from './components/ExecutiveActions';
import BillsTracker from './components/BillsTracker';
import ImpactRubric from './components/ImpactRubric';
import './App.css';

const DEFAULT_PROFILE = {
  gender: '',
  race: '',
  socioeconomic: '',
  education: '',
  religion: '',
  military: '',
  age: '',
  disability: '',
  housingStatus: '',
  employment: '',
  location: '',
  keywords: [],
};

const THEMES = [
  { id: 'neon', name: 'Neon Edge', emoji: '\u26A1' },
  { id: 'warm', name: 'Warm Harvest', emoji: '\uD83C\uDF42' },
  { id: 'midnight', name: 'Midnight Elegance', emoji: '\uD83C\uDF19' },
  { id: 'clarity', name: 'Clarity First', emoji: '\u2728' },
  { id: 'forest', name: 'Forest Calm', emoji: '\uD83C\uDF32' },
];

const TABS = [
  { key: 'dashboard', label: 'Dashboard' },
  { key: 'executive', label: 'Executive Actions' },
  { key: 'bills', label: 'Bills' },
  { key: 'news', label: 'Policy News' },
];

function App() {
  const [profile, setProfile] = useState(() => {
    const saved = localStorage.getItem('newsImpactProfile');
    return saved ? JSON.parse(saved) : DEFAULT_PROFILE;
  });
  const [setupComplete, setSetupComplete] = useState(() => {
    return !!localStorage.getItem('newsImpactProfile');
  });
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('newsImpactTheme') || 'midnight';
  });
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showRubric, setShowRubric] = useState(false);
  const [keywords, setKeywords] = useState(() => {
    const saved = localStorage.getItem('newsImpactKeywords');
    return saved ? JSON.parse(saved) : (profile.keywords || []);
  });
  const [showThemeDropdown, setShowThemeDropdown] = useState(false);
  const [showEditor, setShowEditor] = useState(false);
  const [headerHidden, setHeaderHidden] = useState(false);
  const [headerPinned, setHeaderPinned] = useState(false);
  const themeDropdownRef = useRef(null);
  const lastScrollY = useRef(0);
  const headerRef = useRef(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('newsImpactTheme', theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem('newsImpactKeywords', JSON.stringify(keywords));
  }, [keywords]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (themeDropdownRef.current && !themeDropdownRef.current.contains(e.target)) {
        setShowThemeDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const SCROLL_THRESHOLD = 80;
    const handleScroll = () => {
      if (headerPinned) return;
      const currentY = window.scrollY;
      if (currentY > SCROLL_THRESHOLD && currentY > lastScrollY.current) {
        setHeaderHidden(true);
      } else {
        setHeaderHidden(false);
      }
      lastScrollY.current = currentY;
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [headerPinned]);

  const toggleHeaderPin = () => {
    if (headerPinned) {
      setHeaderPinned(false);
      // Let scroll handler decide visibility
    } else {
      setHeaderPinned(true);
      setHeaderHidden(false);
    }
  };

  const handleProfileChange = (newProfile) => {
    setProfile(newProfile);
  };

  const handleComplete = () => {
    localStorage.setItem('newsImpactProfile', JSON.stringify(profile));
    // Sync keywords from profile to keywords state
    setKeywords(profile.keywords || []);
    setSetupComplete(true);
  };

  const handleEditProfile = () => {
    setShowEditor(true);
  };

  const handleEditorSave = (updatedProfile, updatedKeywords) => {
    setProfile(updatedProfile);
    setKeywords(updatedKeywords);
    localStorage.setItem('newsImpactProfile', JSON.stringify(updatedProfile));
    localStorage.setItem('newsImpactKeywords', JSON.stringify(updatedKeywords));
    setShowEditor(false);
  };

  const handleResetProfile = () => {
    localStorage.removeItem('newsImpactProfile');
    localStorage.removeItem('newsImpactKeywords');
    setProfile(DEFAULT_PROFILE);
    setKeywords([]);
    setSetupComplete(false);
  };

  if (!setupComplete) {
    return (
      <ProfileSetup
        profile={profile}
        onProfileChange={handleProfileChange}
        onComplete={handleComplete}
      />
    );
  }

  const profileSummary = Object.entries(profile)
    .filter(([k, v]) => v && k !== 'keywords' && typeof v === 'string')
    .map(([k, v]) => `${v.replace(/-/g, ' ')}`)
    .join(' \u2022 ');

  const today = new Date();
  const dateString = today.toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  return (
    <div className="news-feed">
      {/* Header */}
      <header
        ref={headerRef}
        className={`feed-header ${headerHidden ? 'header-hidden' : ''} ${headerPinned ? 'header-pinned' : ''}`}
      >
        {/* Newspaper Masthead */}
        <div className="masthead">
          <div className="masthead-top">
            <span>{dateString}</span>
            <span>Personalized Edition</span>
          </div>
          <h1 className="feed-title">The Daily Impact</h1>
          <div className="masthead-tagline">News That Matters To You</div>
        </div>

        {/* Controls */}
        <div className="header-controls">
          <div className="header-top">
            <div className="profile-summary">
              <span className="profile-label">Your Profile:</span>
              <span className="profile-tags">{profileSummary || 'No profile set'}</span>
            </div>
            <div className="header-actions">
              <div className="theme-dropdown-wrapper" ref={themeDropdownRef}>
                <button
                  className="theme-toggle"
                  onClick={() => setShowThemeDropdown(!showThemeDropdown)}
                  title="Change theme"
                >
                  {THEMES.find(t => t.id === theme)?.emoji || '\uD83C\uDFA8'} Theme
                </button>
                {showThemeDropdown && (
                  <div className="theme-dropdown">
                    {THEMES.map(t => (
                      <button
                        key={t.id}
                        className={`theme-dropdown-item ${theme === t.id ? 'active' : ''}`}
                        onClick={() => { setTheme(t.id); setShowThemeDropdown(false); }}
                      >
                        <span className="theme-dropdown-emoji">{t.emoji}</span>
                        <span className="theme-dropdown-name">{t.name}</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
              <button className="rubric-toggle" onClick={() => setShowRubric(!showRubric)}>
                {showRubric ? 'Close' : 'Grading Rubric'}
              </button>
              <button className="edit-profile-btn" onClick={handleEditProfile}>
                Edit Profile
              </button>
              <button className="edit-profile-btn" onClick={handleResetProfile}>
                Reset Profile
              </button>
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="tab-nav">
            {TABS.map(tab => (
              <button
                key={tab.key}
                className={`tab-btn ${activeTab === tab.key ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Side toggle button to show/hide header */}
      <button
        className={`header-toggle-btn ${headerHidden ? 'visible' : ''} ${headerPinned ? 'pinned' : ''}`}
        onClick={toggleHeaderPin}
        title={headerPinned ? 'Unpin header' : 'Show header'}
      >
        {headerPinned ? '\u2715' : '\u2630'}
      </button>

      {/* Rubric Modal */}
      {showRubric && <ImpactRubric onClose={() => setShowRubric(false)} />}

      {/* Profile Editor Modal */}
      {showEditor && (
        <ProfileEditor
          profile={profile}
          keywords={keywords}
          onSave={handleEditorSave}
          onCancel={() => setShowEditor(false)}
        />
      )}

      {/* Tab Content */}
      <main className="feed-content">
        {activeTab === 'dashboard' && (
          <Dashboard profile={profile} keywords={keywords} onNavigate={setActiveTab} />
        )}
        {activeTab === 'executive' && (
          <ExecutiveActions profile={profile} keywords={keywords} />
        )}
        {activeTab === 'bills' && (
          <BillsTracker profile={profile} keywords={keywords} />
        )}
        {activeTab === 'news' && (
          <NewsFeed profile={profile} keywords={keywords} />
        )}
      </main>
    </div>
  );
}

export default App;
