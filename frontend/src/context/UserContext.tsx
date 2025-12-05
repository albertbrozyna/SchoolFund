import { createContext, useContext, useState, ReactNode } from "react";
import { Parent } from "../api/types";

interface UserContextType {
    parent: Parent | null;
    setParent: (p: Parent | null) => void;
}

const UserContext = createContext<UserContextType>({
    parent: null,
    setParent: () => {}
});

interface UserProviderProps {
    children: ReactNode;
}

export function UserProvider({ children }: UserProviderProps) {
    const [parent, setParent] = useState<Parent | null>(null);

    return (
        <UserContext.Provider value={{ parent, setParent }}>
            {children}
        </UserContext.Provider>
    );
}

export function useUser() {
    return useContext(UserContext);
}
