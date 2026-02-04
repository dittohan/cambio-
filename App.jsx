import { useState, useEffect } from 'react';
import { subscribeToGames, subscribeToPlayers, initializePlayers, DEFAULT_PLAYERS } from './firebase';
import Leaderboard from './components/Leaderboard';
import GameEntryForm from './components/GameEntryForm';
import GameHistory from './components/GameHistory';
import RulesTimeline from './components/RulesTimeline';
import PlayerStats from './components/PlayerStats';
import ScoreChart from './components/ScoreChart';
import HeadToHead from './components/HeadToHead';
import PlayerManager from './components/PlayerManager';
import EloChart from './components/EloChart';

const TABS = [
  { id: 'dashboard', label: 'Dashboard', icon: '🏠' },
  { id: 'new-game', label: 'New Game', icon: '🎴' },
  { id: 'history', label: 'History', icon: '📜' },
  { id: 'rules', label: 'Rules', icon: '📖' },
  { id: 'stats', label: 'Stats', icon: '📊' }
];

const TRUST_KEY = 'cambio_trusted';
const TRUST_SECRET = 'muffin';

export default function App() {
  const [games, setGames] = useState([]);
  const [players, setPlayers] = useState(DEFAULT_PLAYERS);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showPlayerManager, setShowPlayerManager] = useState(false);
  const [isTrusted, setIsTrusted] = useState(false);

  // Check for trust parameter and localStorage on mount
  useEffect(() => {
    // Check URL for trust parameter
    const params = new URLSearchParams(window.location.search);
    const trustParam = params.get('trust');

    if (trustParam === TRUST_SECRET) {
      // Set trusted in localStorage and state
      localStorage.setItem(TRUST_KEY, 'true');
      setIsTrusted(true);
      // Clean up URL (remove the trust parameter)
      window.history.replaceState({}, '', window.location.pathname);
    } else {
      // Check if already trusted from localStorage
      const trusted = localStorage.getItem(TRUST_KEY) === 'true';
      setIsTrusted(trusted);
    }
  }, []);

  useEffect(() => {
    let unsubscribeGames;
    let unsubscribePlayers;

    try {
      // Subscribe to games (this is the critical one)
      unsubscribeGames = subscribeToGames((gamesData) => {
        setGames(gamesData);
        setLoading(false);
      });

      // Try to initialize and subscribe to players (non-critical)
      initializePlayers().catch(err => {
        console.warn('Could not initialize players collection:', err);
      });

      unsubscribePlayers = subscribeToPlayers((playersData) => {
        if (playersData.length > 0) {
          setPlayers(playersData);
        }
      });
    } catch (err) {
      console.error('Firebase connection error:', err);
      setError('Failed to connect to Firebase. Please check your configuration.');
      setLoading(false);
    }

    return () => {
      if (unsubscribeGames) unsubscribeGames();
      if (unsubscribePlayers) unsubscribePlayers();
    };
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Leaderboard games={games} players={players} />
              <EloChart games={games} players={players} />
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <ScoreChart games={games} players={players} />
              <GameHistory games={games} players={players} canEdit={isTrusted} />
            </div>
            <RulesTimeline games={games} players={players} />
          </div>
        );
      case 'new-game':
        return (
          <div className="max-w-xl mx-auto">
            <GameEntryForm onGameAdded={() => setActiveTab('dashboard')} players={players} />
          </div>
        );
      case 'history':
        return <GameHistory games={games} players={players} canEdit={isTrusted} />;
      case 'rules':
        return <RulesTimeline games={games} players={players} />;
      case 'stats':
        return (
          <div className="space-y-6">
            <PlayerStats games={games} players={players} />
            <HeadToHead games={games} players={players} />
          </div>
        );
      default:
        return null;
    }
  };

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-xl p-8 max-w-md text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Configuration Required</h1>
          <p className="text-gray-600 mb-6">{error}</p>
          <div className="bg-gray-50 rounded-lg p-4 text-left text-sm">
            <p className="font-medium text-gray-700 mb-2">To set up Firebase:</p>
            <ol className="list-decimal list-inside space-y-1 text-gray-600">
              <li>Go to <a href="https://console.firebase.google.com" className="text-indigo-600 underline" target="_blank" rel="noopener noreferrer">Firebase Console</a></li>
              <li>Create a new project</li>
              <li>Add a web app</li>
              <li>Copy the config to <code className="bg-gray-200 px-1 rounded">src/firebase.js</code></li>
              <li>Enable Firestore in Build → Firestore Database</li>
            </ol>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-50 to-pink-100">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-4xl">🃏</span>
              <div>
                <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Cambio
                </h1>
                <p className="text-xs text-gray-500">Score Tracker</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {isTrusted && (
                <button
                  onClick={() => setShowPlayerManager(true)}
                  className="p-2 text-gray-600 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-colors"
                  title="Manage Players"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
                  </svg>
                </button>
              )}
              <div className="text-right">
                <div className="text-sm font-medium text-gray-700">{games.length} games</div>
                <div className="text-xs text-gray-500">played</div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="bg-white/50 backdrop-blur-sm border-b border-white/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex overflow-x-auto scrollbar-hide">
            {TABS.filter(tab => isTrusted || tab.id !== 'new-game').map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 font-medium text-sm whitespace-nowrap border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-indigo-600 text-indigo-600'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-6">
        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="text-6xl mb-4 animate-bounce">🃏</div>
              <p className="text-gray-600">Loading games...</p>
            </div>
          </div>
        ) : (
          renderContent()
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white/30 backdrop-blur-sm mt-auto py-4">
        <div className="max-w-7xl mx-auto px-4 text-center text-sm text-gray-500">
          Made with ❤️ for the Cambio crew
        </div>
      </footer>

      {/* Floating Add Button (mobile) - only for trusted users */}
      {isTrusted && activeTab !== 'new-game' && (
        <button
          onClick={() => setActiveTab('new-game')}
          className="fixed bottom-6 right-6 lg:hidden w-14 h-14 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full shadow-lg flex items-center justify-center text-2xl hover:scale-110 transition-transform"
        >
          +
        </button>
      )}

      {/* Player Manager Modal */}
      {showPlayerManager && (
        <PlayerManager
          players={players}
          onClose={() => setShowPlayerManager(false)}
        />
      )}
    </div>
  );
}
