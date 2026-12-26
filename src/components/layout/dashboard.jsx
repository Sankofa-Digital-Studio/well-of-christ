import React, { useMemo } from 'react';
import { useApp } from '../../context/app-context';
import { manualData } from '../../data/manual-data';
import { SearchX, Heart, ArrowUpRight, Check, Eye as EyeIcon, EyeOff, Scroll, ChevronUp, ArrowRight, Droplets } from 'lucide-react';
import LessonReader from '../layout/lesson-reader'; 
import ExecutiveSummary from '../ui/executive-summary';

import ZoneSelector from '../ui/zone-selector';
import ModuleCard from '../ui/module-card';

const Dashboard = () => {
    const { selectedZones, focusMode, t, getActiveLesson, setActiveLessonId } = useApp();
    // Local state for navigation - determines if we show the Grid or the Reader
    const activeLesson = getActiveLesson();

    // Filter logic for the Bento Grid based on selected zones
    const displayedModules = useMemo(() => {
        if (selectedZones.length === 0) return [];
        const activeModuleIds = selectedZones.flatMap(zId => manualData.zones[zId].modules);
        return manualData.modules.filter(m => activeModuleIds.includes(m.id));
    }, [selectedZones]);

    function handleModuleSelect(module){
        if(module.lessons?.length){
            setActiveLessonId(module.lessons[0].id);
            window.scrollTo(0,0);
        }
    }

    // VIEW SWITCHER: If a lesson is active, render the Reader. Otherwise, render the Dashboard.
    if (activeLesson) {
        return <LessonReader lesson={activeLesson} onBack={() => {setActiveLessonId(null);window.scrollTo(0,0)}} />;
    }

    return (
        <div className="max-w-7xl mx-auto px-4 pb-32 pt-8">
            
            {/* 1. Permanent Views (Thread & Genesis) */}
            {/* Hidden if Focus Mode is ON and zones are selected */}
            <div className={`transition-all duration-700 ease-in-out overflow-hidden ${focusMode && selectedZones.length > 0 ? 'max-h-0 opacity-0' : 'max-h-[2000px] opacity-100 py-8'}`}>
                <ExecutiveSummary /> 
                <h2 className="outlineTitle">Study outlines</h2><p>Select a study zone to browse the topics planned for the Manual.</p>
            </div>

            {/* 2. Zone Selector (Sticky) */}
            <ZoneSelector />

            {/* 3. Module Grid (Bento Style) */}
            <div className="min-h-[400px]">
                {displayedModules.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 animate-fade-in">
                        {displayedModules.map(mod => (
                            <ModuleCard 
                                key={mod.id} 
                                module={mod} 
                                onClick={() => handleModuleSelect(mod)} 
                            />
                        ))}
                    </div>
                ) : (
                    // Empty State
                    selectedZones.length > 0 ? (
                        <div className="text-center py-20 opacity-50 flex flex-col items-center">
                            <SearchX className="w-12 h-12 mb-4 text-slate-600" />
                            <p>No modules found for this selection.</p>
                        </div>
                    ) : (
                        <div className="text-center py-20 border-t border-slate-200 dark:border-white/5 mt-8">
                            <p className="text-sm text-slate-400 font-serif italic mb-4">{t('no_modules')}</p>
                        </div>
                    )
                )}
            </div>
            
        </div>
    );
};


export default Dashboard;