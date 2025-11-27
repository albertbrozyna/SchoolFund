import { useEffect, useState } from 'react';
import { Toaster } from './components/ui/sonner';
import { AuthPage } from './components/AuthPage';
import { Dashboard } from './components/Dashboard';
import { Parent } from './types';
import { storage } from './lib/storage';
import {AdminPanel} from "./components/AdminPanel.js";

export default function App() {
    const [currentParent, setCurrentParent] = useState<Parent | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Check if user is already logged in
        const parent = storage.getCurrentParent();
        if (parent) {
            setCurrentParent(parent);
        }
        setIsLoading(false);
    }, []);

    const handleLogin = (parent: Parent) => {
        setCurrentParent(parent);
    };

    const handleLogout = () => {
        setCurrentParent(null);
    };

    if (isLoading) {
        return (
            <div className="size-full flex items-center justify-center">
                <div className="animate-pulse">Loading...</div>
            </div>
        );
    }

    return (
        <>
            {currentParent?.isAdmin ? (
                <Dashboard currentParent={currentParent} onLogout={handleLogout}/>
            ) : currentParent? (
                <Dashboard currentParent={currentParent} onLogout={handleLogout} />
            ) : (
                <AuthPage onLogin={handleLogin} />
            )}
            <Toaster />
        </>
    );
}