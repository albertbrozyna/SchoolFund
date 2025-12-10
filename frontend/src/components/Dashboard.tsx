import React, { useState } from 'react';
import { Parent } from '../api/types';
import { Button } from './ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { ChildrenPanel } from './ChildrenPanel';
import { ClassesPanel } from './ClassesPanel';
import { CollectionsPanel } from './CollectionsPanel';
import { DepositPanel } from './DepositPanel';
import { WithdrawPanel } from './WithdrawPanel';
import { SettingsPanel } from './SettingsPanel';
import { ChatPanel } from './ChatPanel';
import { AdminPanel } from './AdminPanel';

import {
    GraduationCap,
    Users,
    Baby,
    Wallet,
    LogOut,
    HandCoins,
    BanknoteArrowDown,
    BanknoteArrowUp,
    LucideSettings,
    MessageCircleMore,
} from 'lucide-react';
import {logout} from "../api";

interface DashboardProps {
    currentParent: Parent;
    onLogout: () => void;
}

export function Dashboard({ currentParent, onLogout }: DashboardProps) {
    const defaultTab = currentParent.isAdmin ? 'adminPanel' : 'children';
    const [activeTab, setActiveTab] = useState(defaultTab);
    const [parent, setParent] = useState<Parent>(currentParent);

    const handleLogout = async () => {
        try {
            await logout();
        } catch (err: any) {}

        onLogout();
    };

    const parentBalance = parent.balance;


    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
            {/* Header */}
            <header className="bg-white border-b">
                <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
                    <div className="flex items-center justify-between">

                        {/* Logo + return to main tabs */}
                        <button
                            onClick={() => setActiveTab(defaultTab)}
                            className="flex items-center gap-3 hover:opacity-80 transition p-1 rounded"
                        >
                            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                                <GraduationCap className="w-6 h-6 text-primary-foreground" />
                            </div>
                            <div className="text-left">
                                <h1 className="text-lg">SchoolMoney</h1>
                                <p className="text-sm text-muted-foreground">
                                    Welcome, {currentParent.name}
                                </p>
                            </div>
                        </button>

                        {/* Parent-only actions */}
                        {!currentParent.isAdmin && (
                            <div className="flex items-center gap-3">
                                <Button
                                    variant="outline"
                                    size="lg"
                                    className="hover:cursor-default hover:bg-background"
                                >
                                    <HandCoins className="w-6 h-6" />
                                    Your balance: {parentBalance.toFixed(2)}$
                                </Button>

                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => setActiveTab('deposit')}
                                >
                                    <BanknoteArrowDown />
                                </Button>

                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => setActiveTab('withdraw')}
                                >
                                    <BanknoteArrowUp />
                                </Button>
                            </div>
                        )}

                        {/* Right-side action icons */}
                        <div className="flex items-center gap-3">
                            <Button variant="outline" onClick={() => setActiveTab('chat')}>
                                <MessageCircleMore />
                                Chat
                            </Button>

                            {!currentParent.isAdmin && (
                                <Button
                                    variant="outline"
                                    size="icon"
                                    onClick={() => setActiveTab('settings')}
                                >
                                    <LucideSettings />
                                </Button>
                            )}

                            <Button onClick={handleLogout}>
                                <LogOut className="w-4 h-4" />
                                Logout
                            </Button>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">

                {/* NON-ADMIN VIEW */}
                {!currentParent.isAdmin && (
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        {(activeTab === 'children' ||
                            activeTab === 'classes' ||
                            activeTab === 'collections') && (
                            <TabsList className="grid w-full max-w-md mx-auto grid-cols-3 mb-8">
                                <TabsTrigger value="children" className="gap-2">
                                    <Baby className="w-4 h-4" />
                                    <span className="hidden sm:inline">Children</span>
                                </TabsTrigger>

                                <TabsTrigger value="classes" className="gap-2">
                                    <Users className="w-4 h-4" />
                                    <span className="hidden sm:inline">Classes</span>
                                </TabsTrigger>

                                <TabsTrigger value="collections" className="gap-2">
                                    <Wallet className="w-4 h-4" />
                                    <span className="hidden sm:inline">Collections</span>
                                </TabsTrigger>
                            </TabsList>
                        )}

                        <TabsContent value="children">
                            <ChildrenPanel currentParent={currentParent} />
                        </TabsContent>

                        <TabsContent value="classes">
                            <ClassesPanel currentParent={currentParent} />
                        </TabsContent>

                        <TabsContent value="collections">
                            <CollectionsPanel
                                    currentParent={parent}
                                    onParentUpdate={setParent}
                                />
                        </TabsContent>

                        <TabsContent value="deposit">
                            <DepositPanel
                                    currentParent={parent}
                                    onBalanceUpdate={setParent}
                                />
                        </TabsContent>

                        <TabsContent value="withdraw">
                            <WithdrawPanel
                                    currentParent={parent}
                                    onBalanceUpdate={setParent}
                                />
                        </TabsContent>

                        <TabsContent value="settings">
                            <SettingsPanel currentParent={currentParent} />
                        </TabsContent>

                        <TabsContent value="chat">
                            <ChatPanel currentParent={currentParent} />
                        </TabsContent>
                    </Tabs>
                )}

                {/* ADMIN VIEW */}
                {currentParent.isAdmin && (
                    <Tabs value={activeTab} onValueChange={setActiveTab}>
                        {/* No TabsList needed */}

                        <TabsContent value="chat">
                            <ChatPanel currentParent={currentParent} />
                        </TabsContent>

                        <TabsContent value="adminPanel">
                            <AdminPanel currentParent={currentParent} />
                        </TabsContent>
                    </Tabs>
                )}
            </main>
        </div>
    );
}
