import { useState, useEffect } from 'react';
import { addGame } from '../firebase';

export default function GameEntryForm({ onGameAdded, players }) {
  const [scores, setScores] = useState({});
  const [sittingOut, setSittingOut] = useState(new Set());
  const [cambioCaller, setCambioCaller] = useState('');
  const [ruleAdded, setRuleAdded] = useState('');
  const [ruleAddedBy, setRuleAddedBy] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');

  const activePlayers = players.filter(p => !sittingOut.has(p));

  // Initialize scores when players change
  useEffect(() => {
    setScores(players.reduce((acc, player) => ({ ...acc, [player]: '' }), {}));
    setSittingOut(new Set());
  }, [players]);

  const toggleSittingOut = (player) => {
    setSittingOut(prev => {
      const next = new Set(prev);
      if (next.has(player)) {
        next.delete(player);
      } else {
        next.add(player);
        if (cambioCaller === player) setCambioCaller('');
      }
      return next;
    });
  };

  const handleScoreChange = (player, value) => {
    setScores(prev => ({
      ...prev,
      [player]: value === '' ? '' : parseInt(value) || 0
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Validate participating players have scores
    if (activePlayers.length < 2) {
      setError('At least 2 players must be playing');
      return;
    }
    const hasAllScores = activePlayers.every(player => scores[player] !== '');
    if (!hasAllScores) {
      setError('Please enter scores for all playing players');
      return;
    }

    if (!cambioCaller) {
      setError('Please select who called Cambio');
      return;
    }

    setIsSubmitting(true);

    try {
      const gameData = {
        scores: activePlayers.reduce((acc, player) => ({
          ...acc,
          [player]: parseInt(scores[player]) || 0
        }), {}),
        cambioCaller,
        ruleAdded: ruleAdded.trim() || null,
        ruleAddedBy: ruleAdded.trim() ? ruleAddedBy : null,
        date
      };

      await addGame(gameData);
      
      // Reset form
      setScores(players.reduce((acc, player) => ({ ...acc, [player]: '' }), {}));
      setSittingOut(new Set());
      setCambioCaller('');
      setRuleAdded('');
      setRuleAddedBy('');
      setDate(new Date().toISOString().split('T')[0]);
      
      if (onGameAdded) onGameAdded();
    } catch (err) {
      setError('Failed to save game. Please check your Firebase configuration.');
      console.error(err);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">🎴</span> New Game
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Date */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        {/* Scores */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">Scores</label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {players.map(player => {
              const out = sittingOut.has(player);
              return (
                <div key={player} className={`flex flex-col gap-1 ${out ? 'opacity-40' : ''}`}>
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-semibold text-gray-800">{player}</label>
                    <button
                      type="button"
                      onClick={() => toggleSittingOut(player)}
                      className={`text-xs px-2 py-0.5 rounded-full ${out ? 'bg-gray-200 text-gray-600' : 'bg-red-100 text-red-600 hover:bg-red-200'}`}
                    >
                      {out ? 'Add back' : 'Sitting out'}
                    </button>
                  </div>
                  {!out && (
                    <input
                      type="number"
                      value={scores[player]}
                      onChange={(e) => handleScoreChange(player, e.target.value)}
                      placeholder="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Cambio Caller */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Who called Cambio?</label>
          <select
            value={cambioCaller}
            onChange={(e) => setCambioCaller(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">Select player...</option>
            {activePlayers.map(player => (
              <option key={player} value={player}>{player}</option>
            ))}
          </select>
        </div>

        {/* Rule Added */}
        <div className="border-t pt-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Rule Added <span className="text-gray-400">(optional)</span>
          </label>
          <input
            type="text"
            value={ruleAdded}
            onChange={(e) => setRuleAdded(e.target.value)}
            placeholder="e.g., Red Kings can be discarded for free"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>

        {/* Rule Added By */}
        {ruleAdded && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Rule Added By</label>
            <select
              value={ruleAddedBy}
              onChange={(e) => setRuleAddedBy(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="">Select player...</option>
              {players.map(player => (
                <option key={player} value={player}>{player}</option>
              ))}
            </select>
          </div>
        )}

        {/* Error */}
        {error && (
          <div className="bg-red-50 text-red-600 px-4 py-3 rounded-lg text-sm">
            {error}
          </div>
        )}

        {/* Submit */}
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold py-3 px-6 rounded-xl hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-lg hover:shadow-xl"
        >
          {isSubmitting ? 'Saving...' : 'Save Game'}
        </button>
      </form>
    </div>
  );
}
