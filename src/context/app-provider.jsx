import React, { useState } from 'react';
import { AppContext } from './app-context'; 
import { openSlot } from '../browser-storage.js';
import { translations } from '../data/translations';
import { manualData } from '../data/manual-data';

function usePreference(key, fallback, validate, plain = true) {
    const [slot] = useState(() => openSlot(key, fallback, validate, plain));
    const [value, setValue] = useState(slot.value);
    const [issue, setIssue] = useState(slot.issue);
    function change(next) {
        setValue(next);
        setIssue(slot.save(next));
    }
    return [value, change, issue];
}

export const AppProvider = ({ children }) => {
    const [lang, setLang, languageIssue] = usePreference('wcm_lang', 'en',
        value => Object.hasOwn(translations, value));
    const [selectedZones, setSelectedZones, zonesIssue] = usePreference('wcm_zones', ['foundation'],
        value => Array.isArray(value) && value.every(id => typeof id === 'string' && Object.hasOwn(manualData.zones, id)), false);
    const [activeLessonId, setActiveLessonId, lessonIssue] = usePreference('wcm_active_lesson', null,
        id => [manualData.genesis, ...manualData.modules].some(module => module.lessons?.some(item => item.id === id)));
    const [focusMode, setFocusMode] = useState(false);

    // Translation Helper
    const t = (key) => translations[lang][key] || key;

    // Helper to get active lesson object
    const getActiveLesson = () => {
        if (!activeLessonId) return null;
        
        // Search in Genesis module first
        if (manualData.genesis.lessons) {
            const genesisLesson = manualData.genesis.lessons.find(l => l.id === activeLessonId);
            if (genesisLesson) return { ...genesisLesson, source: manualData.genesis.title };
        }

        // Search in standard modules
        for (const module of manualData.modules) {
            if (module.lessons) {
                const found = module.lessons.find(l => l.id === activeLessonId);
                if (found) return { ...found, source: module.title };
            }
        }
        return null;
    };

    return (
        <AppContext.Provider value={{ 
            lang, setLang, 
            selectedZones, setSelectedZones, 
            focusMode, setFocusMode, 
            activeLessonId, setActiveLessonId,
            getActiveLesson,
            t 
        }}>
            {(languageIssue || zonesIssue || lessonIssue) &&
                <p role="status">Some Manual settings are unavailable. You can continue reading. Existing settings are preserved.</p>}
            {children}
        </AppContext.Provider>
    );
};

