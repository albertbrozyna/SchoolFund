import React, {useState} from 'react';
import {Parent} from '../types';
import {storage} from '../lib/storage';
import {Button} from './ui/button';
import {Tabs, TabsContent, TabsList, TabsTrigger} from './ui/tabs';
import {ChildrenPanel} from './ChildrenPanel';
import {ClassesPanel} from './ClassesPanel';
import {CollectionsPanel} from './CollectionsPanel';
import {
    GraduationCap,
    Users,
    Baby,
    Wallet,
    LogOut,
    HandCoins,
    BanknoteArrowDown,
    BanknoteArrowUp,
    LucideSettings, MessageCircleMore
} from 'lucide-react';
import {DepositPanel} from "./DepositPanel.js";
import {WithdrawPanel} from "./WithdrawPanel.js";
import {SettingsPanel} from "./SettingsPanel.js";
import {ChatPanel} from "./ChatPanel.js";
import {AdminPanel} from "./AdminPanel.js";

interface DashboardProps {
    currentParent: Parent;
    onLogout: () => void;
}

export function Dashboard({currentParent, onLogout}: DashboardProps) {
    const [activeTab, setActiveTab] = useState(currentParent.isAdmin ? 'adminPanel' : 'children');

    const handleLogout = () => {
        storage.setCurrentParent(null);
        onLogout();
    };

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
            {/* Header */}
            <header className="bg-white border-b">
                <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between">
                        <button
                            onClick={() => setActiveTab(currentParent.isAdmin ? 'adminPanel' : 'children')}
                            className="flex items-center gap-3 hover:opacity-80 transition p-1 rounded"
                        >
                            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                                <GraduationCap className="w-6 h-6 text-primary-foreground"/>
                            </div>
                            <div className="text-left">
                                <h1 className="text-lg">SchoolMoney</h1>
                                <p className="text-sm text-muted-foreground">Welcome, {currentParent.name}</p>
                            </div>
                        </button>
                        {!currentParent.isAdmin &&
                            <div className="flex items-center gap-3">
                                <Button variant="outline" size="lg"
                                        className="hover:cursor-default hover:bg-background">
                                    <HandCoins className="w-6 h-6"/>
                                    Your balance: 0.00$
                                </Button>
                                <Button variant="outline" size="icon" onClick={() => setActiveTab("deposit")}>
                                    <BanknoteArrowDown/>
                                </Button>
                                <Button variant="outline" size="icon" onClick={() => setActiveTab("withdraw")}>
                                    <BanknoteArrowUp/>
                                </Button>
                            </div>
                        }
                        <div className="flex items-center gap-3">
                            <Button variant="outline" onClick={() => setActiveTab("chat")}>
                                <MessageCircleMore/>
                                Chat
                            </Button>
                            {!currentParent.isAdmin &&
                                <Button variant="outline" size="icon" onClick={() => setActiveTab("settings")}>
                                    <LucideSettings/>
                                </Button>
                            }
                            <Button onClick={handleLogout}>
                                <LogOut className="w-4 h-4"/>
                                Logout
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
                {!currentParent.isAdmin && (
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        {(activeTab == "children" || activeTab == "classes" || activeTab == "collections") && (
                            <TabsList className="grid w-full max-w-md mx-auto grid-cols-3 mb-8">
                                <TabsTrigger value="children" className="gap-2">
                                    <Baby className="w-4 h-4"/>
                                    <span className="hidden sm:inline">Children</span>
                                </TabsTrigger>
                                <TabsTrigger value="classes" className="gap-2">
                                    <Users className="w-4 h-4"/>
                                    <span className="hidden sm:inline">Classes</span>
                                </TabsTrigger>
                                <TabsTrigger value="collections" className="gap-2">
                                    <Wallet className="w-4 h-4"/>
                                    <span className="hidden sm:inline">Collections</span>
                                </TabsTrigger>
                            </TabsList>
                        )}

                        <TabsContent value="children">
                            <ChildrenPanel currentParent={currentParent}/>
                        </TabsContent>

                        <TabsContent value="classes">
                            <ClassesPanel currentParent={currentParent}/>
                        </TabsContent>

                        <TabsContent value="collections">
                            <CollectionsPanel currentParent={currentParent}/>
                        </TabsContent>

                        <TabsContent value="deposit">
                            <DepositPanel currentParent={currentParent}/>
                        </TabsContent>

                        <TabsContent value="withdraw">
                            <WithdrawPanel currentParent={currentParent}/>
                        </TabsContent>

                        <TabsContent value="settings">
                            <SettingsPanel currentParent={currentParent}/>
                        </TabsContent>

                        <TabsContent value="chat">
                            <ChatPanel currentParent={currentParent}/>
                        </TabsContent>
                    </Tabs>

                )}

                {currentParent.isAdmin &&
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        <TabsContent value="chat">
                            <ChatPanel currentParent={currentParent}/>
                        </TabsContent>
                        <TabsContent value="adminPanel">
                            <AdminPanel currentParent={currentParent}/>
                        </TabsContent>

                    </Tabs>
                }
            </main>
        </div>
    )
        ;
}
