import React, {useState, useEffect, Fragment} from 'react';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from './ui/card';
import {Button} from './ui/button';
import {Tabs, TabsContent, TabsList, TabsTrigger} from './ui/tabs';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from './ui/table';
import {Badge} from './ui/badge';
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger} from './ui/dialog';
import {Label} from './ui/label';
import {Textarea} from './ui/textarea';
import type { Parent, ClassRoom as Class, Collection, Child } from '../api/types';
import {
    adminGetParents,
    adminGetClasses,
    adminGetCollections,
    adminBlockParent,
    adminDeleteParent,
    adminBlockClass,
    adminDeleteClass,
    adminBlockCollection,
    adminDeleteCollection,
    getChildrenByParent,
    getStudentsForClass,
    getPaymentsForCollection, deleteChild, sendMessage,
} from '../api';
import {toast} from 'sonner';
import {Shield, Ban, CheckCircle, FileText, MessageSquare, Users, Briefcase, Wallet, Trash2} from 'lucide-react';
import {generateClassPDF, generateCollectionPDF} from '../lib/pdf-generator';
import {
    AlertDialog,
    AlertDialogAction, AlertDialogCancel,
    AlertDialogContent, AlertDialogDescription, AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from "./ui/alert-dialog.js";

interface AdminPanelProps {
    currentParent: Parent;
}

export function AdminPanel({currentParent}: AdminPanelProps) {
    const [children, setChildren] = useState<Child[]>([]);
    const [parents, setParents] = useState<Parent[]>([]);
    const [classes, setClasses] = useState<Class[]>([]);
    const [collections, setCollections] = useState<Collection[]>([]);
    const [isContactDialogOpen, setIsContactDialogOpen] = useState(false);
    const [selectedTreasurerId, setSelectedTreasurerId] = useState<string>('');
    const [messageText, setMessageText] = useState('');
    const [deleteUser, setDeleteUser] = useState<Child | Parent | null>(null);
    const [deleteClass, setDeleteClass] = useState<Class | null>(null);
    const [deleteCollection, setDeleteCollection] = useState<Collection | null>(null);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        try {
            const [parentsRes, classesRes, collectionsRes] = await Promise.all([
                adminGetParents(),
                adminGetClasses(),
                adminGetCollections(),
            ]);

            const childrenArrays = await Promise.all(
                parentsRes.map(p => getChildrenByParent(p.id))
            );

            setParents(parentsRes);
            setClasses(classesRes);
            setCollections(collectionsRes);
            setChildren(childrenArrays.flat());
        } catch (err: any) {
            toast.error(err.message || 'Failed to load admin data');
        }
    };

    const handleDeleteUser = async () => {
        if (deleteUser == null) return;

        try {
            if ('parentId' in deleteUser) {
                await deleteChild(deleteUser.id);
            } else {
                await adminDeleteParent(deleteUser.id);
            }
            await loadData();
            toast.success('User deleted successfully!');
        } catch (err: any) {
            toast.error(err.message || 'Failed to delete user');
        }
    };

    const handleDeleteClass = async () => {
        if (!deleteClass) return;
        try {
            await adminDeleteClass(deleteClass.id);
            await loadData();
            toast.success('Class deleted successfully!');
        } catch (err: any) {
            toast.error(err.message || 'Failed to delete class');
        }
    };

    const handleDeleteCollection = async () => {
        if (!deleteCollection) return;
        try {
            await adminDeleteCollection(deleteCollection.id);
            await loadData();
            toast.success('Collection deleted successfully!');
        } catch (err: any) {
            toast.error(err.message || 'Failed to delete collection');
        }
    };

    const handleBlockParent = async (parentId: string, block: boolean) => {
        try {
            await adminBlockParent(parentId, block);
            await loadData();
            toast.success(block ? 'Parent blocked' : 'Parent unblocked');
        } catch (err: any) {
            toast.error(err.message || 'Failed to update parent');
        }
    };

    const handleBlockClass = async (classId: string, block: boolean) => {
        try {
            await adminBlockClass(classId, block);
            await loadData();
            toast.success(block ? 'Class blocked' : 'Class unblocked');
        } catch (err: any) {
            toast.error(err.message || 'Failed to update class');
        }
    };

    const handleBlockCollection = async (collectionId: string, block: boolean) => {
        try {
            await adminBlockCollection(collectionId, block);
            await loadData();
            toast.success(block ? 'Collection blocked' : 'Collection unblocked');
        } catch (err: any) {
            toast.error(err.message || 'Failed to update collection');
        }
    };

    const handleContactTreasurer = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedTreasurerId || !messageText.trim()) {
            toast.error('Please select a treasurer and enter a message');
            return;
        }

        try {
            await sendMessage({
                fromParentId: currentParent.id,
                toParentId: selectedTreasurerId,
                content: `[ADMIN MESSAGE] ${messageText}`,
            });

            setMessageText('');
            setSelectedTreasurerId('');
            setIsContactDialogOpen(false);

            toast.success('Message sent to treasurer');
        } catch (err: any) {
            toast.error(err.message || 'Failed to send message');
        }
    };

    const getTreasurers = () => {
        const treasurerIds = new Set(classes.map(c => c.treasurerId));
        return parents.filter(p => treasurerIds.has(p.id));
    };

    const getParentName = (parentId: string) => {
        return parents.find(p => p.id === parentId)?.name || 'Unknown';
    };

    const getClassName = (classId: string) => {
        return classes.find(c => c.id === classId)?.name || 'Unknown';
    };

    const treasurers = getTreasurers();

    // Stats
    const totalParents = parents.filter((p) => !p.isAdmin).length;
    const blockedParents = parents.filter(p => p.isBlocked).length;
    const totalClasses = classes.length;
    const blockedClasses = classes.filter(c => c.isBlocked).length;
    const totalCollections = collections.length;
    const blockedCollections = collections.filter(c => c.isBlocked).length;

    return (
        <div className="space-y-4">
            <div className="flex items-center gap-2">
                <Shield className="w-6 h-6 text-primary"/>
                <div>
                    <h2>Admin Panel</h2>
                    <p className="text-muted-foreground">Manage users, treasurers, and collections</p>
                </div>
            </div>

            {/* Stats Overview */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm">Total Parents</CardTitle>
                        <Users className="h-4 w-4 text-muted-foreground"/>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl">{totalParents}</div>
                        <p className="text-xs text-muted-foreground">
                            {blockedParents} blocked
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm">Total Classes</CardTitle>
                        <Briefcase className="h-4 w-4 text-muted-foreground"/>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl">{totalClasses}</div>
                        <p className="text-xs text-muted-foreground">
                            {blockedClasses} blocked
                        </p>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm">Total Collections</CardTitle>
                        <Wallet className="h-4 w-4 text-muted-foreground"/>
                    </CardHeader>
                    <CardContent>
                        <div className="text-2xl">{totalCollections}</div>
                        <p className="text-xs text-muted-foreground">
                            {blockedCollections} blocked
                        </p>
                    </CardContent>
                </Card>
            </div>

            <Tabs defaultValue="users">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="users">Users</TabsTrigger>
                    <TabsTrigger value="treasurers">Treasurers</TabsTrigger>
                    <TabsTrigger value="collections">Collections</TabsTrigger>
                    <TabsTrigger value="reports">Reports</TabsTrigger>
                </TabsList>

                <TabsContent value="users" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>All Parents</CardTitle>
                            <CardDescription>Manage parent accounts</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="border rounded-lg">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Name</TableHead>
                                            <TableHead>Email</TableHead>
                                            <TableHead>Balance</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {parents.filter((p)=>!p.isAdmin).map((parent) => (
                                            <Fragment>
                                                <TableRow key={parent.id}>
                                                    <TableCell>{parent.name}</TableCell>
                                                    <TableCell>{parent.email}</TableCell>
                                                    <TableCell>${parent.balance.toFixed(2)}</TableCell>
                                                    <TableCell>
                                                        {parent.isBlocked ? (
                                                            <Badge variant="destructive">Blocked</Badge>
                                                        ) : (
                                                            <Badge variant="outline">Active</Badge>
                                                        )}
                                                    </TableCell>
                                                    <TableCell className="items-center gap-2 flex">
                                                        <Button
                                                            variant={parent.isBlocked ? 'outline' : 'default'}
                                                            size="sm"
                                                            onClick={() => handleBlockParent(parent.id, !parent.isBlocked)}
                                                        >
                                                            {parent.isBlocked ? (
                                                                <>
                                                                    <CheckCircle className="w-3 h-3 mr-1"/>
                                                                    Unblock
                                                                </>
                                                            ) : (
                                                                <>
                                                                    <Ban className="w-3 h-3 mr-1"/>
                                                                    Block
                                                                </>
                                                            )}
                                                        </Button>
                                                        <Button variant="destructive" size="sm"
                                                                onClick={() => setDeleteUser(parent)}>
                                                            <Trash2 className="w-3 h-3 mr-1"/>Delete
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>

                                                {children.filter((c) => c.parentId == parent.id).map((child) => (
                                                    <TableRow>
                                                        <TableCell><span
                                                            className="font-medium">Child:</span> {child.name}
                                                        </TableCell>
                                                        <TableCell></TableCell>
                                                        <TableCell></TableCell>
                                                        <TableCell></TableCell>
                                                        <TableCell>
                                                            <Button variant="destructive" size="sm"
                                                                    onClick={() => setDeleteUser(child)}>
                                                                <Trash2 className="w-3 h-3 mr-1"/>Delete
                                                            </Button>
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                            </Fragment>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <AlertDialog open={!!deleteUser} onOpenChange={() => setDeleteUser(null)}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle> Delete confirmation </AlertDialogTitle>
                        </AlertDialogHeader>
                        <AlertDialogDescription>
                            Do you really want to delete this user?
                        </AlertDialogDescription>
                        {deleteUser?.name}
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteUser()}>
                                Delete
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                <TabsContent value="treasurers" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle>Class Treasurers</CardTitle>
                                    <CardDescription>Manage treasurers and their classes</CardDescription>
                                </div>
                                <Dialog open={isContactDialogOpen} onOpenChange={setIsContactDialogOpen}>
                                    <DialogTrigger asChild>
                                        <Button>
                                            <MessageSquare className="w-4 h-4 mr-2"/>
                                            Contact Treasurer
                                        </Button>
                                    </DialogTrigger>
                                    <DialogContent>
                                        <DialogHeader>
                                            <DialogTitle>Contact Treasurer</DialogTitle>
                                            <DialogDescription>
                                                Send a message to a treasurer
                                            </DialogDescription>
                                        </DialogHeader>
                                        <form onSubmit={handleContactTreasurer} className="space-y-4">
                                            <div className="space-y-2">
                                                <Label htmlFor="treasurer">Select Treasurer</Label>
                                                <select
                                                    id="treasurer"
                                                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background"
                                                    value={selectedTreasurerId}
                                                    onChange={(e) => setSelectedTreasurerId(e.target.value)}
                                                    required
                                                >
                                                    <option value="">Choose a treasurer</option>
                                                    {treasurers.map((treasurer) => (
                                                        <option key={treasurer.id} value={treasurer.id}>
                                                            {treasurer.name}
                                                        </option>
                                                    ))}
                                                </select>
                                            </div>
                                            <div className="space-y-2">
                                                <Label htmlFor="message">Message</Label>
                                                <Textarea
                                                    id="message"
                                                    placeholder="Enter your message"
                                                    value={messageText}
                                                    onChange={(e) => setMessageText(e.target.value)}
                                                    rows={4}
                                                    required
                                                />
                                            </div>
                                            <Button type="submit" className="w-full">Send Message</Button>
                                        </form>
                                    </DialogContent>
                                </Dialog>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="border rounded-lg">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Treasurer Name</TableHead>
                                            <TableHead>Class</TableHead>
                                            <TableHead>Class Code</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {classes.map((classData) => (
                                            <TableRow key={classData.id}>
                                                <TableCell>{getParentName(classData.treasurerId)}</TableCell>
                                                <TableCell>{classData.name}</TableCell>
                                                <TableCell><code>{classData.code}</code></TableCell>
                                                <TableCell>
                                                    {classData.isBlocked ? (
                                                        <Badge variant="destructive">Blocked</Badge>
                                                    ) : (
                                                        <Badge variant="outline">Active</Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell className="items-center gap-2 flex">
                                                    <Button
                                                        variant={classData.isBlocked ? 'outline' : 'default'}
                                                        size="sm"
                                                        onClick={() => handleBlockClass(classData.id, !classData.isBlocked)}
                                                    >
                                                        {classData.isBlocked ?
                                                            <>
                                                                <CheckCircle className="w-3 h-3 mr-1"/> Unblock
                                                            </> : <>
                                                                <Ban className="w-3 h-3 mr-1"/> Block
                                                            </>
                                                        }
                                                    </Button>
                                                    <Button variant="destructive" size="sm"
                                                            onClick={() => setDeleteClass(classData)}>
                                                        <Trash2 className="w-3 h-3 mr-1"/> Delete
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <AlertDialog open={!!deleteClass} onOpenChange={() => setDeleteClass(null)}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle> Delete confirmation </AlertDialogTitle>
                        </AlertDialogHeader>
                        <AlertDialogDescription>
                            Do you really want to delete this class?
                        </AlertDialogDescription>
                        Class: {deleteClass?.name}
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteClass()}>
                                Delete
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                <TabsContent value="collections" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>All Collections</CardTitle>
                            <CardDescription>Manage collections across all classes</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="border rounded-lg">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Collection</TableHead>
                                            <TableHead>Class</TableHead>
                                            <TableHead>Amount/Child</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {collections.map((collection) => (
                                            <TableRow key={collection.id}>
                                                <TableCell>{collection.name}</TableCell>
                                                <TableCell>{getClassName(collection.classId)}</TableCell>
                                                <TableCell>${collection.amountPerChild.toFixed(2)}</TableCell>
                                                <TableCell>
                                                    {collection.isBlocked ? (
                                                        <Badge variant="destructive">Blocked</Badge>
                                                    ) : collection.active ? (
                                                        <Badge variant="default">Active</Badge>
                                                    ) : (
                                                        <Badge variant="secondary">Closed</Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell className="items-center gap-2 flex">
                                                    <Button
                                                        variant={collection.isBlocked ? 'outline' : 'default'}
                                                        size="sm"
                                                        onClick={() => handleBlockCollection(collection.id, !collection.isBlocked)}
                                                    >
                                                        {collection.isBlocked ?
                                                            <>
                                                                <CheckCircle className="w-3 h-3 mr-1"/> Unblock
                                                            </> : <>
                                                                <Ban className="w-3 h-3 mr-1"/> Block
                                                            </>
                                                        }
                                                    </Button>
                                                    <Button variant="destructive" size="sm"
                                                            onClick={() => setDeleteCollection(collection)}>
                                                        <Trash2 className="w-3 h-3 mr-1"/> Delete
                                                    </Button>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                <AlertDialog open={!!deleteCollection} onOpenChange={() => setDeleteCollection(null)}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle> Delete confirmation </AlertDialogTitle>
                        </AlertDialogHeader>
                        <AlertDialogDescription>
                            Do you really want to delete this collection?
                        </AlertDialogDescription>
                        {deleteCollection?.name}
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={() => handleDeleteCollection()}>
                                Delete
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>

                <TabsContent value="reports" className="space-y-4">
                    <Card>
                        <CardHeader>
                            <CardTitle>Generate Reports</CardTitle>
                            <CardDescription>Generate PDF reports for classes and collections</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                <div>
                                    <h4 className="mb-3">Class Reports</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                        {classes.map((classData) => (
                                            <Button
                                                key={classData.id}
                                                variant="outline"
                                                onClick={() => generateClassPDF(classData)}
                                            >
                                                <FileText className="w-4 h-4 mr-2"/>
                                                {classData.name}
                                            </Button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <h4 className="mb-3">Collection Reports</h4>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                                        {collections.map((collection) => {
                                            return <Button
                                                key={collection.id}
                                                variant="outline"
                                                onClick={async () => {
                                                    try {
                                                        const [childrenForClass, payments] = await Promise.all([
                                                            getStudentsForClass(collection.classId),
                                                            getPaymentsForCollection(collection.id),
                                                        ]);

                                                        generateCollectionPDF(collection, payments, childrenForClass);
                                                    } catch (err: any) {
                                                        toast.error(err.message || 'Failed to generate report');
                                                    }
                                                }}
                                            >
                                                <FileText className="w-4 h-4 mr-2" />
                                                {collection.name}
                                            </Button>
                                        })}
                                    </div>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
}
