import React, { useState, useEffect } from 'react';
import { ArrowLeft, Scroll, Feather, Check } from 'lucide-react';


import ResearchTask from '../content/research-task';
import WordStudy from '../content/word-study';
import Reflection from '../content/reflection';
import LessonConclusion from '../content/lesson-conclusion';

import QuoteBreak from '../ui/quote-break';
import ApostolicGuide from '../ui/apostolic-guide';
import CaseStudy from '../ui/case-study';
import WellProgress from '../ui/well-progress';

// --- Main Reader Component ---

const LessonReader = ({ lesson, onBack }) => {
    const [userNotes, setUserNotes] = useState({});
    const [userReflections, setUserReflections] = useState({});
    const [userResearch, setUserResearch] = useState({});



    // Persistence Logic
    useEffect(() => {
        const load = (key, setter) => { 
            const data = localStorage.getItem(key); 
            if (data) setter(JSON.parse(data)); 
        };
        load('wcm_notes', setUserNotes);
        load('wcm_reflections', setUserReflections);
        load('wcm_research', setUserResearch);
    }, []);

    const save = (key, data, setter) => { 
        setter(data); 
        localStorage.setItem(key, JSON.stringify(data)); 
    };

    const calculateProgress = () => {
        let total = 0, completed = 0;
        lesson.content.forEach(b => {
            if (b.type === 'reflection') { 
                total += 2; 
                if (userReflections[b.id]?.text?.length > 5) completed++; 
                if (userReflections[b.id]?.anchor?.length > 3) completed++; 
            }
            if (b.type === 'research-task') { 
                total += 1; 
                if (userResearch[b.id]?.length > 5) completed++; 
            }
        });
        return total === 0 ? 0 : (completed / total) * 100;
    };

    return (
        <div className="lessonPage">
            {/* Header */}
            <div className="sticky top-0 z-30 bg-white/90 dark:bg-royal-950/90 backdrop-blur-md border-b border-slate-200 dark:border-white/5 p-4 flex items-center justify-between">
                <button aria-label="Back to Bible Manual" onClick={onBack} className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/10 text-slate-500 dark:text-slate-400 transition-colors">
                    <ArrowLeft className="w-5 h-5" />
                </button>
                <span className="text-xs font-bold uppercase tracking-widest text-slate-500 dark:text-slate-400 truncate max-w-[200px]">{lesson.title}</span>
                <div className="w-9"></div> 
            </div>

            <div className="max-w-3xl mx-auto p-6 md:p-10">
                <div className="inline-flex items-center gap-2 mb-8 px-3 py-1 rounded-full bg-gold-500/10 border border-gold-500/20 text-[10px] text-gold-600 dark:text-gold-500 font-bold uppercase tracking-widest">
                    <Scroll className="w-3 h-3" />
                    Bible Manual · John 4:14
                </div>

                <WellProgress percentage={calculateProgress()} />
                <div className="manualPath"><a href="#map">Trace my week on the map</a><a href="#research">Open Atlas</a></div>
                <p className="muted">Lesson exercises save in this browser without a lock. Use Atlas for private thoughts.</p>
                {lesson.content.map((block, i) => {
                    switch (block.type) {
                        case 'header': 
                            return <h2 key={i} className="text-3xl font-display font-bold text-slate-900 dark:text-white mt-12 mb-6">{block.text}</h2>;
                        
                        case 'text': 
                            return <p key={i} className="mb-6 text-slate-700 dark:text-slate-300 leading-relaxed text-lg font-light">{block.value}</p>;
                        
                        case 'scripture': 
                            return (
                                <div key={i} className="mb-10 pl-6 border-l-4 border-gold-500 bg-slate-50 dark:bg-slate-900/50 py-6 rounded-r-lg">
                                    <p className="font-serif text-xl italic text-slate-800 dark:text-slate-200 mb-3">"{block.text}"</p>
                                    <p className="text-gold-600 dark:text-gold-500 text-xs font-bold uppercase tracking-widest">— {block.reference}</p>
                                </div>
                            );
                        
                        case 'break': 
                            return <QuoteBreak key={i} {...block} />;
                        
                        case 'case-study': 
                            return <CaseStudy key={i} {...block} />;
                        
                        case 'research-task': 
                            return <ResearchTask 
                                key={i} 
                                {...block} 
                                savedData={userResearch[block.id]} 
                                onSave={(id, val) => save('wcm_research', { ...userResearch, [id]: val }, setUserResearch)} 
                            />;
                        
                        case 'word-study': 
                            return <WordStudy key={i} {...block} />;
                        
                        case 'reflection': 
                            return <Reflection 
                                key={i} 
                                {...block} 
                                savedData={userReflections[block.id]} 
                                onSave={(id, val) => save('wcm_reflections', { ...userReflections, [id]: val }, setUserReflections)} 
                            />;
                        
                        case 'apostolic-guide': 
                            return <ApostolicGuide key={i} {...block} />;
                        
                        case 'decree': 
                            return (
                                <div key={i} className="my-10 p-8 border-y-2 border-gold-500/30 bg-gradient-to-r from-transparent via-gold-500/5 to-transparent text-center">
                                    <Feather className="w-6 h-6 text-gold-500 mx-auto mb-3" />
                                    <h4 className="text-gold-600 dark:text-gold-500 text-xs font-bold uppercase tracking-[0.3em] mb-4">Apostolic Decree</h4>
                                    <p className="font-display text-2xl text-slate-900 dark:text-white leading-tight">{block.text}</p>
                                </div>
                            );
                        
                        case 'list': 
                            return (
                                <ul key={i} className="mb-8 space-y-3 bg-slate-50 dark:bg-slate-900/50 p-6 rounded-xl border border-slate-200 dark:border-slate-800">
                                    <h3 className="text-gold-600 dark:text-gold-500 text-xs font-bold uppercase tracking-widest mb-4 flex items-center gap-2">
                                        <List className="w-4 h-4"/>
                                        {block.title}
                                    </h3>
                                    {block.items.map((it, j) => (
                                        <li key={j} className="flex gap-3 text-slate-700 dark:text-slate-300">
                                            <Check className="w-4 h-4 text-green-500 shrink-0 mt-1" />
                                            {it}
                                        </li>
                                    ))}
                                </ul>
                            );
                        
                        default: return null;
                    }
                })}

                <LessonConclusion data={lesson.conclusion} />

                {/* Apostolic Notes (Admin Only) */}
                <div className="mt-20 pt-10 border-t border-slate-200 dark:border-slate-800">
                    <div className="flex items-center gap-2 mb-4 text-slate-400">
                        <Feather className="w-4 h-4" />
                        <h3 className="font-bold uppercase tracking-widest text-xs">Lesson draft · Unlocked on this device</h3>
                    </div>
                    <textarea 
                        className="w-full bg-slate-50 dark:bg-black/30 border border-slate-200 dark:border-slate-800 rounded-xl p-4 text-slate-600 dark:text-slate-400 focus:border-gold-500 focus:outline-none min-h-[100px] font-mono text-sm"
                        placeholder="What would you like to revisit?"
                        value={userNotes[lesson.id] || ''}
                        onChange={(e) => save('wcm_notes', { ...userNotes, [lesson.id]: e.target.value }, setUserNotes)}
                    />
                </div>

                <button 
                    onClick={onBack}
                    className="w-full mt-10 py-5 bg-slate-900 dark:bg-white text-white dark:text-slate-900 rounded-xl font-bold uppercase tracking-widest hover:bg-gold-600 dark:hover:bg-gold-400 transition-all shadow-xl hover:shadow-2xl hover:-translate-y-1 active:translate-y-0 disabled:opacity-50 disabled:cursor-wait"
                >
                    Return to Bible Manual
                </button>
            </div>
        </div>
    );
};
export default LessonReader;