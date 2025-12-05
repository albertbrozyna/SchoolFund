import { useEffect, useState } from "react";
import { Toaster } from "./components/ui/sonner";
import { AuthPage } from "./components/AuthPage";
import { Dashboard } from "./components/Dashboard";
import { Parent } from "./api/types";
import { apiFetch, setAccessToken } from "./api/client";
import {useUser} from "./context/UserContext";

export default function App() {
    const { parent: currentParent, setParent: setCurrentParent } = useUser();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const token = localStorage.getItem("accessToken");

        if (!token) {
            setIsLoading(false);
            return;
        }

        setAccessToken(token);

        (async () => {
            try {
                const parent = await apiFetch<Parent>("/auth/me");
                setCurrentParent(parent);
            } catch {
                setAccessToken(null);
                localStorage.removeItem("accessToken");
            } finally {
                setIsLoading(false);
            }
        })();
    }, []);

    const handleLogin = (parent: Parent, token: string) => {
        setCurrentParent(parent);
        setAccessToken(token);
        localStorage.setItem("accessToken", token);
    };

    const handleLogout = () => {
        setCurrentParent(null);
        setAccessToken(null);
        localStorage.removeItem("accessToken");
    };

    if (isLoading) {
        return (
            <div className="size-full flex items-center justify-center">
                <div className="animate-pulse text-lg font-medium">Loading...</div>
            </div>
        );
    }

    return (
        <>
            {currentParent ? (
                <Dashboard currentParent={currentParent} onLogout={handleLogout} />
            ) : (
                <AuthPage onLogin={handleLogin} />
            )}
            <Toaster />
        </>
    );
}
