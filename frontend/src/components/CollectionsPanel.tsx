import React, {useState, useEffect} from 'react';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from './ui/card';
import {Button} from './ui/button';
import {Input} from './ui/input';
import {Label} from './ui/label';
import {Textarea} from './ui/textarea';
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger} from './ui/dialog';
import {Select, SelectContent, SelectItem, SelectTrigger, SelectValue} from './ui/select';
import {Badge} from './ui/badge';
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from './ui/table';
import {Progress} from './ui/progress';
import {Tabs, TabsContent, TabsList, TabsTrigger} from './ui/tabs';
import {Collection, Parent, Class, Child, Payment} from '../types';
import {storage, generateId, generateIBAN} from '../lib/storage';
import {toast} from 'sonner';
import {
    Plus,
    Wallet,
    DollarSign,
    Crown,
    ArrowDown,
    ArrowUp,
    Paperclip,
    ScrollText, EditIcon, Pencil
} from 'lucide-react';
import {Avatar, AvatarFallback, AvatarImage} from "./ui/avatar.js";

interface CollectionsPanelProps {
    currentParent: Parent;
}

export function CollectionsPanel({currentParent}: CollectionsPanelProps) {
    const [collections, setCollections] = useState<Collection[]>([]);
    const [myClasses, setMyClasses] = useState<Class[]>([]);
    const [allClasses, setAllClasses] = useState<Class[]>([]);
    const [children, setChildren] = useState<Child[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null);
    const [copiedIban, setCopiedIban] = useState<string | null>(null);

    // Create collection form
    const [collectionName, setCollectionName] = useState('');
    const [collectionDescription, setCollectionDescription] = useState('');
    const [selectedClassId, setSelectedClassId] = useState('');
    const [amountPerChild, setAmountPerChild] = useState('');

    // Payment form
    const [selectedChildId, setSelectedChildId] = useState('');
    const [paymentAmount, setPaymentAmount] = useState('');
    const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);

    const IMG = 'https://picsum.photos/300/200';


    useEffect(() => {
        loadData();
    }, [currentParent]);

    const loadData = () => {
        const allCollections = storage.getCollections();
        const allClassesData = storage.getClasses();
        const allChildren = storage.getChildren();
        const allPayments = storage.getPayments();

        // Get classes where current parent is treasurer
        const treasurerClasses = allClassesData.filter(c => c.treasurerId === currentParent.id);
        setMyClasses(treasurerClasses);

        // Get classes where current parent's children are enrolled
        const myChildren = allChildren.filter(c => c.parentId === currentParent.id);
        const myChildrenClassIds = myChildren
            .filter(c => c.classId && c.approved)
            .map(c => c.classId);
        const participatingClasses = allClassesData.filter(c =>
            myChildrenClassIds.includes(c.id)
        );

        setAllClasses([...new Set([...treasurerClasses, ...participatingClasses])]);
        setChildren(allChildren);
        setPayments(allPayments);

        // Get collections for classes where parent is involved
        const relevantClassIds = [...treasurerClasses.map(c => c.id), ...myChildrenClassIds];
        const relevantCollections = allCollections.filter(c =>
            relevantClassIds.includes(c.classId)
        );
        setCollections(relevantCollections);
    };

    const handleCreateCollection = (e: React.FormEvent) => {
        e.preventDefault();

        if (!collectionName.trim() || !selectedClassId || !amountPerChild) {
            toast.error('Please fill in all fields');
            return;
        }

        if (amountPerChild < 1.0) {
            toast.error('Amount per child can\'t be lower than 1.00$');
            return;
        }

        const newCollection: Collection = {
            id: generateId(),
            classId: selectedClassId,
            name: collectionName,
            description: collectionDescription,
            amountPerChild: parseFloat(amountPerChild),
            iban: generateIBAN(),
            createdAt: new Date().toISOString(),
            active: true,
        };

        storage.addCollection(newCollection);
        loadData();

        // Reset form
        setCollectionName('');
        setCollectionDescription('');
        setSelectedClassId('');
        setAmountPerChild('');
        setIsCreateDialogOpen(false);

        toast.success('Collection created successfully!');
    };

    const handleMakePayment = (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedCollection || !selectedChildId || !paymentAmount) {
            toast.error('Please fill in all fields');
            return;
        }

        const amount = parseFloat(paymentAmount);
        if (amount <= 0) {
            toast.error('Amount must be greater than 0');
            return;
        }

        const newPayment: Payment = {
            id: generateId(),
            collectionId: selectedCollection.id,
            childId: selectedChildId,
            paidByParentId: currentParent.id,
            amount,
            createdAt: new Date().toISOString(),
        };

        storage.addPayment(newPayment);
        loadData();

        setSelectedChildId('');
        setPaymentAmount('');
        setIsPaymentDialogOpen(false);

        toast.success('Payment recorded successfully!');
    };

    const copyIban = (iban: string) => {
        navigator.clipboard.writeText(iban);
        setCopiedIban(iban);
        toast.success('IBAN copied!');
        setTimeout(() => setCopiedIban(null), 2000);
    };

    const getClassName = (classId: string) => {
        return allClasses.find(c => c.id === classId)?.name || 'Unknown Class';
    };

    const getChildName = (childId: string) => {
        return children.find(c => c.id === childId)?.name || 'Unknown';
    };

    const getParentName = (parentId: string) => {
        const parents = storage.getParents();
        return parents.find(p => p.id === parentId)?.name || 'Unknown';
    };

    const getCollectionStats = (collection: Collection) => {
        const classChildren = children.filter(c =>
            c.classId === collection.classId && c.approved
        );
        const totalExpected = classChildren.length * collection.amountPerChild;

        const collectionPayments = payments.filter(p => p.collectionId === collection.id);
        const totalPaid = collectionPayments.reduce((sum, p) => sum + p.amount, 0);

        const childrenPaid = new Set(collectionPayments.map(p => p.childId)).size;

        return {
            totalChildren: classChildren.length,
            totalExpected,
            totalPaid,
            childrenPaid,
            progress: totalExpected > 0 ? (totalPaid / totalExpected) * 100 : 0,
        };
    };

    const getChildrenForCollection = (collection: Collection) => {
        return children.filter(c => c.classId === collection.classId && c.approved);
    };

    const getPaymentHistory = (collectionId: string) => {
        return payments
            .filter(p => p.collectionId === collectionId)
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    };

    const isTreasurer = (classId: string) => {
        return myClasses.some(c => c.id === classId);
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h2>Collections</h2>
                    <p className="text-muted-foreground">Create and manage class collections</p>
                </div>
                {myClasses.length > 0 && (
                    <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="w-4 h-4 mr-2"/>
                                Create Collection
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>Create New Collection</DialogTitle>
                                <DialogDescription>
                                    Create a collection for one of your classes
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleCreateCollection} className="space-y-4">
                                <div className="space-y-2">
                                    <Label htmlFor="collectionName">Collection Name</Label>
                                    <Input
                                        id="collectionName"
                                        placeholder="e.g., School Trip, Class Party"
                                        value={collectionName}
                                        onChange={(e) => setCollectionName(e.target.value)}
                                        required
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="description">Description</Label>
                                    <Textarea
                                        id="description"
                                        placeholder="What is this collection for?"
                                        value={collectionDescription}
                                        onChange={(e) => setCollectionDescription(e.target.value)}
                                        rows={3}
                                    />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="class">Select Class</Label>
                                    <Select value={selectedClassId} onValueChange={setSelectedClassId} required>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Choose a class"/>
                                        </SelectTrigger>
                                        <SelectContent>
                                            {myClasses.map((classData) => (
                                                <SelectItem key={classData.id} value={classData.id}>
                                                    {classData.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="amount">Amount Per Child ($)</Label>
                                    <Input
                                        id="amount"
                                        type="number"
                                        step="0.01"
                                        min="0"
                                        placeholder="0.00"
                                        value={amountPerChild}
                                        onChange={(e) => setAmountPerChild(e.target.value)}
                                        required
                                    />
                                </div>
                                <Button type="submit" className="w-full">Create Collection</Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                )}
            </div>

            {collections.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <Wallet className="w-12 h-12 text-muted-foreground mb-4"/>
                        <p className="text-muted-foreground text-center">
                            {myClasses.length === 0
                                ? 'Create a class first to start collections'
                                : 'No collections yet. Create your first collection.'}
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="space-y-6">
                    {collections.map((collection) => {
                        const stats = getCollectionStats(collection);
                        const childrenInClass = getChildrenForCollection(collection);
                        const paymentHistory = getPaymentHistory(collection.id);

                        return (
                            <Card key={collection.id}>
                                <CardHeader className="flex flex-col pt-4 justify-between">
                                    <CardDescription className="flex text-sm justify-between w-full">
                                        <div className="flex gap-4">
                                            <span> Status: Active </span>
                                            <span> Start: 20.06.2025 </span>
                                            <span> Due to: 30.06.2025 </span>
                                            <span> IBAN: PL73 2684 2569 3193 9584 0418 0182 </span>
                                        </div>
                                        <Button variant="outline" className="mb-2">
                                            <Pencil/> Edit
                                        </Button>
                                    </CardDescription>
                                    <div className="flex items-start justify-between w-full">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-2">
                                                <CardTitle>{collection.name}</CardTitle>
                                                {isTreasurer(collection.classId) && (
                                                    <Badge variant="secondary" className="gap-2 py-0 m-0">
                                                        <Crown className="w-3 h-3"/>
                                                        Treasurer
                                                    </Badge>
                                                )}
                                            </div>
                                            <CardDescription className="flex text-base">
                                                Class: {getClassName(collection.classId)}
                                            </CardDescription>
                                            <div className="flex justify-between">
                                                {collection.description && (
                                                    <p className="text-base mt-1 w-2/3">{collection.description}</p>
                                                )}
                                            </div>
                                        </div>
                                        <img src={IMG} alt="Collection Image"/>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-6">


                                    {/* Stats */}
                                    <div className="grid grid-cols-4 gap-4">
                                        <div className="space-y-1">
                                            <p className="text-sm text-muted-foreground">Amount Per Child</p>
                                            <p className="text-2xl">${stats.totalExpected.toFixed(2)}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-sm text-muted-foreground">Available money</p>
                                            <p className="text-2xl text-green-600">${stats.totalExpected.toFixed(2)}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-sm text-muted-foreground">Total Collected</p>
                                            <p className="text-2xl text-green-600">${stats.totalPaid.toFixed(2)}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <p className="text-sm text-muted-foreground">Goal</p>
                                            <p className="text-2xl">${(collection.amountPerChild * stats.totalChildren).toFixed(2)}</p>
                                        </div>
                                    </div>

                                    {/* Progress */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between text-sm">
                                            <span>Collection Progress</span>
                                            <span>{Math.round(stats.progress)}%</span>
                                        </div>
                                        <Progress value={stats.progress}/>
                                    </div>

                                    {/* Functional Buttons */}
                                    <div className="flex justify-between w-full flex-wrap gap-2">
                                        <div className="flex gap-4">
                                            <Button variant="outline" padding="sm">
                                                <ArrowDown/> Deposit
                                            </Button>
                                            <Button variant="outline" padding="sm">
                                                <ArrowUp/> Withdraw
                                            </Button>
                                        </div>
                                        <Button variant="outline" padding="sm">
                                            <Paperclip/> Upload Attachment
                                        </Button>
                                        <Button padding="sm">
                                            <ScrollText/> Generate Report
                                        </Button>
                                        <Button variant="destructive" padding="md">
                                            Close Collection
                                        </Button>
                                    </div>

                                    {/* Tabs */}
                                    <Tabs defaultValue="payments">
                                        <TabsList className="grid w-full grid-cols-2">
                                            <TabsTrigger value="payments">Payment History</TabsTrigger>
                                            <TabsTrigger value="children">Children Status</TabsTrigger>
                                        </TabsList>

                                        <TabsContent value="payments" className="space-y-4">
                                            {!isTreasurer(collection.classId) && (
                                                <Button
                                                    className="w-full"
                                                    onClick={() => {
                                                        setSelectedCollection(collection);
                                                        setPaymentAmount(collection.amountPerChild.toString());
                                                        setIsPaymentDialogOpen(true);
                                                    }}
                                                >
                                                    <DollarSign className="w-4 h-4 mr-2"/>
                                                    Make Payment
                                                </Button>
                                            )}

                                            {paymentHistory.length === 0 ? (
                                                <p className="text-center text-muted-foreground py-8">
                                                    No payments yet
                                                </p>
                                            ) : (
                                                <div className="border rounded-lg">
                                                    <Table>
                                                        <TableHeader>
                                                            <TableRow>
                                                                <TableHead>Child</TableHead>
                                                                <TableHead>Paid By</TableHead>
                                                                <TableHead>Amount</TableHead>
                                                                <TableHead>Date</TableHead>
                                                            </TableRow>
                                                        </TableHeader>
                                                        <TableBody>
                                                            {paymentHistory.map((payment) => (
                                                                <TableRow key={payment.id}>
                                                                    <TableCell>{getChildName(payment.childId)}</TableCell>
                                                                    <TableCell>{getParentName(payment.paidByParentId)}</TableCell>
                                                                    <TableCell>${payment.amount.toFixed(2)}</TableCell>
                                                                    <TableCell>
                                                                        {new Date(payment.createdAt).toLocaleDateString()}
                                                                    </TableCell>
                                                                </TableRow>
                                                            ))}
                                                        </TableBody>
                                                    </Table>
                                                </div>
                                            )}
                                        </TabsContent>

                                        <TabsContent value="children" className="space-y-3">
                                            {childrenInClass.map((child) => {
                                                const childPayments = payments.filter(
                                                    p => p.collectionId === collection.id && p.childId === child.id
                                                );
                                                const totalPaid = childPayments.reduce((sum, p) => sum + p.amount, 0);
                                                const isPaid = totalPaid >= collection.amountPerChild;

                                                return (
                                                    <div
                                                        key={child.id}
                                                        className="flex items-center justify-between p-3 border rounded-lg"
                                                    >
                                                        <div className="flex items-center gap-3">
                                                            <div>
                                                                <p className="font-medium">{child.name}</p>
                                                                <p className="text-sm text-muted-foreground">
                                                                    Parent: {getParentName(child.parentId)}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="font-medium">
                                                                ${totalPaid.toFixed(2)} /
                                                                ${collection.amountPerChild.toFixed(2)}
                                                            </p>
                                                            <Badge variant={isPaid ? 'default' : 'secondary'}
                                                                   className="mt-1">
                                                                {isPaid ? 'Paid' : 'Pending'}
                                                            </Badge>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </TabsContent>
                                    </Tabs>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            )}

            {/* Payment Dialog */}
            <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Make Payment</DialogTitle>
                        <DialogDescription>
                            Record a payment for {selectedCollection?.name}
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleMakePayment} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="child">Select Child</Label>
                            <Select value={selectedChildId} onValueChange={setSelectedChildId} required>
                                <SelectTrigger>
                                    <SelectValue placeholder="Choose a child"/>
                                </SelectTrigger>
                                <SelectContent>
                                    {selectedCollection && getChildrenForCollection(selectedCollection).map((child) => (
                                        <SelectItem key={child.id} value={child.id}>
                                            {child.name}
                                            {child.parentId === currentParent.id && ' (Your child)'}
                                            {child.parentId !== currentParent.id && ` (${getParentName(child.parentId)})`}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="paymentAmount">Amount ($)</Label>
                            <Input
                                id="paymentAmount"
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="0.00"
                                value={paymentAmount}
                                onChange={(e) => setPaymentAmount(e.target.value)}
                                required
                            />
                            {selectedCollection && (
                                <p className="text-sm text-muted-foreground">
                                    Suggested amount: ${selectedCollection.amountPerChild.toFixed(2)}
                                </p>
                            )}
                        </div>
                        <Button type="submit" className="w-full">Record Payment</Button>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
