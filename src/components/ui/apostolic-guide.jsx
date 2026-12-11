import React from 'react';
const ApostolicGuide = ({ title, text }) => (
    <div className="my-8 relative pl-6 py-2 border-l-2 border-gold-500">
        <div className="flex items-center gap-2 mb-2">
            <span className="text-gold-600 dark:text-gold-500 font-serif italic text-lg">{title || "Apostolic Encouragement"}</span>
        </div>
        <p className="text-slate-700 dark:text-slate-300 font-light leading-relaxed">{text}</p>
    </div>
);
export default ApostolicGuide;