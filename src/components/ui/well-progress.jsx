import React, { useState, useEffect } from 'react';
const WellProgress = ({ percentage }) => {
    const [firstVisit] = useState(() => !localStorage.getItem('wcm_progress_help'));
    const [showTooltip, setShowTooltip] = useState(firstVisit);
    useEffect(() => {
        if (!firstVisit) return;
        const timer = setTimeout(() => {
            setShowTooltip(false);
            localStorage.setItem('wcm_progress_help', 'true');
        }, 5000);
        return () => clearTimeout(timer);
    }, [firstVisit]);
    return (
        <div className="fixed top-24 right-4 z-40 flex flex-col items-end pointer-events-none">
            <div className={`mb-2 bg-blue-600 text-white text-[10px] p-2 rounded-lg shadow-xl max-w-[150px] text-center transition-opacity duration-500 ${showTooltip ? 'opacity-100' : 'opacity-0'}`}>Fill your Well to 100% by digging deep.</div>
            <div className="relative w-12 h-12 rounded-full border-2 border-gold-500/30 bg-slate-100 dark:bg-slate-900 overflow-hidden shadow-lg pointer-events-auto cursor-pointer" onClick={() => setShowTooltip(!showTooltip)}>
                <div className="absolute bottom-0 left-0 w-full bg-blue-500/80 transition-all duration-1000 ease-in-out flex items-center justify-center" style={{ height: `${percentage}%` }}></div>
                <div className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-slate-900 dark:text-white z-10">{Math.round(percentage)}%</div>
            </div>
        </div>
    );
};
export default WellProgress;