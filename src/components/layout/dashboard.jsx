import React, { useMemo, useState } from 'react';
import { useApp } from '../../context/app-context';
import { manualData } from '../../data/manual-data';
import { SearchX, Heart, ArrowUpRight, Check, Eye as EyeIcon, EyeOff, Scroll, ChevronUp, ArrowRight, Droplets } from 'lucide-react';
import LessonReader from '../layout/lesson-reader'; 
import ExecutiveSummary from '../ui/executive-summary';
import GenesisCard from '../ui/genesis-card';
import ZoneSelector from '../ui/zone-selector';
import ModuleCard from '../ui/module-card';

const Dashboard = () => {
    const { selectedZones, focusMode, t } = useApp();
    // Local state for navigation - determines if we show the Grid or the Reader
    const [activeLesson, setActiveLesson] = useState(null); 

    // Filter logic for the Bento Grid based on selected zones
    const displayedModules = useMemo(() => {
        if (selectedZones.length === 0) return [];
        const activeModuleIds = selectedZones.flatMap(zId => manualData.zones[zId].modules);
        return manualData.modules.filter(m => activeModuleIds.includes(m.id));
    }, [selectedZones]);

    // Navigation Handler: Opens a lesson or shows an alert
    const handleModuleSelect = (module) => {
        // 1. Genesis Module Special Case
        if (module.id === 'tab1') {
             if (manualData.genesis.lessons && manualData.genesis.lessons.length > 0) {
                setActiveLesson(manualData.genesis.lessons[0]);
                window.scrollTo(0,0);
                return;
             }
        }

        // 2. Standard Modules
        let fullModule = module;
        // If we only have an ID (e.g. from a search result), find the full object
        if (!module.lessons) {
             fullModule = manualData.modules.find(m => m.id === module.id);
        }

        if (fullModule && fullModule.lessons && fullModule.lessons.length > 0) {
            setActiveLesson(fullModule.lessons[0]);
            window.scrollTo(0,0);
        } else {
             // Placeholder for empty modules
             alert("Content coming in next update.");
        }
    };

    // VIEW SWITCHER: If a lesson is active, render the Reader. Otherwise, render the Dashboard.
    if (activeLesson) {
        return <LessonReader lesson={activeLesson} onBack={() => setActiveLesson(null)} />;
    }

    return (
        <div className="max-w-7xl mx-auto px-4 pb-32 pt-8">
            
            {/* 1. Permanent Views (Thread & Genesis) */}
            {/* Hidden if Focus Mode is ON and zones are selected */}
            <div className={`transition-all duration-700 ease-in-out overflow-hidden ${focusMode && selectedZones.length > 0 ? 'max-h-0 opacity-0' : 'max-h-[2000px] opacity-100 py-8'}`}>
                <ExecutiveSummary /> 
                <GenesisCard onOpen={() => handleModuleSelect({ id: 'tab1' })} />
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