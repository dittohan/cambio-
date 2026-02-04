import { useState, useMemo, useEffect } from 'react';

export default function HeadToHead({ games, players }) {
  const [player1, setPlayer1] = useState(players[0] || '');
  const [player2, setPlayer2] = useState(players[1] || '');

  // Update selected players when players list changes
  useEffect(() => {
    if (players.length >= 2) {
      if (!players.includes(player1)) setPlayer1(players[0]);
      if (!players.includes(player2)) setPlayer2(players[1]);
    }
  }, [players, player1, player2]);

  const stats = useMemo(() => {
    // Find games where both players participated
    const sharedGames = games.filter(g =>
      g.scores &&
      g.scores[player1] !== undefined &&
      g.scores[player2] !== undefined
    );

    let player1Wins = 0;
    let player2Wins = 0;
    let ties = 0;
    let player1TotalScore = 0;
    let player2TotalScore = 0;

    sharedGames.forEach(game => {
      const score1 = game.scores[player1];
      const score2 = game.scores[player2];
      player1TotalScore += score1;
      player2TotalScore += score2;

      if (score1 < score2) {
        player1Wins++;
      } else if (score2 < score1) {
        player2Wins++;
      } else {
        ties++;
      }
    });

    const player1Avg = sharedGames.length > 0 ? (player1TotalScore / sharedGames.length).toFixed(1) : '-';
    const player2Avg = sharedGames.length > 0 ? (player2TotalScore / sharedGames.length).toFixed(1) : '-';

    // Get last 5 matchups
    const recentMatchups = sharedGames.slice(0, 5).map(game => ({
      date: game.date,
      player1Score: game.scores[player1],
      player2Score: game.scores[player2],
      winner: game.scores[player1] < game.scores[player2] ? player1 :
              game.scores[player2] < game.scores[player1] ? player2 : 'tie'
    }));

    return {
      sharedGames: sharedGames.length,
      player1Wins,
      player2Wins,
      ties,
      player1Avg,
      player2Avg,
      player1TotalScore,
      player2TotalScore,
      recentMatchups
    };
  }, [games, player1, player2]);

  const formatDate = (dateStr) => {
    if (!dateStr) return '';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">&#x2694;&#xFE0F;</span> Head-to-Head
      </h2>

      {/* Player Selectors */}
      <div className="flex items-center gap-4 mb-6">
        <select
          value={player1}
          onChange={(e) => setPlayer1(e.target.value)}
          className="flex-1 px-4 py-3 border border-gray-300 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        >
          {players.filter(p => p !== player2).map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>

        <span className="text-2xl font-bold text-gray-400">vs</span>

        <select
          value={player2}
          onChange={(e) => setPlayer2(e.target.value)}
          className="flex-1 px-4 py-3 border border-gray-300 rounded-xl font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
        >
          {players.filter(p => p !== player1).map(p => (
            <option key={p} value={p}>{p}</option>
          ))}
        </select>
      </div>

      {stats.sharedGames === 0 ? (
        <p className="text-gray-500 text-center py-8">No games played between these players yet.</p>
      ) : (
        <>
          {/* Main Stats */}
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className={`p-4 rounded-xl text-center ${stats.player1Wins > stats.player2Wins ? 'bg-green-100 ring-2 ring-green-400' : 'bg-gray-100'}`}>
              <div className="text-3xl font-bold text-gray-800">{stats.player1Wins}</div>
              <div className="text-sm text-gray-600 font-medium truncate">{player1}</div>
            </div>
            <div className="p-4 rounded-xl text-center bg-gray-50">
              <div className="text-3xl font-bold text-gray-400">{stats.ties}</div>
              <div className="text-sm text-gray-500">Ties</div>
            </div>
            <div className={`p-4 rounded-xl text-center ${stats.player2Wins > stats.player1Wins ? 'bg-green-100 ring-2 ring-green-400' : 'bg-gray-100'}`}>
              <div className="text-3xl font-bold text-gray-800">{stats.player2Wins}</div>
              <div className="text-sm text-gray-600 font-medium truncate">{player2}</div>
            </div>
          </div>

          {/* Average Scores */}
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-xl p-4 mb-6">
            <h3 className="text-sm font-medium text-gray-600 mb-3">Average Scores (lower is better)</h3>
            <div className="flex justify-around">
              <div className="text-center">
                <div className={`text-2xl font-bold ${parseFloat(stats.player1Avg) < parseFloat(stats.player2Avg) ? 'text-green-600' : 'text-gray-700'}`}>
                  {stats.player1Avg}
                </div>
                <div className="text-sm text-gray-500 truncate max-w-[100px]">{player1}</div>
              </div>
              <div className="text-center">
                <div className={`text-2xl font-bold ${parseFloat(stats.player2Avg) < parseFloat(stats.player1Avg) ? 'text-green-600' : 'text-gray-700'}`}>
                  {stats.player2Avg}
                </div>
                <div className="text-sm text-gray-500 truncate max-w-[100px]">{player2}</div>
              </div>
            </div>
          </div>

          {/* Recent Matchups */}
          <div>
            <h3 className="text-sm font-medium text-gray-600 mb-3">Recent Matchups</h3>
            <div className="space-y-2">
              {stats.recentMatchups.map((matchup, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm text-gray-500">{formatDate(matchup.date)}</span>
                  <div className="flex items-center gap-3">
                    <span className={`font-bold ${matchup.winner === player1 ? 'text-green-600' : 'text-gray-600'}`}>
                      {matchup.winner === player1 && <span className="mr-1">&#x1F451;</span>}
                      {matchup.player1Score}
                    </span>
                    <span className="text-gray-400">-</span>
                    <span className={`font-bold ${matchup.winner === player2 ? 'text-green-600' : 'text-gray-600'}`}>
                      {matchup.player2Score}
                      {matchup.winner === player2 && <span className="ml-1">&#x1F451;</span>}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-4 text-center text-sm text-gray-400">
            {stats.sharedGames} games played together
          </div>
        </>
      )}
    </div>
  );
}
