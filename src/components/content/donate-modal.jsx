import React from 'react';
import { X, Heart } from 'lucide-react';

const DonateModal = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[110] flex items-center justify-center px-4">
            <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose}></div>
            <div className="relative bg-white dark:bg-slate-900 rounded-2xl p-6 w-full max-w-md border border-gold-500/20 shadow-2xl animate-fade-in">
                <button onClick={onClose} className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 dark:hover:text-white"><X size={20}/></button>
                
                <div className="text-center mb-6">
                    <div className="w-12 h-12 bg-gold-100 dark:bg-gold-500/10 rounded-full flex items-center justify-center mx-auto mb-3">
                        <Heart className="w-6 h-6 text-gold-600 dark:text-gold-500" />
                    </div>
                    <h3 className="font-display font-bold text-xl text-slate-900 dark:text-white">Giving</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 italic">"For God loves a cheerful giver." — 2 Cor 9:7</p>
                </div>

                <p className="text-sm text-center text-slate-600 dark:text-slate-400">
                    Giving details are currently unavailable.
                </p>
            </div>
        </div>
    );
};

export default DonateModal;