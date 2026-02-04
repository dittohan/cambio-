import { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, ReferenceLine } from 'recharts';

const DEFAULT_COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F97316', '#EC4899', '#EF4444', '#14B8A6', '#F59E0B'];
const STARTING_ELO = 1000;
const K_FACTOR = 32;

const FILTER_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: '5', label: 'Last 5' },
  { value: '10', label: 'Last 10' },
  { value: '20', label: 'Last 20' },
];

export default function EloChart({ games, players }) {
  const [filter, setFilter] = useState('all');
  const [selectedDate, setSelectedDate] = useState('all');

  // Get unique dates from games
  const uniqueDates = useMemo(() => {
    const dates = games
      .filter(g => g.date)
      .map(g => {
        const d = new Date(g.date);
        return {
          value: d.toISOString().split('T')[0],
          label: d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
        };
      });
    const uniqueMap = new Map();
    dates.forEach(d => uniqueMap.set(d.value, d));
    return Array.from(uniqueMap.values()).sort((a, b) => b.value.localeCompare(a.value));
  }, [games]);

  // Calculate full Elo history (always from all games)
  const { fullChartData, currentElos } = useMemo(() => {
    // Initialize Elo ratings
    const elos = {};
    players.forEach(p => { elos[p] = STARTING_ELO; });

    // Process games from oldest to newest
    const sortedGames = [...games].reverse();

    const data = sortedGames.map((game, gameIndex) => {
      if (!game.scores) return null;

      const gamePlayers = Object.keys(game.scores);
      const eloChanges = {};
      gamePlayers.forEach(p => { eloChanges[p] = 0; });

      // Compare each pair of players
      for (let i = 0; i < gamePlayers.length; i++) {
        for (let j = i + 1; j < gamePlayers.length; j++) {
          const playerA = gamePlayers[i];
          const playerB = gamePlayers[j];
          const scoreA = game.scores[playerA];
          const scoreB = game.scores[playerB];

          // Skip if scores are both exactly 0
          if (scoreA === 0 && scoreB === 0) continue;

          const eloA = elos[playerA] || STARTING_ELO;
          const eloB = elos[playerB] || STARTING_ELO;

          // Expected outcomes
          const expectedA = 1 / (1 + Math.pow(10, (eloB - eloA) / 400));
          const expectedB = 1 - expectedA;

          // Actual outcomes (score-relative: lower score = better)
          // Use score difference mapped to 0-1 range via sigmoid-like formula
          const diff = scoreB - scoreA; // positive = A did better (lower score)
          const actualA = 1 / (1 + Math.pow(10, -diff / 20));
          const actualB = 1 - actualA;

          // Calculate Elo changes
          eloChanges[playerA] += K_FACTOR * (actualA - expectedA);
          eloChanges[playerB] += K_FACTOR * (actualB - expectedB);
        }
      }

      // Apply Elo changes
      gamePlayers.forEach(p => {
        elos[p] = (elos[p] || STARTING_ELO) + eloChanges[p];
      });

      // Create data point
      const dataPoint = {
        game: gameIndex + 1,
        date: game.date ? new Date(game.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : `Game ${gameIndex + 1}`
      };

      players.forEach(p => {
        dataPoint[p] = Math.round(elos[p] || STARTING_ELO);
      });

      return dataPoint;
    }).filter(Boolean);

    // Add starting point
    const startPoint = { game: 0, date: 'Start' };
    players.forEach(p => { startPoint[p] = STARTING_ELO; });
    data.unshift(startPoint);

    return { fullChartData: data, currentElos: { ...elos } };
  }, [games, players]);

  // Apply filter to chart data (but rankings always show current/all-time Elo)
  const chartData = useMemo(() => {
    // If date filter is active, filter by date
    if (selectedDate !== 'all') {
      const sortedGames = [...games].reverse();
      const dateFilteredGames = sortedGames.filter(g => {
        if (!g.date) return false;
        const gameDate = new Date(g.date).toISOString().split('T')[0];
        return gameDate === selectedDate;
      });

      // Find game indices that match the date
      const matchingIndices = sortedGames.map((g, idx) => {
        if (!g.date) return null;
        const gameDate = new Date(g.date).toISOString().split('T')[0];
        return gameDate === selectedDate ? idx + 1 : null; // +1 because fullChartData has Start at 0
      }).filter(i => i !== null);

      if (matchingIndices.length === 0) return fullChartData;

      // Get the range of data points including one before for context
      const startIdx = Math.max(0, matchingIndices[0] - 1);
      const endIdx = matchingIndices[matchingIndices.length - 1];
      const filtered = fullChartData.slice(startIdx, endIdx + 1);
      return filtered.map((point, index) => ({
        ...point,
        game: index
      }));
    }

    if (filter === 'all') {
      return fullChartData;
    }

    const limit = parseInt(filter);
    // +1 because we have a "Start" point at index 0
    if (fullChartData.length <= limit + 1) {
      return fullChartData;
    }

    // Take the last N games plus re-number them for display
    const filtered = fullChartData.slice(-(limit + 1));
    return filtered.map((point, index) => ({
      ...point,
      game: index // Re-number starting from 0
    }));
  }, [fullChartData, filter, selectedDate, games]);

  // Generate colors for players
  const playerColors = useMemo(() => {
    return players.reduce((acc, player, index) => {
      acc[player] = DEFAULT_COLORS[index % DEFAULT_COLORS.length];
      return acc;
    }, {});
  }, [players]);

  // Sort players by current Elo for the legend (always all-time)
  const sortedPlayers = useMemo(() => {
    return [...players].sort((a, b) => (currentElos[b] || STARTING_ELO) - (currentElos[a] || STARTING_ELO));
  }, [players, currentElos]);

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-2">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <span className="text-3xl">&#x1F3C6;</span> Elo Ratings
        </h2>

        {/* Filter Controls */}
        <div className="flex gap-2 items-center flex-wrap">
          {/* Date Dropdown */}
          {uniqueDates.length > 1 && (
            <select
              value={selectedDate}
              onChange={(e) => {
                setSelectedDate(e.target.value);
                if (e.target.value !== 'all') setFilter('all');
              }}
              className="px-3 py-1 text-xs font-medium rounded-lg bg-gray-100 text-gray-600 border-none focus:ring-2 focus:ring-indigo-500"
            >
              <option value="all">All Dates</option>
              {uniqueDates.map(date => (
                <option key={date.value} value={date.value}>{date.label}</option>
              ))}
            </select>
          )}

          {/* Count Filter Buttons */}
          {games.length > 5 && selectedDate === 'all' && (
            <div className="flex gap-1">
              {FILTER_OPTIONS.map(option => (
                <button
                  key={option.value}
                  onClick={() => setFilter(option.value)}
                  className={`px-3 py-1 text-xs font-medium rounded-lg transition-colors ${
                    filter === option.value
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
      <p className="text-sm text-gray-500 mb-4">
        Skill rating based on head-to-head performance (score-relative)
      </p>

      {games.length < 2 ? (
        <p className="text-gray-500 text-center py-8">Play at least 2 games to see Elo ratings!</p>
      ) : (
        <>
          {/* Current Rankings (always all-time) */}
          <div className="flex flex-wrap gap-2 mb-6">
            {sortedPlayers.map((player, index) => (
              <div
                key={player}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-medium text-white"
                style={{ backgroundColor: playerColors[player] }}
              >
                <span>{index === 0 ? '👑' : `#${index + 1}`}</span>
                <span>{player}</span>
                <span className="bg-white/20 px-2 py-0.5 rounded-full">
                  {Math.round(currentElos[player] || STARTING_ELO)}
                </span>
              </div>
            ))}
          </div>

          {/* Chart */}
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                <XAxis
                  dataKey="game"
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  tickLine={{ stroke: '#E5E7EB' }}
                />
                <YAxis
                  domain={['dataMin - 50', 'dataMax + 50']}
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  tickLine={{ stroke: '#E5E7EB' }}
                />
                <ReferenceLine y={STARTING_ELO} stroke="#9CA3AF" strokeDasharray="5 5" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFF',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                  labelFormatter={(value) => value === 0 ? 'Starting' : `Game ${value}`}
                  formatter={(value, name) => [`${value} Elo`, name]}
                />
                <Legend />
                {players.map(player => (
                  <Line
                    key={player}
                    type="monotone"
                    dataKey={player}
                    stroke={playerColors[player]}
                    strokeWidth={2}
                    dot={{ fill: playerColors[player], strokeWidth: 2, r: 3 }}
                    activeDot={{ r: 5 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p className="text-xs text-gray-400 text-center mt-4">
            Starting Elo: {STARTING_ELO} | K-factor: {K_FACTOR} | Dashed line = average
            {filter !== 'all' && selectedDate === 'all' && ` • Chart showing last ${filter} games`}
            {selectedDate !== 'all' && ` • Showing games from ${uniqueDates.find(d => d.value === selectedDate)?.label}`}
          </p>
        </>
      )}
    </div>
  );
}
