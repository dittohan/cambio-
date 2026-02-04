import { useState } from 'react';

export default function RulesTimeline({ games, players }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBy, setFilterBy] = useState('all');

  // Extract games with rules
  const gamesWithRules = games
    .filter(g => g.ruleAdded)
    .map((g, _, arr) => ({
      ...g,
      gameNumber: arr.length - arr.indexOf(g)
    }));

  // Filter rules
  const filteredRules = gamesWithRules.filter(game => {
    const matchesSearch = game.ruleAdded.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterBy === 'all' || game.ruleAddedBy === filterBy;
    return matchesSearch && matchesFilter;
  });

  // Count rules by player
  const rulesByPlayer = players.reduce((acc, player) => {
    acc[player] = gamesWithRules.filter(g => g.ruleAddedBy === player).length;
    return acc;
  }, {});

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric'
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">📖</span> House Rules
      </h2>

      {/* Stats */}
      <div className="mb-6 p-4 bg-gradient-to-r from-purple-50 to-indigo-50 rounded-xl">
        <div className="text-sm text-gray-600 mb-2">Rules by player:</div>
        <div className="flex flex-wrap gap-2">
          {players.map(player => (
            <span 
              key={player}
              className={`text-xs px-3 py-1 rounded-full ${
                rulesByPlayer[player] > 0 
                  ? 'bg-purple-200 text-purple-800' 
                  : 'bg-gray-200 text-gray-500'
              }`}
            >
              {player}: {rulesByPlayer[player]}
            </span>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-4">
        <input
          type="text"
          placeholder="Search rules..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
        />
        <select
          value={filterBy}
          onChange={(e) => setFilterBy(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
        >
          <option value="all">All players</option>
          {players.map(player => (
            <option key={player} value={player}>{player}</option>
          ))}
        </select>
      </div>

      {/* Rules List */}
      {filteredRules.length === 0 ? (
        <p className="text-gray-500 text-center py-8">
          {gamesWithRules.length === 0 
            ? 'No rules added yet. Add a rule in your next game!' 
            : 'No rules match your search.'}
        </p>
      ) : (
        <div className="space-y-3 max-h-[400px] overflow-y-auto">
          {filteredRules.map((game, index) => (
            <div 
              key={game.id}
              className="relative pl-8 pb-4"
            >
              {/* Timeline line */}
              {index < filteredRules.length - 1 && (
                <div className="absolute left-3 top-6 bottom-0 w-0.5 bg-purple-200"></div>
              )}
              
              {/* Timeline dot */}
              <div className="absolute left-0 top-1 w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                <span className="text-white text-xs font-bold">{filteredRules.length - index}</span>
              </div>

              {/* Content */}
              <div className="bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-colors">
                <p className="text-gray-800 font-medium">{game.ruleAdded}</p>
                <div className="flex items-center gap-3 mt-2 text-sm text-gray-500">
                  {game.ruleAddedBy && (
                    <span className="bg-purple-100 text-purple-700 px-2 py-0.5 rounded-full text-xs">
                      {game.ruleAddedBy}
                    </span>
                  )}
                  <span>{formatDate(game.date)}</span>
                  <span className="text-gray-400">Game #{game.gameNumber}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
