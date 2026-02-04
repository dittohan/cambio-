export default function PlayerStats({ games, players }) {
  // Calculate detailed stats for each player
  const playerStats = players.map(player => {
    const playerGames = games.filter(g => g.scores && g.scores[player] !== undefined);
    const scores = playerGames.map(g => g.scores[player]);
    
    const totalScore = scores.reduce((sum, s) => sum + s, 0);
    const gamesPlayed = scores.length;
    const avgScore = gamesPlayed > 0 ? (totalScore / gamesPlayed).toFixed(1) : '-';
    const bestScore = gamesPlayed > 0 ? Math.min(...scores) : '-';
    const worstScore = gamesPlayed > 0 ? Math.max(...scores) : '-';
    
    // Wins (lowest score)
    const wins = games.filter(g => {
      if (!g.scores) return false;
      const minScore = Math.min(...Object.values(g.scores));
      return g.scores[player] === minScore;
    }).length;
    const winRate = gamesPlayed > 0 ? ((wins / gamesPlayed) * 100).toFixed(0) : 0;

    // Cambio calls
    const cambioCalls = games.filter(g => g.cambioCaller === player).length;
    const cambioWins = games.filter(g => {
      if (g.cambioCaller !== player || !g.scores) return false;
      const minScore = Math.min(...Object.values(g.scores));
      return g.scores[player] === minScore;
    }).length;
    const cambioSuccessRate = cambioCalls > 0 ? ((cambioWins / cambioCalls) * 100).toFixed(0) : '-';

    // Rules contributed
    const rulesContributed = games.filter(g => g.ruleAddedBy === player).length;

    // Last 5 games trend
    const last5Scores = scores.slice(0, 5);
    const last5Avg = last5Scores.length > 0 
      ? (last5Scores.reduce((a, b) => a + b, 0) / last5Scores.length).toFixed(1) 
      : '-';

    return {
      name: player,
      totalScore,
      gamesPlayed,
      avgScore,
      bestScore,
      worstScore,
      wins,
      winRate,
      cambioCalls,
      cambioWins,
      cambioSuccessRate,
      rulesContributed,
      last5Avg
    };
  });

  const getPlayerColor = (index) => {
    const colors = [
      'from-blue-500 to-blue-600',
      'from-green-500 to-green-600',
      'from-purple-500 to-purple-600',
      'from-orange-500 to-orange-600',
      'from-pink-500 to-pink-600'
    ];
    return colors[index % colors.length];
  };

  const getPlayerEmoji = (index) => {
    const emojis = ['🐧', '🐯', '🦊', '🐻', '🦅'];
    return emojis[index % emojis.length];
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">📊</span> Player Stats
      </h2>

      {games.length === 0 ? (
        <p className="text-gray-500 text-center py-8">Play some games to see stats!</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {playerStats.map((player, index) => (
            <div 
              key={player.name}
              className="bg-gray-50 rounded-xl overflow-hidden hover:shadow-md transition-shadow"
            >
              {/* Header */}
              <div className={`bg-gradient-to-r ${getPlayerColor(index)} p-4`}>
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{getPlayerEmoji(index)}</span>
                  <div>
                    <h3 className="font-bold text-white">{player.name}</h3>
                    <p className="text-white/80 text-sm">{player.gamesPlayed} games played</p>
                  </div>
                </div>
              </div>

              {/* Stats */}
              <div className="p-4 space-y-3">
                {/* Main Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-2 bg-white rounded-lg">
                    <div className="text-2xl font-bold text-gray-800">{player.wins}</div>
                    <div className="text-xs text-gray-500">Wins</div>
                  </div>
                  <div className="text-center p-2 bg-white rounded-lg">
                    <div className="text-2xl font-bold text-gray-800">{player.winRate}%</div>
                    <div className="text-xs text-gray-500">Win Rate</div>
                  </div>
                </div>

                {/* Score Stats */}
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <div className="font-semibold text-green-600">{player.bestScore}</div>
                    <div className="text-xs text-gray-500">Best</div>
                  </div>
                  <div>
                    <div className="font-semibold text-gray-700">{player.avgScore}</div>
                    <div className="text-xs text-gray-500">Avg</div>
                  </div>
                  <div>
                    <div className="font-semibold text-red-500">{player.worstScore}</div>
                    <div className="text-xs text-gray-500">Worst</div>
                  </div>
                </div>

                {/* Cambio Stats */}
                <div className="border-t pt-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Cambio Calls</span>
                    <span className="font-medium">{player.cambioCalls}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Cambio Success</span>
                    <span className="font-medium">{player.cambioSuccessRate}%</span>
                  </div>
                </div>

                {/* Rules */}
                <div className="border-t pt-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Rules Contributed</span>
                    <span className="font-medium text-purple-600">{player.rulesContributed}</span>
                  </div>
                </div>

                {/* Recent Form */}
                <div className="border-t pt-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Last 5 Games Avg</span>
                    <span className={`font-medium ${
                      parseFloat(player.last5Avg) < parseFloat(player.avgScore) 
                        ? 'text-green-600' 
                        : 'text-red-500'
                    }`}>
                      {player.last5Avg}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
