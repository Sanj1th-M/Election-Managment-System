import { motion, AnimatePresence } from 'framer-motion';

const StatusModal = ({ isOpen, onClose, title, message, type = 'info' }) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 px-4"
                    >
                        {/* Modal Content */}
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            onClick={(e) => e.stopPropagation()}
                            className="bg-zinc-900 border border-zinc-700 shadow-2xl rounded-2xl p-6 max-w-md w-full relative"
                        >
                            <h3 className={`text-xl font-bold mb-2 ${type === 'error' ? 'text-red-500' : 'text-white'}`}>
                                {title}
                            </h3>
                            <p className="text-zinc-400 mb-6">{message}</p>

                            <div className="flex gap-3 mt-6 w-full">
                                <button
                                    onClick={onClose}
                                    className="flex-1 py-3.5 rounded-xl font-bold text-sm transition-all duration-200 bg-white text-zinc-950 hover:bg-zinc-200 shadow-lg shadow-white/5"
                                >
                                    Okay
                                </button>
                            </div>
                        </motion.div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default StatusModal;
