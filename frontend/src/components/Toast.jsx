import { motion, AnimatePresence } from 'framer-motion';

export function Toast({ message, type = 'info', onClose, visible }) {
  const colors = {
    success: 'bg-emerald-500 text-white',
    error: 'bg-red-500 text-white',
    info: 'bg-primary-600 text-white',
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className={`fixed top-4 right-4 z-50 px-4 py-3 rounded-xl shadow-lg ${colors[type]}`}
        >
          <div className="flex items-center gap-2">
            <span>{message}</span>
            {onClose && (
              <button type="button" onClick={onClose} className="ml-2 opacity-80 hover:opacity-100">
                ×
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
