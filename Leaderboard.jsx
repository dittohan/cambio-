export default function Leaderboard({ games, players }) {
  // Calculate stats for each player
  const playerStats = players.map(player => {
    const playerGames = games.filter(g => g.scores && g.scores[player] !== undefined);
    const totalScore = playerGames.reduce((sum, g) => sum + (g.scores[player] || 0), 0);
    const gamesPlayed = playerGames.length;
    const avgScore = gamesPlayed > 0 ? (totalScore / gamesPlayed).toFixed(1) : 0;
    const wins = games.filter(g => {
      if (!g.scores) return false;
      const minScore = Math.min(...Object.values(g.scores));
      return g.scores[player] === minScore;
    }).length;
    const winRate = gamesPlayed > 0 ? ((wins / gamesPlayed) * 100).toFixed(0) : 0;

    return {
      name: player,
      totalScore,
      gamesPlayed,
      avgScore,
      wins,
      winRate
    };
  });

  // Sort by total score (lowest is best in Cambio)
  const sortedStats = [...playerStats].sort((a, b) => a.totalScore - b.totalScore);

  const getMedalColor = (index) => {
    switch(index) {
      case 0: return 'bg-yellow-400 text-yellow-900';
      case 1: return 'bg-gray-300 text-gray-700';
      case 2: return 'bg-amber-600 text-amber-100';
      default: return 'bg-slate-600 text-slate-100';
    }
  };

  const getRankEmoji = (index) => {
    switch(index) {
      case 0: return '👑';
      case 1: return '🥈';
      case 2: return '🥉';
      default: return '';
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">🏆</span> Leaderboard
      </h2>
      
      {games.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No games yet. Add your first game!</p>
      ) : (
        <>
          {/* Total Scores Summary Card */}
          <div className="mb-6 p-4 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 rounded-xl text-white">
            <h3 className="text-sm font-medium opacity-90 mb-3">Total Scores</h3>
            <div className="flex flex-wrap gap-3">
              {sortedStats.map((player, index) => (
                <div
                  key={player.name}
                  className={`flex items-center gap-2 px-3 py-2 rounded-lg ${
                    index === 0 ? 'bg-white/30 ring-2 ring-white/50' : 'bg-white/20'
                  }`}
                >
                  {index === 0 && <span className="text-lg">👑</span>}
                  <span className="font-medium">{player.name}</span>
                  <span className={`font-bold ${index === 0 ? 'text-xl' : ''}`}>{player.totalScore}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-3">
          {sortedStats.map((player, index) => (
            <div 
              key={player.name}
              className={`flex items-center justify-between p-4 rounded-xl transition-all hover:scale-[1.02] ${
                index === 0 ? 'bg-gradient-to-r from-yellow-50 to-amber-50 border-2 border-yellow-300' : 'bg-gray-50'
              }`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-lg ${getMedalColor(index)}`}>
                  {index + 1}
                </div>
                <div>
                  <div className="font-semibold text-gray-800 flex items-center gap-2">
                    {player.name}
                    {getRankEmoji(index) && <span className="text-lg">{getRankEmoji(index)}</span>}
                  </div>
                  <div className="text-sm text-gray-500">
                    {player.gamesPlayed} games • {player.winRate}% win rate
                  </div>
                </div>
              </div>
              
              <div className="text-right">
                <div className="text-2xl font-bold text-gray-800">{player.totalScore}</div>
                <div className="text-sm text-gray-500">avg: {player.avgScore}</div>
              </div>
            </div>
          ))}
          </div>
        </>
      )}
    </div>
  );
}
