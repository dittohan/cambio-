import { useState } from 'react';
import { addPlayer, removePlayer } from '../firebase';
import ConfirmModal from './ConfirmModal';

export default function PlayerManager({ players, onClose }) {
  const [newPlayerName, setNewPlayerName] = useState('');
  const [error, setError] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, playerName: null });

  const handleAddPlayer = async (e) => {
    e.preventDefault();
    setError('');

    const trimmedName = newPlayerName.trim();
    if (!trimmedName) {
      setError('Please enter a player name');
      return;
    }

    if (players.includes(trimmedName)) {
      setError('This player already exists');
      return;
    }

    setIsAdding(true);
    try {
      await addPlayer(trimmedName);
      setNewPlayerName('');
    } catch (err) {
      console.error('Failed to add player:', err);
      setError('Failed to add player');
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemovePlayer = async () => {
    const { playerName } = deleteModal;
    setDeleteModal({ isOpen: false, playerName: null });

    try {
      await removePlayer(playerName);
    } catch (err) {
      console.error('Failed to remove player:', err);
      setError('Failed to remove player');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative bg-white rounded-2xl shadow-xl max-w-md w-full mx-4 overflow-hidden max-h-[80vh] flex flex-col">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
              <span className="text-2xl">&#x1F465;</span> Manage Players
            </h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl leading-none"
            >
              &times;
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* Add Player Form */}
          <form onSubmit={handleAddPlayer} className="mb-6">
            <div className="flex gap-2">
              <input
                type="text"
                value={newPlayerName}
                onChange={(e) => {
                  setNewPlayerName(e.target.value);
                  setError('');
                }}
                placeholder="Enter player name"
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
              <button
                type="submit"
                disabled={isAdding}
                className="px-4 py-2 bg-indigo-600 text-white font-medium rounded-lg hover:bg-indigo-700 transition-colors disabled:opacity-50"
              >
                {isAdding ? '...' : 'Add'}
              </button>
            </div>
            {error && (
              <p className="mt-2 text-sm text-red-600">{error}</p>
            )}
          </form>

          {/* Players List */}
          <div className="space-y-2">
            {players.length === 0 ? (
              <p className="text-gray-500 text-center py-4">No players yet. Add your first player!</p>
            ) : (
              players.map((player, index) => (
                <div
                  key={player}
                  className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-6 h-6 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </span>
                    <span className="font-medium text-gray-800">{player}</span>
                  </div>
                  <button
                    onClick={() => setDeleteModal({ isOpen: true, playerName: player })}
                    className="text-red-500 hover:text-red-700 p-1"
                    title="Remove player"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-gray-200 bg-gray-50">
          <p className="text-xs text-gray-500 text-center">
            {players.length} player{players.length !== 1 ? 's' : ''} total
          </p>
        </div>
      </div>

      {/* Delete Confirmation */}
      <ConfirmModal
        isOpen={deleteModal.isOpen}
        title="Remove Player?"
        message={`Are you sure you want to remove "${deleteModal.playerName}"? This won't delete their game history.`}
        onConfirm={handleRemovePlayer}
        onCancel={() => setDeleteModal({ isOpen: false, playerName: null })}
        confirmText="Remove"
      />
    </div>
  );
}
