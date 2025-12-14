import React, {useState, useEffect, useRef} from 'react';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from './ui/card';
import {Button} from './ui/button';
import {Input} from './ui/input';
import {ScrollArea} from './ui/scroll-area';
import {Avatar, AvatarFallback, AvatarImage} from './ui/avatar';
import {Badge} from './ui/badge';
import {toast} from 'sonner';
import {Send, MessageCircle, Search} from 'lucide-react';
import type { Parent, Message, ClassRoom as Class } from '../api/types';
import {
    getAllParents,
    getMessagesForParent,
    sendMessage,
    markMessageAsRead,
    getClasses,
} from '../api';
import {resolveAvatarUrl} from "../api/image";

interface ChatPanelProps {
    currentParent: Parent;
}

export function ChatPanel({currentParent}: ChatPanelProps) {
    const [parents, setParents] = useState<Parent[]>([]);
    const [messages, setMessages] = useState<Message[]>([]);
    const [classes, setClasses] = useState<Class[]>([]);
    const [selectedParentId, setSelectedParentId] = useState<string>('');
    const [messageText, setMessageText] = useState('');
    
    // NOWE: Stan do przechowywania tekstu wyszukiwania
    const [searchQuery, setSearchQuery] = useState('');

    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        loadData();
        const interval = setInterval(loadData, 3000);
        return () => clearInterval(interval);
    }, [currentParent]);

    useEffect(() => {
        if (scrollRef.current) {
            scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
        }
    }, [messages]);

    const loadData = async () => {
        try {
            const [parentsRes, messagesRes, classesRes] = await Promise.all([
                getAllParents(),
                getMessagesForParent(currentParent.id),
                getClasses({ onlyActive: true }),
            ]);

            const otherParents = parentsRes.filter(
                p => p.id !== currentParent.id && !p.isBlocked
            );

            setParents(otherParents);
            setMessages(messagesRes);
            setClasses(classesRes);

            await Promise.all(
                messagesRes
                    .filter(m => m.toParentId === currentParent.id && !m.read)
                    .map(m => markMessageAsRead(m.id))
            );
        } catch (err: any) {
            toast.error(err.message || 'Failed to load messages');
        }
    };

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedParentId || !messageText.trim()) {
            toast.error('Please select a recipient and enter a message');
            return;
        }

        try {
            await sendMessage({
                fromParentId: currentParent.id,
                toParentId: selectedParentId,
                content: messageText,
            });

            setMessageText('');
            await loadData();
            toast.success('Message sent!');
        } catch (err: any) {
            toast.error(err.message || 'Failed to send message');
        }
    };

    const getConversationMessages = () => {
        if (!selectedParentId) return [];

        return messages
            .filter(
                m =>
                    (m.fromParentId === currentParent.id && m.toParentId === selectedParentId) ||
                    (m.fromParentId === selectedParentId && m.toParentId === currentParent.id)
            )
            .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
    };

    const getUnreadCount = (parentId: string) => {
        return messages.filter(
            m => m.fromParentId === parentId && m.toParentId === currentParent.id && !m.read
        ).length;
    };

    // Skarbnicy (wyliczani na podstawie listy rodziców)
    const treasurers = parents.filter(p =>
        classes.some((c: Class) => c.treasurerId === p.id)
    );

    // NOWE: Funkcja filtrująca
    const filterList = (list: Parent[]) => {
        if (!searchQuery) return list;
        const query = searchQuery.toLowerCase();
        return list.filter(p => 
            p.name.toLowerCase().includes(query) || 
            p.email.toLowerCase().includes(query)
        );
    };

    // NOWE: Przefiltrowane listy
    const filteredTreasurers = filterList(treasurers);
    const filteredParents = filterList(parents);

    const conversationMessages = getConversationMessages();
    const selectedParent = parents.find(p => p.id === selectedParentId);

    return (
        <div className="space-y-4">
            <div>
                <h2>Messages</h2>
                <p className="text-muted-foreground">Chat with other parents and treasurers</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* Contacts List */}
                <Card className="lg:col-span-1">
                    <CardHeader>
                        <CardTitle>Contacts</CardTitle>
                        <CardDescription>
                            {/* ZMODYFIKOWANO: Dodano obsługę inputa */}
                            <Input
                                type="text"
                                placeholder="Search for a parent..."
                                icon={<Search className="w-5 h-5 text-gray-400"/>}
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                            />
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <ScrollArea className="h-[500px] pr-4">
                        <div className="space-y-2">
                                {/* ZMODYFIKOWANO: Użycie filteredTreasurers */}
                                {filteredTreasurers.length > 0 && (
                                    <div className="mb-4">
                                        <p className="text-sm text-muted-foreground mb-2">Treasurers</p>
                                        {filteredTreasurers.map((parent) => {
                                            const unread = getUnreadCount(parent.id);
                                            return (
                                                <button
                                                    key={parent.id}
                                                    onClick={() => setSelectedParentId(parent.id)}
                                                    className={`w-full flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors ${
                                                        selectedParentId === parent.id ? 'bg-accent' : ''
                                                    }`}
                                                >
                                                    <Avatar className="w-10 h-10">
                                                        <AvatarImage src={resolveAvatarUrl(parent.avatar)} />
                                                        <AvatarFallback>{parent.name[0]}</AvatarFallback>
                                                    </Avatar>
                                                    <div className="flex-1 text-left">
                                                        <p className="font-medium">{parent.name}</p>
                                                        <Badge variant="secondary"
                                                               className="text-xs mt-1">Treasurer</Badge>
                                                    </div>
                                                    {unread > 0 && (
                                                        <Badge>{unread}</Badge>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                                <div>
                                    <p className="text-sm text-muted-foreground mb-2">All Parents</p>
                                    {/* ZMODYFIKOWANO: Użycie filteredParents */}
                                    {filteredParents.map((parent) => {
                                        const unread = getUnreadCount(parent.id);
                                        const isTreasurer = treasurers.some(t => t.id === parent.id);
                                        if (isTreasurer) return null;

                                        return (
                                            <button
                                                key={parent.id}
                                                onClick={() => setSelectedParentId(parent.id)}
                                                className={`w-full flex items-center gap-3 p-3 rounded-lg hover:bg-accent transition-colors ${
                                                    selectedParentId === parent.id ? 'bg-accent' : ''
                                                }`}
                                            >
                                                <Avatar className="w-10 h-10">
                                                    <AvatarImage src={resolveAvatarUrl(parent.avatar)} />
                                                    <AvatarFallback>{parent.name[0]}</AvatarFallback>
                                                </Avatar>
                                                <div className="flex-1 text-left">
                                                    <p className="font-medium">{parent.name}</p>
                                                    <p className="text-sm text-muted-foreground">{parent.email}</p>
                                                </div>
                                                {unread > 0 && (
                                                    <Badge>{unread}</Badge>
                                                )}
                                            </button>
                                        );
                                    })}
                                    {/* Opcjonalny komunikat braku wyników */}
                                    {filteredParents.length === 0 && filteredTreasurers.length === 0 && (
                                        <p className="text-center text-muted-foreground text-sm mt-4">
                                            No contacts found.
                                        </p>
                                    )}
                                </div>
                            </div>
                        </ScrollArea>
                    </CardContent>
                </Card>

                {/* Chat Area */}
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>
                            {selectedParent ? `Chat with ${selectedParent.name}` : 'Select a contact'}
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                        {!selectedParentId ? (
                            <div className="flex flex-col items-center justify-center h-[400px] text-muted-foreground">
                                <MessageCircle className="w-12 h-12 mb-4"/>
                                <p>Select a contact to start chatting</p>
                            </div>
                        ) : (
                            <>
                                <ScrollArea ref={scrollRef} className="h-[400px] pr-4">
                                    <div className="space-y-4">
                                        {conversationMessages.length === 0 ? (
                                            <p className="text-center text-muted-foreground py-8">
                                                No messages yet. Start the conversation!
                                            </p>
                                        ) : (
                                            conversationMessages.map((message) => {
                                                const isMe = message.fromParentId === currentParent.id;
                                                return (
                                                    <div
                                                        key={message.id}
                                                        className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}
                                                    >
                                                        <div
                                                            className={`max-w-[70%] rounded-lg p-3 ${
                                                                isMe
                                                                    ? 'bg-primary text-primary-foreground'
                                                                    : 'bg-muted'
                                                            }`}
                                                        >
                                                            <p>{message.content}</p>
                                                            <p className={`text-xs mt-1 ${isMe ? 'text-primary-foreground/70' : 'text-muted-foreground'}`}>
                                                                {new Date(message.createdAt).toLocaleString()}
                                                            </p>
                                                        </div>
                                                    </div>
                                                );
                                            })
                                        )}
                                    </div>
                                </ScrollArea>

                                <form onSubmit={handleSendMessage} className="flex gap-2">
                                    <Input
                                        placeholder="Type your message..."
                                        value={messageText}
                                        onChange={(e) => setMessageText(e.target.value)}
                                        required
                                    />
                                    <Button type="submit">
                                        <Send className="w-4 h-4"/>
                                    </Button>
                                </form>
                            </>
                        )}
                    </CardContent>
                </Card>
            </div>
        </div>
    )
}