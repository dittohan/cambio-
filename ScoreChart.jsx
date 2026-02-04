import { useState, useMemo } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const DEFAULT_COLORS = ['#3B82F6', '#10B981', '#8B5CF6', '#F97316', '#EC4899', '#EF4444', '#14B8A6', '#F59E0B'];

const FILTER_OPTIONS = [
  { value: 'all', label: 'All Time' },
  { value: '5', label: 'Last 5' },
  { value: '10', label: 'Last 10' },
  { value: '20', label: 'Last 20' },
];

export default function ScoreChart({ games, players }) {
  const [hiddenPlayers, setHiddenPlayers] = useState(new Set());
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
    // Remove duplicates and sort by date descending
    const uniqueMap = new Map();
    dates.forEach(d => uniqueMap.set(d.value, d));
    return Array.from(uniqueMap.values()).sort((a, b) => b.value.localeCompare(a.value));
  }, [games]);

  // Generate colors for players
  const playerColors = useMemo(() => {
    return players.reduce((acc, player, index) => {
      acc[player] = DEFAULT_COLORS[index % DEFAULT_COLORS.length];
      return acc;
    }, {});
  }, [players]);

  // Compute visible players based on hidden set
  const visiblePlayers = useMemo(() => {
    return players.reduce((acc, p) => ({ ...acc, [p]: !hiddenPlayers.has(p) }), {});
  }, [players, hiddenPlayers]);

  // Filter and prepare chart data
  const chartData = useMemo(() => {
    // Games come in newest-first, reverse for chronological order
    let sortedGames = [...games].reverse();

    // Apply date filter first
    if (selectedDate !== 'all') {
      sortedGames = sortedGames.filter(g => {
        if (!g.date) return false;
        const gameDate = new Date(g.date).toISOString().split('T')[0];
        return gameDate === selectedDate;
      });
    }

    // Apply count filter - take last N games (from the end of chronological order)
    if (filter !== 'all' && selectedDate === 'all') {
      const limit = parseInt(filter);
      if (sortedGames.length > limit) {
        sortedGames = sortedGames.slice(-limit);
      }
    }

    return sortedGames.map((game, index) => {
      const dataPoint = {
        game: index + 1,
        date: game.date ? new Date(game.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : `Game ${index + 1}`
      };

      // Calculate cumulative score for each player within the filtered range
      players.forEach(player => {
        const cumulativeScore = sortedGames
          .slice(0, index + 1)
          .reduce((sum, g) => sum + (g.scores?.[player] || 0), 0);
        dataPoint[player] = cumulativeScore;
      });

      return dataPoint;
    });
  }, [games, players, filter, selectedDate]);

  const togglePlayer = (player) => {
    setHiddenPlayers(prev => {
      const newSet = new Set(prev);
      if (newSet.has(player)) {
        newSet.delete(player);
      } else {
        newSet.add(player);
      }
      return newSet;
    });
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
          <span className="text-3xl">📈</span> Score Trends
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

      {games.length < 2 ? (
        <p className="text-gray-500 text-center py-8">Play at least 2 games to see trends!</p>
      ) : (
        <>
          {/* Player Toggle Buttons */}
          <div className="flex flex-wrap gap-2 mb-6">
            {players.map(player => (
              <button
                key={player}
                onClick={() => togglePlayer(player)}
                className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all ${
                  visiblePlayers[player]
                    ? 'text-white shadow-md'
                    : 'bg-gray-100 text-gray-500'
                }`}
                style={{
                  backgroundColor: visiblePlayers[player] ? playerColors[player] : undefined
                }}
              >
                {player}
              </button>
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
                  tick={{ fill: '#6B7280', fontSize: 12 }}
                  tickLine={{ stroke: '#E5E7EB' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFF',
                    border: '1px solid #E5E7EB',
                    borderRadius: '8px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)'
                  }}
                  labelFormatter={(value) => `Game ${value}`}
                />
                <Legend />
                {players.map(player => (
                  visiblePlayers[player] && (
                    <Line
                      key={player}
                      type="monotone"
                      dataKey={player}
                      stroke={playerColors[player]}
                      strokeWidth={2}
                      dot={{ fill: playerColors[player], strokeWidth: 2, r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  )
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>

          <p className="text-xs text-gray-400 text-center mt-4">
            Lower cumulative score is better in Cambio
            {filter !== 'all' && selectedDate === 'all' && ` • Showing last ${filter} games`}
            {selectedDate !== 'all' && ` • Showing games from ${uniqueDates.find(d => d.value === selectedDate)?.label}`}
          </p>
        </>
      )}
    </div>
  );
}
