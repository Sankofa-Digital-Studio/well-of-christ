import { useState } from 'react';
import Header from './components/layout/header';
import Dashboard from './components/layout/dashboard';
import { AppProvider } from './context/app-provider';
import Footer from './components/layout/footer';
import AnimatedLoader from './components/ui/animated-loader';
const App = () => {
    // Default to true so it always runs on refresh
    const [loading, setLoading] = useState(true);

    const handleLoadComplete = () => {
        setLoading(false);
    };

    return (
        <AppProvider>
            {loading ? (
                <AnimatedLoader onComplete={handleLoadComplete} />
            ) : (
                <div className="bg-royal-50 dark:bg-royal-950 text-slate-800 dark:text-slate-100 min-h-screen transition-colors duration-300 font-sans selection:bg-gold-500 selection:text-white flex flex-col animate-fade-in">
                    <Header />
                    <div className="flex-grow">
                        <Dashboard />
                    </div>
                    <Footer />
                </div>
            )}
        </AppProvider>
    );
};

export default App;