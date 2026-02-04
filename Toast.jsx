import { useEffect, useState, useCallback } from 'react';

export default function Toast({ message, onUndo, onClose, duration = 5000 }) {
  const [progress, setProgress] = useState(100);
  const [isVisible, setIsVisible] = useState(true);

  const handleClose = useCallback(() => {
    setIsVisible(false);
    setTimeout(onClose, 200);
  }, [onClose]);

  useEffect(() => {
    const startTime = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const remaining = Math.max(0, 100 - (elapsed / duration) * 100);
      setProgress(remaining);

      if (remaining === 0) {
        clearInterval(interval);
        handleClose();
      }
    }, 50);

    return () => clearInterval(interval);
  }, [duration, handleClose]);

  const handleUndo = () => {
    onUndo();
    handleClose();
  };

  if (!isVisible) return null;

  return (
    <div className={`fixed bottom-20 left-1/2 -translate-x-1/2 z-50 transition-all duration-200 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
      <div className="bg-gray-800 text-white rounded-xl shadow-lg overflow-hidden min-w-[280px]">
        <div className="flex items-center justify-between px-4 py-3">
          <span className="text-sm">{message}</span>
          <button
            onClick={handleUndo}
            className="ml-4 px-3 py-1 bg-white/20 hover:bg-white/30 rounded-lg text-sm font-medium transition-colors"
          >
            Undo
          </button>
        </div>
        {/* Progress bar */}
        <div className="h-1 bg-gray-700">
          <div
            className="h-full bg-indigo-400 transition-all duration-50 ease-linear"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </div>
  );
}
