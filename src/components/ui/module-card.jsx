import React from 'react';
import { ArrowUpRight, Heart, Droplets, Crown, Coins, ScrollText, Baby, Wind, Layers, Sword, Book, Eye, Flame, ShieldAlert, Archive, List, Quote } from 'lucide-react';

// Icon Map helper to convert string names to components
// This must match the icon strings used in manualData.js
const IconMap = {
    Droplets, Crown, HandsPraying: Heart, Coins, ScrollText, Baby, Wind, Layers, 
    Sword, Book, Eye, Flame, Heart, ShieldAlert, Archive, List, Quote
};

const ModuleCard = ({ module, onClick }) => {
    // Safely retrieve icon from map or fallback to Heart
    const IconComponent = IconMap[module.icon] || Heart; 
    
    return (
        <div 
            role={module.lessons?.length?'button':undefined}
            tabIndex={module.lessons?.length?0:undefined}
            onKeyDown={e=>{if(module.lessons?.length&&['Enter',' '].includes(e.key)){e.preventDefault();onClick()}}}
            onClick={module.lessons?.length?onClick:undefined}
            className="group bg-white dark:bg-slate-800/50 rounded-2xl p-6 border border-slate-100 dark:border-white/5 hover:border-gold-500/30 dark:hover:border-gold-500/30 transition-all duration-300 cursor-pointer flex flex-col h-full hover:-translate-y-1 hover:shadow-2xl relative overflow-hidden"
        >
            <div className="absolute inset-0 bg-gradient-to-br from-gold-500/0 to-gold-500/0 group-hover:from-gold-500/5 group-hover:to-transparent transition-all duration-500"></div>
            
            <div className="flex justify-between items-start mb-6 relative z-10">
                <div className="w-12 h-12 rounded-xl bg-slate-50 dark:bg-white/5 flex items-center justify-center text-slate-400 dark:text-slate-500 group-hover:bg-gold-500 group-hover:text-white transition-all duration-300 shadow-sm group-hover:shadow-gold-500/20">
                    <IconComponent className="w-6 h-6" />
                </div>
                <ArrowUpRight className="w-4 h-4 text-slate-300 group-hover:text-gold-500 transition-colors" />
            </div>
            
            <div className="mt-auto relative z-10">
                <h4 className="font-display font-bold text-lg text-slate-800 dark:text-slate-100 mb-2 group-hover:text-gold-600 dark:group-hover:text-gold-400 transition-colors leading-tight">
                    {module.title}
                </h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 uppercase tracking-wider font-medium mb-1">
                    {module.subtitle}
                </p>
                <p className="text-xs text-slate-400 dark:text-slate-500 font-serif leading-relaxed">
                    {module.description}
                </p>
            </div>
        {!module.lessons?.length&&<small className="unpublished">Outline only</small>}</div>
    );
};

export default ModuleCard;