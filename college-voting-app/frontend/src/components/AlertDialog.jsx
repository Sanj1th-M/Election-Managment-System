import { motion, AnimatePresence } from 'framer-motion';
import { AlertCircle, CheckCircle, XCircle, Info } from 'lucide-react';

const AlertDialog = ({ isOpen, onClose, type = 'info', title, message, onConfirm, confirmText = 'OK', cancelText = 'CANCEL', showCancel = false }) => {
    if (!isOpen) return null;

    // Debug log to confirm new version is loaded
    console.log("AlertDialog Rendered: New Version Active");

    const config = {
        success: { icon: CheckCircle, color: 'text-emerald-500', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20' },
        error: { icon: XCircle, color: 'text-red-500', bg: 'bg-red-500/10', border: 'border-red-500/20' },
        warning: { icon: AlertCircle, color: 'text-yellow-500', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20' },
        info: { icon: Info, color: 'text-blue-500', bg: 'bg-blue-500/10', border: 'border-blue-500/20' }
    };

    const style = config[type] || config.info;
    const Icon = style.icon;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    onClick={onClose}
                />

                <motion.div
                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: 10 }}
                    className="relative w-full max-w-md bg-zinc-900 border border-white/10 rounded-3xl p-6 shadow-2xl overflow-hidden"
                >
                    <div className={`absolute top-0 left-0 w-full h-1 ${style.bg.replace('/10', '')}`} />

                    <div className="flex gap-4">
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 ${style.bg} ${style.color} border ${style.border}`}>
                            <Icon size={24} />
                        </div>

                        <div className="flex-1">
                            <h3 className="text-lg font-bold text-white mb-2">{title}</h3>
                            <p className="text-zinc-400 text-sm leading-relaxed mb-6">
                                {message}
                            </p>

                            <div className="flex justify-end gap-3">
                                {showCancel && (
                                    <button
                                        onClick={onClose}
                                        className="btn-secondary text-xs font-bold uppercase tracking-widest"
                                    >
                                        {cancelText}
                                    </button>
                                )}
                                <button
                                    onClick={() => {
                                        if (onConfirm) onConfirm();
                                        onClose();
                                    }}
                                    className={`${type === 'error' ? 'btn-danger' : 'btn-primary'} text-xs font-bold uppercase tracking-widest`}
                                >
                                    {confirmText}
                                </button>
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};

export default AlertDialog;
