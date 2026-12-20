import React, { useState, useEffect } from 'react';
import { AppContext } from './app-context'; 
import { translations } from '../data/translations';
import { manualData } from '../data/manual-data';

export const AppProvider = ({ children }) => {
    // Language Management
    const [lang, setLang] = useState(localStorage.getItem('wcm_lang') || 'en');
    
    // Navigation State
    const [selectedZones, setSelectedZones] = useState(JSON.parse(localStorage.getItem('wcm_zones')) || ['foundation']);
    const [focusMode, setFocusMode] = useState(false);
    
    // Active Lesson State
    const [activeLessonId, setActiveLessonId] = useState(localStorage.getItem('wcm_active_lesson') || null);

    useEffect(() => {
        localStorage.setItem('wcm_lang', lang);
    }, [lang]);

    useEffect(() => {
        localStorage.setItem('wcm_zones', JSON.stringify(selectedZones));
    }, [selectedZones]);

    useEffect(() => {
        if (activeLessonId) {
            localStorage.setItem('wcm_active_lesson', activeLessonId);
        } else {
            localStorage.removeItem('wcm_active_lesson');
        }
    }, [activeLessonId]);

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
            {children}
        </AppContext.Provider>
    );
};

