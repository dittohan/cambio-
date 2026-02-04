import { useState } from 'react';
import { deleteGame, updateGame, addGame } from '../firebase';
import ConfirmModal from './ConfirmModal';
import Toast from './Toast';

export default function GameHistory({ games, players, canEdit = true }) {
  const [expandedGame, setExpandedGame] = useState(null);
  const [editingGame, setEditingGame] = useState(null);
  const [editData, setEditData] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, gameId: null, gameData: null });
  const [toast, setToast] = useState(null);

  const formatDate = (dateStr) => {
    if (!dateStr) return 'Unknown date';
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getWinner = (scores) => {
    if (!scores) return null;
    const minScore = Math.min(...Object.values(scores));
    return Object.keys(scores).find(player => scores[player] === minScore);
  };

  const openDeleteModal = (game) => {
    setDeleteModal({ isOpen: true, gameId: game.id, gameData: game });
  };

  const handleDelete = async () => {
    const { gameId, gameData } = deleteModal;
    setDeleteModal({ isOpen: false, gameId: null, gameData: null });
    setExpandedGame(null);

    try {
      await deleteGame(gameId);
      // Show undo toast
      setToast({
        message: 'Game deleted',
        gameData: { ...gameData }
      });
    } catch (err) {
      console.error('Failed to delete game:', err);
    }
  };

  const handleUndo = async () => {
    if (toast?.gameData) {
      try {
        const { id: _id, ...gameDataWithoutId } = toast.gameData;
        await addGame(gameDataWithoutId);
      } catch (err) {
        console.error('Failed to restore game:', err);
      }
    }
    setToast(null);
  };

  const handleEdit = (game) => {
    setEditingGame(game.id);
    setEditData({
      scores: { ...game.scores },
      cambioCaller: game.cambioCaller,
      ruleAdded: game.ruleAdded || '',
      ruleAddedBy: game.ruleAddedBy || '',
      date: game.date
    });
  };

  const handleSaveEdit = async () => {
    try {
      await updateGame(editingGame, editData);
      setEditingGame(null);
      setEditData(null);
    } catch (err) {
      console.error('Failed to update game:', err);
      alert('Failed to update game');
    }
  };

  const handleCancelEdit = () => {
    setEditingGame(null);
    setEditData(null);
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
        <span className="text-3xl">📜</span> Game History
      </h2>

      {games.length === 0 ? (
        <p className="text-gray-500 text-center py-8">No games recorded yet.</p>
      ) : (
        <div className="space-y-3 max-h-[500px] overflow-y-auto">
          {games.map((game, index) => {
            const winner = getWinner(game.scores);
            const isExpanded = expandedGame === game.id;
            const isEditing = editingGame === game.id;
            const gameNumber = games.length - index;

            return (
              <div 
                key={game.id}
                className="border border-gray-200 rounded-xl overflow-hidden"
              >
                {/* Header */}
                <div 
                  className="flex items-center justify-between p-4 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors"
                  onClick={() => setExpandedGame(isExpanded ? null : game.id)}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-gray-500">#{gameNumber}</span>
                    <span className="text-sm text-gray-600">{formatDate(game.date)}</span>
                    {winner && (
                      <span className="bg-green-100 text-green-700 text-xs font-medium px-2 py-1 rounded-full">
                        🏆 {winner}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {game.ruleAdded && (
                      <span className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                        +1 Rule
                      </span>
                    )}
                    <span className="text-gray-400">{isExpanded ? '▲' : '▼'}</span>
                  </div>
                </div>

                {/* Expanded Content */}
                {isExpanded && (
                  <div className="p-4 border-t border-gray-200">
                    {isEditing ? (
                      /* Edit Mode */
                      <div className="space-y-4">
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {players.map(player => (
                            <div key={player} className="flex items-center gap-2">
                              <span className="text-xs text-gray-500 truncate w-20">{player}</span>
                              <input
                                type="number"
                                value={editData.scores[player]}
                                onChange={(e) => setEditData({
                                  ...editData,
                                  scores: { ...editData.scores, [player]: parseInt(e.target.value) || 0 }
                                })}
                                className="w-16 px-2 py-1 border rounded text-sm"
                              />
                            </div>
                          ))}
                        </div>
                        
                        <div className="flex gap-2">
                          <select
                            value={editData.cambioCaller}
                            onChange={(e) => setEditData({ ...editData, cambioCaller: e.target.value })}
                            className="flex-1 px-2 py-1 border rounded text-sm"
                          >
                            {players.map(p => <option key={p} value={p}>{p}</option>)}
                          </select>
                        </div>

                        <input
                          type="text"
                          value={editData.ruleAdded}
                          onChange={(e) => setEditData({ ...editData, ruleAdded: e.target.value })}
                          placeholder="Rule added..."
                          className="w-full px-2 py-1 border rounded text-sm"
                        />

                        <div className="flex gap-2">
                          <button
                            onClick={handleSaveEdit}
                            className="flex-1 bg-green-500 text-white px-3 py-2 rounded-lg text-sm font-medium hover:bg-green-600"
                          >
                            Save
                          </button>
                          <button
                            onClick={handleCancelEdit}
                            className="flex-1 bg-gray-300 text-gray-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-gray-400"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      /* View Mode */
                      <div className="space-y-4">
                        {/* Scores Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {game.scores && Object.entries(game.scores).map(([player, score]) => (
                            <div
                              key={player}
                              className={`flex justify-between items-center p-2 rounded-lg ${
                                player === winner ? 'bg-green-50 text-green-700' : 'bg-gray-50'
                              }`}
                            >
                              <span className="text-sm truncate">{player}</span>
                              <span className="font-bold flex items-center gap-1">
                                {player === winner && <span className="text-yellow-500">👑</span>}
                                {score}
                              </span>
                            </div>
                          ))}
                        </div>

                        {/* Cambio Caller */}
                        <div className="text-sm text-gray-600">
                          <span className="font-medium">Cambio called by:</span> {game.cambioCaller}
                        </div>

                        {/* Rule */}
                        {game.ruleAdded && (
                          <div className="bg-purple-50 p-3 rounded-lg">
                            <div className="text-sm text-purple-700">
                              <span className="font-medium">Rule added:</span> {game.ruleAdded}
                            </div>
                            {game.ruleAddedBy && (
                              <div className="text-xs text-purple-500 mt-1">
                                by {game.ruleAddedBy}
                              </div>
                            )}
                          </div>
                        )}

                        {/* Actions - only for trusted users */}
                        {canEdit && (
                          <div className="flex gap-2 pt-2 border-t">
                            <button
                              onClick={(e) => { e.stopPropagation(); handleEdit(game); }}
                              className="text-sm text-indigo-600 hover:text-indigo-800 font-medium"
                            >
                              Edit
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); openDeleteModal(game); }}
                              className="text-sm text-red-600 hover:text-red-800 font-medium"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Delete Game?"
        message="This will remove the game from history. You can undo this action for a few seconds."
        onConfirm={handleDelete}
        onCancel={() => setDeleteModal({ isOpen: false, gameId: null, gameData: null })}
      />

      {/* Undo Toast */}
      {toast && (
        <Toast
          message={toast.message}
          onUndo={handleUndo}
          onClose={() => setToast(null)}
          duration={5000}
        />
      )}
    </div>
  );
}
