import React, { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from './ui/table';
import { Progress } from './ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import type { Collection, Parent, ClassRoom as Class, Child, Payment } from '../api/types';
import { apiFetch } from '../api/client';
import {
    getClasses,
    getCollectionsByClassIds,
    createCollection,
    updateCollection,
    closeCollection,
    uploadCollectionImage,
    getStudentsForClass,
    getMyChildren,
    getPaymentsForCollection,
    getWithdrawalsForCollection,
    createPayment,
    createWithdrawal,
    getAllParents,
    deleteCollection,
} from '../api';
import { toast } from 'sonner';
import {
    Plus,
    Wallet,
    Crown,
    ArrowDown,
    ArrowUp,
    Paperclip,
    ScrollText,
    Pencil,
    Lock,
    Trash2,
    AlertTriangle
} from 'lucide-react';
import { generateCollectionPDF } from '../lib/pdf-generator';
import { ReusableAlertDialog } from './ui/reusable-alert-dialog';
import {resolveAvatarUrl} from "../api/image";
import type { CollectionAttachment } from "../api/types";
import { getCollectionAttachments, uploadCollectionAttachment } from "../api";

interface CollectionsPanelProps {
    currentParent: Parent;
    onParentUpdate: (updatedParent: Parent) => void;
}

export function CollectionsPanel({ currentParent, onParentUpdate }: CollectionsPanelProps) {
    const [collections, setCollections] = useState<Collection[]>([]);
    const [myClasses, setMyClasses] = useState<Class[]>([]);
    const [allClasses, setAllClasses] = useState<Class[]>([]);
    const [children, setChildren] = useState<Child[]>([]);
    const [payments, setPayments] = useState<Payment[]>([]);
    const [withdrawals, setWithdrawals] = useState<Payment[]>([]);
    const [parents, setParents] = useState<Parent[]>([]);

    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [selectedCollection, setSelectedCollection] = useState<Collection | null>(null);
    const [collectionToClose, setCollectionToClose] = useState<Collection | null>(null);
    
    // Stan dla usuwania kolekcji
    const [collectionToDelete, setCollectionToDelete] = useState<Collection | null>(null); 
    
    const [collectionName, setCollectionName] = useState('');
    const [collectionDescription, setCollectionDescription] = useState('');
    const [selectedClassId, setSelectedClassId] = useState('');
    const [amountPerChild, setAmountPerChild] = useState('');
    const [collectionToEdit, setCollectionToEdit] = useState<Collection | null>(null);
    const [collectionImage, setCollectionImage] = useState<string | null>(null);

    const [selectedChildId, setSelectedChildId] = useState('');
    const [paymentAmount, setPaymentAmount] = useState('');
    const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
    const [depositType, setDepositType] = useState<'child' | 'collection'>('child');
    const [depositDescription, setDepositDescription] = useState('');

    const [isWithdrawDialogOpen, setIsWithdrawDialogOpen] = useState(false);
    const [withdrawType, setWithdrawType] = useState<'child' | 'collection'>('collection');
    const [withdrawalAmount, setWithdrawalAmount] = useState('');
    const [withdrawalChildId, setWithdrawalChildId] = useState('');
    const [withdrawalDescription, setWithdrawalDescription] = useState('');

    const fileInputRef = useRef<HTMLInputElement>(null);
    const imageInputRef = useRef<HTMLInputElement>(null);
    const [isAttachmentDialogOpen, setIsAttachmentDialogOpen] = useState(false);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [uploadCollection, setUploadCollection] = useState<Collection | null>(null);
    const [attachmentsByCollection, setAttachmentsByCollection] = useState<Record<string, CollectionAttachment[]>>({});

    const IMG = 'https://picsum.photos/300/200';

    useEffect(() => {
        void loadData();
    }, [currentParent]);

    useEffect(() => {
        if (!isCreateDialogOpen && !collectionToEdit) {
            setCollectionName('');
            setCollectionDescription('');
            setSelectedClassId('');
            setAmountPerChild('');
            setCollectionImage(null);
        }
    }, [isCreateDialogOpen, collectionToEdit]);

    const loadData = async () => {
        try {
            const classesRes = await getClasses();

            const treasurerClasses = classesRes.filter((c) => c.treasurerId === currentParent.id);
            setMyClasses(treasurerClasses);

            const myChildren = await getMyChildren(currentParent.id);
            const myChildrenClassIds = [
                ...new Set(
                    myChildren
                        .filter((c) => c.classId && c.approved)
                        .map((c) => c.classId as string),
                ),
            ];

            const relevantClassIds = [
                ...new Set([...treasurerClasses.map((c) => c.id), ...myChildrenClassIds]),
            ];

            setAllClasses(classesRes);

            let collectionsRes: Collection[] = [];
            if (relevantClassIds.length > 0) {
                collectionsRes = await getCollectionsByClassIds(relevantClassIds);
            }
            setCollections(collectionsRes);

            const attachmentsArrays = await Promise.all(
                collectionsRes.map((col) => getCollectionAttachments(col.id).catch(() => [])),
            );

            const map: Record<string, CollectionAttachment[]> = {};
            collectionsRes.forEach((col, idx) => {
                map[col.id] = attachmentsArrays[idx] as CollectionAttachment[];
            });
            setAttachmentsByCollection(map);

            const uniqueClassIdsFromCollections = [...new Set(collectionsRes.map((c) => c.classId))];
            const childrenArrays = await Promise.all(
                uniqueClassIdsFromCollections.map((classId) => getStudentsForClass(classId)),
            );
            const allClassChildren = childrenArrays.flat();
            setChildren(allClassChildren);

            const paymentsArrays = await Promise.all(
                collectionsRes.map((col) => getPaymentsForCollection(col.id)),
            );
            setPayments(paymentsArrays.flat());

            const withdrawalsArrays = await Promise.all(
                collectionsRes.map((col) => getWithdrawalsForCollection(col.id)),
            );
            setWithdrawals(withdrawalsArrays.flat());

            const parentsRes = await getAllParents();
            setParents(parentsRes);
        } catch (err: any) {
            console.error(err);
            toast.error(err?.message || 'Failed to load collections data');
        }
    };

    const handleDeleteCollection = async () => {
        if (!collectionToDelete) return;

        try {
            await deleteCollection(collectionToDelete.id);
            // Po pomyślnym usunięciu (backend zwrócił pieniądze i usunął rekord)
            // musimy odświeżyć stan rodzica, bo mógł dostać zwrot kasy na saldo
            const updatedParent = await apiFetch<Parent>("/auth/me");
            onParentUpdate(updatedParent);
            
            await loadData();
            toast.success(`Collection "${collectionToDelete.name}" has been deleted and funds refunded.`);
        } catch (err: any) {
            console.error(err);
            // Wyświetlamy błąd z backendu (np. "Cannot close collection, not enough money...")
            toast.error(err?.message || 'Failed to delete collection');
        } finally {
            setCollectionToDelete(null);
        }
    };

    const handleEditClick = (collection: Collection) => {
        setCollectionToEdit(collection);
        setCollectionName(collection.name);
        setCollectionDescription(collection.description);
        setSelectedClassId(collection.classId);
        setAmountPerChild(collection.amountPerChild.toString());
        setCollectionImage(collection.image ?? null);
        setIsCreateDialogOpen(true);
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setCollectionImage(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleSaveCollection = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!collectionName.trim() || !selectedClassId || !amountPerChild) {
            toast.error('Please fill in all fields');
            return;
        }

        const amount = parseFloat(amountPerChild);
        if (Number.isNaN(amount) || amount < 1.0) {
            toast.error("Amount per child can't be lower than 1.00$");
            return;
        }

        try {
            if (collectionToEdit) {
                await updateCollection(collectionToEdit.id, {
                    name: collectionName,
                    description: collectionDescription,
                    classId: selectedClassId,
                    amountPerChild: amount,
                });

                if (collectionImage && collectionImage !== collectionToEdit.image) {
                    await uploadCollectionImage(collectionToEdit.id, collectionImage);
                }

                toast.success(`Collection "${collectionName}" updated successfully!`);
            } else {
                const created = await createCollection({
                    classId: selectedClassId,
                    name: collectionName,
                    description: collectionDescription,
                    amountPerChild: amount,
                });

                if (collectionImage) {
                    await uploadCollectionImage(created.id, collectionImage);
                }

                toast.success('Collection created successfully! You are now the treasurer.');
            }

            await loadData();

            setCollectionName('');
            setCollectionDescription('');
            setSelectedClassId('');
            setAmountPerChild('');
            setCollectionToEdit(null);
            setCollectionImage(null);
            setIsCreateDialogOpen(false);
        } catch (err: any) {
            console.error(err);
            toast.error(err?.message || 'Failed to save collection');
        }
    };

    const handleAttachmentClick = (collection: Collection) => {
        setUploadCollection(collection);
        setSelectedFile(null);
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setSelectedFile(file);
            setIsAttachmentDialogOpen(true);
        }
    };

    const handleAttachmentUpload = async () => {
        if (!selectedFile || !uploadCollection) return;

        try {
            await uploadCollectionAttachment(uploadCollection.id, selectedFile);

            toast.success(`File ${selectedFile.name} uploaded successfully!`);

            setSelectedFile(null);
            setUploadCollection(null);
            setIsAttachmentDialogOpen(false);
            if (fileInputRef.current) fileInputRef.current.value = "";

            await loadData(); // odśwież listę
        } catch (e: any) {
            console.error(e);
            toast.error(e?.message || "Upload failed");
        }
    };

    const handleMakePayment = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedCollection) {
            toast.error('No collection selected');
            return;
        }

        if (isCollectionBlocked(selectedCollection)) {
            toast.error('This collection is blocked. Payments are disabled.');
            return;
        }

        if (!paymentAmount) {
            toast.error('Please fill in all required fields');
            return;
        }

        const amount = parseFloat(paymentAmount);
        if (Number.isNaN(amount) || amount <= 0) {
            toast.error('Amount must be greater than 0');
            return;
        }

        let childId: string | undefined;

        if (depositType === 'child') {
            if (!selectedChildId) {
                toast.error('Please select a child');
                return;
            }
            childId = selectedChildId;
        }

        try {
            await createPayment({
                collectionId: selectedCollection.id,
                amount,
                childId: depositType === 'child' ? childId : undefined,
                description: depositType === 'collection' ? depositDescription : undefined,
                paidByParentId: currentParent.id,
            });
            const updatedParent = await apiFetch<Parent>("/auth/me");
            onParentUpdate(updatedParent);
            await loadData();

            setSelectedChildId('');
            setPaymentAmount(selectedCollection.amountPerChild.toString());
            setDepositType('child');
            setDepositDescription('');
            setIsPaymentDialogOpen(false);

            toast.success('Payment recorded successfully!');
        } catch (err: any) {
            console.error(err);
            toast.error(err?.message || 'Failed to record payment');
        }
    };

    const handleMakeWithdrawal = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!selectedCollection) {
            toast.error('No collection selected');
            return;
        }

        if (isCollectionBlocked(selectedCollection)) {
            toast.error('This collection is blocked. Withdrawals are disabled.');
            return;
        }

        if (!withdrawalAmount) {
            toast.error('Please fill in all required fields');
            return;
        }

        const amount = parseFloat(withdrawalAmount);
        if (Number.isNaN(amount) || amount <= 0) {
            toast.error('Amount must be greater than 0');
            return;
        }

        if (withdrawType === 'collection' && !isTreasurer(selectedCollection.classId)) {
            toast.error('Only the treasurer can make general withdrawals.');
            return;
        }

        if (withdrawType === 'child' && !withdrawalChildId) {
            toast.error('Please select a child');
            return;
        }

        try {
            await createWithdrawal({
                collectionId: selectedCollection.id,
                amount,
                childId: withdrawType === 'child' ? withdrawalChildId : undefined,
                description: withdrawalDescription,
                madeByParentId: currentParent.id,
            });
            const updatedParent = await apiFetch<Parent>("/auth/me");
            onParentUpdate(updatedParent);
            await loadData();

            setWithdrawalChildId('');
            setWithdrawalAmount('');
            setWithdrawalDescription('');
            setWithdrawType('collection');
            setIsWithdrawDialogOpen(false);

            toast.success('Withdrawal recorded successfully!');
        } catch (err: any) {
            console.error(err);
            toast.error(err?.message || 'Failed to record withdrawal');
        }
    };

    const handleCloseCollection = async () => {
        if (!collectionToClose) return;

        try {
            await closeCollection(collectionToClose.id);
            await loadData();
            toast.success(`Collection "${collectionToClose.name}" has been closed.`);
        } catch (err: any) {
            console.error(err);
            toast.error(err?.message || 'Failed to close collection');
        } finally {
            setCollectionToClose(null);
        }
    };

    const getClassName = (classId: string) => {
        return allClasses.find((c) => c.id === classId)?.name || 'Class Deleted';
    };

    const getChildName = (childId?: string) => {
        if (!childId) return '-';
        return children.find((c) => c.id === childId)?.name || 'Unknown';
    };

    const getParentName = (parentId: string) => {
        if (parentId === currentParent.id) return currentParent.name;
        return parents.find((p) => p.id === parentId)?.name || 'Unknown';
    };

    const getCollectionStats = (collection: Collection) => {
        const classChildren = children.filter(
            (c) => c.classId === collection.classId && c.approved,
        );
        const totalChildren = classChildren.length;
        const totalExpected = totalChildren * collection.amountPerChild;

        const collectionPayments = payments.filter((p) => p.collectionId === collection.id && !p.madeByParentId && p.childId);

        const totalPaid = collectionPayments.reduce((sum, p) => sum + p.amount, 0);

        const collectionWithdrawals = withdrawals.filter((w) => w.collectionId === collection.id);
        const totalWithdrawn = collectionWithdrawals.reduce((sum, w) => sum + w.amount, 0);

        const available = totalPaid - totalWithdrawn;

        return {
            totalChildren,
            totalExpected,
            totalPaid,
            totalWithdrawn,
            available,
            progress: totalExpected > 0 ? (totalPaid / totalExpected) * 100 : 0,
        };
    };

    const getChildrenForCollection = (collection: Collection) => {
        return children.filter((c) => c.classId === collection.classId && c.approved);
    };

    const getPaymentHistory = (collectionId: string) => {
        return payments
            .filter((p) => p.collectionId === collectionId)
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    };

    const isTreasurer = (classId: string) => {
        return myClasses.some((c) => c.id === classId);
    };

    const isCollectionBlocked = (collection: Collection) => {
        return Boolean(collection.isBlocked);
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h2>Collections</h2>
                    <p className="text-muted-foreground">Create and manage class collections</p>
                </div>
                {myClasses.length > 0 && (
                    <Dialog
                        open={isCreateDialogOpen || !!collectionToEdit}
                        onOpenChange={(open) => {
                            if (!open) {
                                setCollectionToEdit(null);
                            }
                            setIsCreateDialogOpen(open);
                        }}
                    >
                        <DialogTrigger asChild>
                            <Button>
                                <Plus className="w-4 h-4 mr-2" />
                                Create Collection
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>
                                    {collectionToEdit ? 'Edit Collection' : 'Create New Collection'}
                                </DialogTitle>
                                <DialogDescription>
                                    {collectionToEdit
                                        ? `Editing collection: ${collectionToEdit.name}`
                                        : 'Create a collection for one of your classes'}
                                </DialogDescription>
                            </DialogHeader>
                            <form onSubmit={handleSaveCollection} className="space-y-4">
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
                                    <Select
                                        value={selectedClassId}
                                        onValueChange={setSelectedClassId}
                                        required
                                    >
                                        <SelectTrigger>
                                            <SelectValue placeholder="Choose a class" />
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
                                <div className="space-y-2">
                                    <Label>Collection Image</Label>
                                    <div className="flex flex-col items-center gap-3">
                                        {collectionImage && (
                                            <img
                                                src={resolveAvatarUrl(collectionImage) || IMG}
                                                alt="Collection Preview"
                                                className="w-full h-32 object-cover rounded-lg border"
                                            />
                                        )}

                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => imageInputRef.current?.click()}
                                            className="w-full"
                                        >
                                            {collectionImage ? 'Change Image' : 'Upload Image'}
                                        </Button>

                                        {collectionImage && collectionToEdit && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                onClick={() => setCollectionImage(null)}
                                                className="text-destructive"
                                            >
                                                Remove Image
                                            </Button>
                                        )}
                                    </div>
                                </div>

                                <Button type="submit" className="w-full">
                                    {collectionToEdit ? 'Save Changes' : 'Create Collection'}
                                </Button>
                            </form>
                        </DialogContent>
                    </Dialog>
                )}
            </div>

            {collections.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <Wallet className="w-12 h-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground text-center">
                            {myClasses.length === 0
                                ? 'Create a class first to start collections'
                                : 'No collections yet. Create your first collection.'}
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <Tabs defaultValue="active">
                    <TabsList className="grid w-full grid-cols-2 lg:w-96">
                        <TabsTrigger value="active">Active Collections</TabsTrigger>
                        <TabsTrigger value="closed">Closed Collections</TabsTrigger>
                    </TabsList>

                    {/* ACTIVE COLLECTIONS */}
                    <TabsContent value="active" className="space-y-6">
                        {collections.filter((c) => c.active).length === 0 ? (
                            <Card>
                                <CardContent className="flex flex-col items-center justify-center py-12">
                                    <Wallet className="w-12 h-12 text-muted-foreground mb-4" />
                                    <p className="text-muted-foreground text-center">
                                        No active collections currently.
                                    </p>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="space-y-6">
                                {collections
                                    .filter((c) => c.active)
                                    .map((collection) => {
                                        const stats = getCollectionStats(collection);
                                        const childrenInClass = getChildrenForCollection(collection);
                                        const paymentHistory = getPaymentHistory(collection.id);
                                        const attachments = attachmentsByCollection[collection.id] ?? [];

                                        return (
                                            <Card key={collection.id}>
                                                <CardHeader className="flex flex-col pt-4 justify-between">
                                                    <CardDescription className="flex text-sm justify-between w-full">
                                                        <div className="flex gap-4 flex-wrap">
                                                            <span>Status: Active</span>
                                                            <span>IBAN: {collection.iban}</span>
                                                        </div>
                                                        {isTreasurer(collection.classId) &&
                                                            !isCollectionBlocked(collection) && (
                                                                <>
                                                                    {collection.active && !isCollectionBlocked(collection) && (
                                                                        <Button
                                                                            variant="secondary"
                                                                            onClick={() => setCollectionToClose(collection)}
                                                                        >
                                                                            Close Collection
                                                                        </Button>
                                                                    )}
                                                                    
                                                                    {/* Przycisk Delete Collection */}
                                                                    <Button
                                                                        variant="destructive"
                                                                        size="icon"
                                                                        onClick={() => {
                                                                            setCollectionToDelete(collection);
                                                                        }}
                                                                        title="Delete Collection (Refunds funds)"
                                                                    >
                                                                        <Trash2 className="h-4 w-4" />
                                                                    </Button>
                                                                </>
                                                            )}
                                                    </CardDescription>
                                                    <div className="flex items-start justify-between w-full gap-4">
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2">
                                                                <div className="flex items-center gap-2">
                                                                    <CardTitle>{collection.name}</CardTitle>

                                                                    {isCollectionBlocked(collection) && (
                                                                        <Badge variant="destructive" className="gap-1">
                                                                            <Lock className="w-3 h-3" /> Blocked
                                                                        </Badge>
                                                                    )}

                                                                    {isTreasurer(collection.classId) && (
                                                                        <Badge variant="secondary" className="gap-2 py-0 m-0">
                                                                            <Crown className="w-3 h-3" />
                                                                            Treasurer
                                                                        </Badge>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <CardDescription className="flex text-base">
                                                                Class: {getClassName(collection.classId)}
                                                            </CardDescription>
                                                            <div className="flex justify-between">
                                                                {collection.description && (
                                                                    <p className="text-base mt-1 w-2/3">
                                                                        {collection.description}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <img
                                                            src={resolveAvatarUrl(collection.image) || IMG}
                                                            alt="Collection Image"
                                                            className="w-48 h-32 object-cover rounded-lg"
                                                        />
                                                    </div>
                                                </CardHeader>
                                                <CardContent className="space-y-6">
                                                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                                                        <div className="space-y-1">
                                                            <p className="text-sm text-muted-foreground">Amount Per Child</p>
                                                            <p className="text-2xl">
                                                                ${collection.amountPerChild.toFixed(2)}
                                                            </p>
                                                        </div>
                                                        <div className="space-y-1">
                                                            <p className="text-sm text-muted-foreground">Available money</p>
                                                            <p className="text-2xl text-green-600">
                                                                ${stats.available.toFixed(2)}
                                                            </p>
                                                        </div>
                                                        <div className="space-y-1">
                                                            <p className="text-sm text-muted-foreground">Total Collected</p>
                                                            <p className="text-2xl text-green-600">
                                                                ${stats.totalPaid.toFixed(2)}
                                                            </p>
                                                        </div>
                                                        <div className="space-y-1">
                                                            <p className="text-sm text-muted-foreground">Goal</p>
                                                            <p className="text-2xl">
                                                                ${stats.totalExpected.toFixed(2)}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <div className="flex items-center justify-between text-sm">
                                                            <span>Collection Progress</span>
                                                            <span>{Math.round(stats.progress)}%</span>
                                                        </div>
                                                        <Progress value={stats.progress} />
                                                    </div>

                                                    <div className="flex justify-between w-full flex-wrap gap-2">
                                                        <div className="flex gap-4">
                                                            <Button
                                                                variant="outline"
                                                                disabled={isCollectionBlocked(collection)}
                                                                onClick={() => {
                                                                    if (isCollectionBlocked(collection)) return;
                                                                    setSelectedCollection(collection);
                                                                    setPaymentAmount(
                                                                        collection.amountPerChild.toString(),
                                                                    );
                                                                    setDepositType('child');
                                                                    setDepositDescription('');
                                                                    setIsPaymentDialogOpen(true);
                                                                }}
                                                            >
                                                                <ArrowDown className="mr-2 h-4 w-4" /> Deposit
                                                            </Button>
                                                            {isTreasurer(collection.classId) && (
                                                                <Button
                                                                    variant="outline"
                                                                    disabled={isCollectionBlocked(collection)}
                                                                    onClick={() => {
                                                                        if (isCollectionBlocked(collection)) return;
                                                                        setSelectedCollection(collection);
                                                                        setWithdrawalAmount('');
                                                                        setWithdrawType('collection');
                                                                        setWithdrawalDescription('');
                                                                        setIsWithdrawDialogOpen(true);
                                                                    }}
                                                                >
                                                                    <ArrowUp className="mr-2 h-4 w-4" /> Withdraw
                                                                </Button>
                                                            )}
                                                        </div>
                                                        {isTreasurer(collection.classId) && (
                                                            <Button
                                                                variant="outline"
                                                                disabled={isCollectionBlocked(collection)}
                                                                onClick={() => {
                                                                    if (isCollectionBlocked(collection)) return;
                                                                    handleAttachmentClick(collection);
                                                                }}
                                                            >
                                                                <Paperclip className="mr-2 h-4 w-4" /> Upload Attachment
                                                            </Button>
                                                        )}
                                                        <Button
                                                            onClick={() =>
                                                                generateCollectionPDF(
                                                                    collection,
                                                                    payments.filter(
                                                                        (p) => p.collectionId === collection.id,
                                                                    ),
                                                                    childrenInClass,
                                                                )
                                                            }
                                                        >
                                                            <ScrollText className="mr-2 h-4 w-4" /> Generate Report
                                                        </Button>

                                                        {isTreasurer(collection.classId) &&
                                                            collection.active &&
                                                            !isCollectionBlocked(collection) && (
                                                                <Button
                                                                    variant="outline"
                                                                    onClick={() => handleEditClick(collection)}
                                                                >
                                                                    <Pencil className="mr-2 h-4 w-4" /> Edit
                                                                </Button>
                                                            )}
                                                    </div>

                                                    <Tabs defaultValue="payments">
                                                        <TabsList className="grid w-full grid-cols-3 gap-1">
                                                            <TabsTrigger value="payments">Payment History</TabsTrigger>
                                                            <TabsTrigger value="children">Children Status</TabsTrigger>
                                                            <TabsTrigger value="attachments">Attachments</TabsTrigger>
                                                        </TabsList>
                                                        <TabsContent value="payments" className="space-y-4">
                                                            {paymentHistory.length === 0 ? (
                                                                <p className="text-center text-muted-foreground py-8">
                                                                    No payments yet
                                                                </p>
                                                            ) : (
                                                                <div className="space-y-4 border rounded-lg p-4">
                                                                    {paymentHistory
                                                                        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                                                                        .map((payment) => {
                                                                            const isDeposit = !payment.madeByParentId;
                                                                            const amountText = `${isDeposit ? '+' : '-'} $${payment.amount.toFixed(2)}`;
                                                                            const amountColor = isDeposit ? 'text-green-600' : 'text-red-600';
                                                                            const parentName = !isDeposit ? getParentName(payment.madeByParentId) : getParentName(payment.paidByParentId);

                                                                            return (
                                                                                <div
                                                                                    key={payment.id}
                                                                                    className="flex justify-between items-start border-b pb-3 last:border-b-0 last:pb-0"
                                                                                >
                                                                                    <div className="flex flex-col pr-4">
                                                                                        <p className="text-sm text-muted-foreground">
                                                                                            {new Date(payment.createdAt).toLocaleDateString()}
                                                                                        </p>
                                                                                        <p className="mt-1">
                                                                                            <span className="font-semibold">{parentName}</span>
                                                                                            {isDeposit
                                                                                                ? ` deposited funds `
                                                                                                : ` withdrew funds `
                                                                                            }
                                                                                            {payment.childId ? (
                                                                                                <>
                                                                                                    for <span className="font-semibold">{getChildName(payment.childId)}</span>
                                                                                                </>
                                                                                            ) : (
                                                                                                `from the general fund`
                                                                                            )}
                                                                                        </p>

                                                                                        {payment.description && (
                                                                                            <p className="text-xs text-gray-500 mt-1 italic">
                                                                                                "{payment.description}"
                                                                                            </p>
                                                                                        )}
                                                                                    </div>

                                                                                    <div className={`text-lg font-bold ${amountColor} flex-shrink-0`}>
                                                                                        {amountText}
                                                                                    </div>
                                                                                </div>
                                                                            );
                                                                        })}
                                                                </div>
                                                            )}
                                                        </TabsContent>
                                                        <TabsContent value="children" className="space-y-3">
                                                            {childrenInClass.map((child) => {
                                                                const childPayments = payments.filter(
                                                                    (p) =>
                                                                        p.collectionId === collection.id &&
                                                                        p.childId === child.id,
                                                                );
                                                                const totalPaid = childPayments.reduce(
                                                                    (sum, p) => sum + p.amount,
                                                                    0,
                                                                );
                                                                const isPaid =
                                                                    totalPaid >= collection.amountPerChild;

                                                                return (
                                                                    <div
                                                                        key={child.id}
                                                                        className="flex items-center justify-between p-3 border rounded-lg"
                                                                    >
                                                                        <div>
                                                                            <p className="font-medium">{child.name}</p>
                                                                            <p className="text-sm text-muted-foreground">
                                                                                Parent: {getParentName(child.parentId)}
                                                                            </p>
                                                                        </div>
                                                                        <div className="text-right">
                                                                            <p className="font-medium">
                                                                                ${totalPaid.toFixed(2)} / $
                                                                                {collection.amountPerChild.toFixed(2)}
                                                                            </p>
                                                                            <Badge
                                                                                variant={isPaid ? 'default' : 'secondary'}
                                                                                className="mt-1"
                                                                            >
                                                                                {isPaid ? 'Paid' : 'Pending'}
                                                                            </Badge>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                        </TabsContent>
                                                        <TabsContent value="attachments" className="space-y-4">
                                                            {attachments.length === 0 ? (
                                                                <p className="text-center text-muted-foreground py-8">
                                                                    No attachments found
                                                                </p>
                                                            ) : (
                                                                <div className="border rounded-lg overflow-hidden">
                                                                    <Table>
                                                                        <TableHeader>
                                                                            <TableRow>
                                                                                <TableHead>Attachment</TableHead>
                                                                                <TableHead>Type</TableHead>
                                                                                <TableHead>Size</TableHead>
                                                                                <TableHead>Open</TableHead>
                                                                            </TableRow>
                                                                        </TableHeader>
                                                                        <TableBody>
                                                                            {attachments.map((a) => (
                                                                                <TableRow key={a.id}>
                                                                                    <TableCell className="font-medium">{a.filename}</TableCell>
                                                                                    <TableCell>{a.contentType || "-"}</TableCell>
                                                                                    <TableCell>{(a.size / 1024).toFixed(2)} KB</TableCell>
                                                                                    <TableCell>
                                                                                        <a
                                                                                            className="underline"
                                                                                            href={resolveAvatarUrl(a.url)}
                                                                                            target="_blank"
                                                                                            rel="noreferrer"
                                                                                        >
                                                                                            Open
                                                                                        </a>
                                                                                    </TableCell>
                                                                                </TableRow>
                                                                            ))}
                                                                        </TableBody>
                                                                    </Table>
                                                                </div>
                                                            )}
                                                        </TabsContent>
                                                    </Tabs>
                                                </CardContent>
                                            </Card>
                                        );
                                    })}
                            </div>
                        )}
                    </TabsContent>

                    {/* CLOSED COLLECTIONS */}
                    <TabsContent value="closed" className="space-y-6">
                        {collections.filter((c) => !c.active).length === 0 ? (
                            <Card>
                                <CardContent className="flex flex-col items-center justify-center py-12">
                                    <ScrollText className="w-12 h-12 text-muted-foreground mb-4" />
                                    <p className="text-muted-foreground text-center">
                                        No collections have been closed yet.
                                    </p>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="space-y-6">
                                {collections
                                    .filter((c) => !c.active)
                                    .map((collection) => {
                                        const stats = getCollectionStats(collection);
                                        const childrenInClass = getChildrenForCollection(collection);
                                        const paymentHistory = getPaymentHistory(collection.id);
                                        const attachments = attachmentsByCollection[collection.id] ?? [];

                                        return (
                                            <Card key={collection.id}>
                                                <CardHeader className="flex flex-col pt-4 justify-between opacity-60">
                                                    <CardDescription className="flex text-sm justify-between w-full">
                                                        <div className="flex gap-4 flex-wrap">
                                                            <span>Status: Closed</span>
                                                            <span>IBAN: {collection.iban}</span>
                                                        </div>
                                                        <Badge variant="destructive" className="py-2 px-4">
                                                            Collection Closed
                                                        </Badge>
                                                    </CardDescription>
                                                    <div className="flex items-start justify-between w-full gap-4">
                                                        <div className="flex-1">
                                                            <div className="flex items-center gap-2">
                                                                <CardTitle>{collection.name}</CardTitle>
                                                                {isTreasurer(collection.classId) && (
                                                                    <Badge variant="secondary" className="gap-2 py-0 m-0">
                                                                        <Crown className="w-3 h-3" />
                                                                        Treasurer
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                            <CardDescription className="flex text-base">
                                                                Class: {getClassName(collection.classId) == "Unknown Class" ? "Class deleted" : getClassName(collection.classId)}
                                                            </CardDescription>
                                                            <div className="flex justify-between">
                                                                {collection.description && (
                                                                    <p className="text-base mt-1 w-2/3">
                                                                        {collection.description}
                                                                    </p>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <img
                                                            src={resolveAvatarUrl(collection.image) || IMG}
                                                            alt="Collection Image"
                                                            className="w-48 h-32 object-cover rounded-lg"
                                                        />
                                                    </div>
                                                </CardHeader>
                                                <CardContent className="space-y-6 opacity-60">
                                                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
                                                        <div className="space-y-1">
                                                            <p className="text-sm text-muted-foreground">
                                                                Amount Per Child
                                                            </p>
                                                            <p className="text-2xl">
                                                                ${collection.amountPerChild.toFixed(2)}
                                                            </p>
                                                        </div>
                                                        <div className="space-y-1">
                                                            <p className="text-sm text-muted-foreground">
                                                                Available money
                                                            </p>
                                                            <p className="text-2xl text-green-600">
                                                                ${stats.available.toFixed(2)}
                                                            </p>
                                                        </div>
                                                        <div className="space-y-1">
                                                            <p className="text-sm text-muted-foreground">
                                                                Total Collected
                                                            </p>
                                                            <p className="text-2xl text-green-600">
                                                                ${stats.totalPaid.toFixed(2)}
                                                            </p>
                                                        </div>
                                                        <div className="space-y-1">
                                                            <p className="text-sm text-muted-foreground">Goal</p>
                                                            <p className="text-2xl">
                                                                ${stats.totalExpected.toFixed(2)}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="space-y-2">
                                                        <div className="flex items-center justify-between text-sm">
                                                            <span>Collection Progress</span>
                                                            <span>{Math.round(stats.progress)}%</span>
                                                        </div>
                                                        <Progress value={stats.progress} />
                                                    </div>

                                                    <div className="flex justify-between w-full flex-wrap gap-2">
                                                        <Button
                                                            onClick={() =>
                                                                generateCollectionPDF(
                                                                    collection,
                                                                    payments.filter(
                                                                        (p) => p.collectionId === collection.id,
                                                                    ),
                                                                    childrenInClass,
                                                                )
                                                            }
                                                        >
                                                            <ScrollText className="mr-2 h-4 w-4" /> Generate Report
                                                        </Button>
                                                    </div>

                                                    <Tabs defaultValue="payments">
                                                        <TabsList className="grid w-full grid-cols-3 gap-1">
                                                            <TabsTrigger value="payments">Payment History</TabsTrigger>
                                                            <TabsTrigger value="children">Children Status</TabsTrigger>
                                                            <TabsTrigger value="attachments">Attachments</TabsTrigger>
                                                        </TabsList>
                                                        <TabsContent value="payments" className="space-y-4">
                                                            {paymentHistory.length === 0 ? (
                                                                <p className="text-center text-muted-foreground py-8">
                                                                    No payments yet
                                                                </p>
                                                            ) : (
                                                                <div className="space-y-4 border rounded-lg p-4">
                                                                    {paymentHistory
                                                                        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
                                                                        .map((payment) => {
                                                                            const isDeposit = !payment.madeByParentId;
                                                                            const amountText = `${isDeposit ? '+' : '-'} $${payment.amount.toFixed(2)}`;
                                                                            const amountColor = isDeposit ? 'text-green-600' : 'text-red-600';
                                                                            const parentName = !isDeposit ? getParentName(payment.madeByParentId) : getParentName(payment.paidByParentId);

                                                                            return (
                                                                                <div
                                                                                    key={payment.id}
                                                                                    className="flex justify-between items-start border-b pb-3 last:border-b-0 last:pb-0"
                                                                                >
                                                                                    <div className="flex flex-col pr-4">
                                                                                        <p className="text-sm text-muted-foreground">
                                                                                            {new Date(payment.createdAt).toLocaleDateString()}
                                                                                        </p>
                                                                                        <p className="mt-1">
                                                                                            <span className="font-semibold">{parentName}</span>
                                                                                            {isDeposit
                                                                                                ? ` deposited funds `
                                                                                                : ` withdrew funds `
                                                                                            }
                                                                                            {payment.childId ? (
                                                                                                <>
                                                                                                    for <span className="font-semibold">{getChildName(payment.childId)}</span>
                                                                                                </>
                                                                                            ) : (
                                                                                                `from the general fund`
                                                                                            )}
                                                                                        </p>

                                                                                        {payment.description && (
                                                                                            <p className="text-xs text-gray-500 mt-1 italic">
                                                                                                "{payment.description}"
                                                                                            </p>
                                                                                        )}
                                                                                    </div>

                                                                                    <div className={`text-lg font-bold ${amountColor} flex-shrink-0`}>
                                                                                        {amountText}
                                                                                    </div>
                                                                                </div>
                                                                            );
                                                                        })}
                                                                </div>
                                                            )}
                                                        </TabsContent>
                                                        <TabsContent value="children" className="space-y-3">
                                                            {childrenInClass.map((child) => {
                                                                const childPayments = payments.filter(
                                                                    (p) =>
                                                                        p.collectionId === collection.id &&
                                                                        p.childId === child.id,
                                                                );
                                                                const totalPaid = childPayments.reduce(
                                                                    (sum, p) => sum + p.amount,
                                                                    0,
                                                                );
                                                                const isPaid =
                                                                    totalPaid >= collection.amountPerChild;

                                                                return (
                                                                    <div
                                                                        key={child.id}
                                                                        className="flex items-center justify-between p-3 border rounded-lg"
                                                                    >
                                                                        <div>
                                                                            <p className="font-medium">{child.name}</p>
                                                                            <p className="text-sm text-muted-foreground">
                                                                                Parent: {getParentName(child.parentId)}
                                                                            </p>
                                                                        </div>
                                                                        <div className="text-right">
                                                                            <p className="font-medium">
                                                                                ${totalPaid.toFixed(2)} / $
                                                                                {collection.amountPerChild.toFixed(2)}
                                                                            </p>
                                                                            <Badge
                                                                                variant={isPaid ? 'default' : 'secondary'}
                                                                                className="mt-1"
                                                                            >
                                                                                {isPaid ? 'Paid' : 'Pending'}
                                                                            </Badge>
                                                                        </div>
                                                                    </div>
                                                                );
                                                            })}
                                                        </TabsContent>
                                                        <TabsContent value="attachments" className="space-y-4">
                                                            {attachments.length === 0 ? (
                                                                <p className="text-center text-muted-foreground py-8">
                                                                    No attachments found
                                                                </p>
                                                            ) : (
                                                                <div className="border rounded-lg overflow-hidden">
                                                                    <Table>
                                                                        <TableHeader>
                                                                            <TableRow>
                                                                                <TableHead>Attachment</TableHead>
                                                                                <TableHead>Size</TableHead>
                                                                                <TableHead>Download</TableHead>
                                                                            </TableRow>
                                                                        </TableHeader>
                                                                        <TableBody>
                                                                            {attachments.map((payment: any) => (
                                                                                <TableRow key={payment.id}>
                                                                                    <TableCell>
                                                                                        {"Attachment Name"}
                                                                                    </TableCell>
                                                                                    <TableCell>
                                                                                        {"Attachment Size"}
                                                                                    </TableCell>
                                                                                    <TableCell>
                                                                                        Download
                                                                                    </TableCell>
                                                                                </TableRow>
                                                                            ))}
                                                                        </TableBody>
                                                                    </Table>
                                                                </div>
                                                            )}
                                                        </TabsContent>
                                                    </Tabs>
                                                </CardContent>
                                            </Card>
                                        );
                                    })}
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            )}

            {/* Payment Dialog */}
            <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Deposit</DialogTitle>
                        <DialogDescription>
                            Pay for child or deposit for collection
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleMakePayment} className="space-y-4">
                        <div className="flex justify-center bg-gray-100 rounded-lg p-1">
                            <Button
                                type="button"
                                variant={depositType === 'child' ? 'default' : 'ghost'}
                                onClick={() => setDepositType('child')}
                                className="flex-1"
                            >
                                Pay for child
                            </Button>
                            <Button
                                type="button"
                                variant={depositType === 'collection' ? 'default' : 'ghost'}
                                onClick={() => setDepositType('collection')}
                                className="flex-1"
                            >
                                Deposit
                            </Button>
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
                            {selectedCollection && depositType === 'child' && (
                                <p className="text-sm text-muted-foreground">
                                    Suggested amount: $
                                    {selectedCollection.amountPerChild.toFixed(2)}
                                </p>
                            )}
                        </div>

                        {depositType === 'collection' && (
                            <div className="space-y-2">
                                <Label htmlFor="depositDescription">Description</Label>
                                <Textarea
                                    id="depositDescription"
                                    placeholder="e.g., Transfer from a school event, general funding."
                                    value={depositDescription}
                                    onChange={(e) => setDepositDescription(e.target.value)}
                                    rows={2}
                                />
                            </div>
                        )}

                        {depositType === 'child' && selectedCollection && (
                            <div className="space-y-2">
                                <Label htmlFor="child">Child</Label>
                                <Select
                                    value={selectedChildId}
                                    onValueChange={setSelectedChildId}
                                    required={depositType === 'child'}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Choose a child" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {getChildrenForCollection(selectedCollection).map((child) => (
                                            <SelectItem key={child.id} value={child.id}>
                                                {child.name}
                                                {child.parentId === currentParent.id
                                                    ? ' (Your child)'
                                                    : ` (${getParentName(child.parentId)})`}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        <Button type="submit" className="w-full">
                            Deposit
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Withdraw Dialog */}
            <Dialog open={isWithdrawDialogOpen} onOpenChange={setIsWithdrawDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Withdrawal</DialogTitle>
                        <DialogDescription>
                            Withdraw money for child or general withdrawal from collection
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleMakeWithdrawal} className="space-y-4">
                        <div className="flex justify-center bg-gray-100 rounded-lg p-1">
                            <Button
                                type="button"
                                variant={withdrawType === 'child' ? 'default' : 'ghost'}
                                onClick={() => setWithdrawType('child')}
                                className="flex-1"
                            >
                                Withdraw for child
                            </Button>
                            <Button
                                type="button"
                                variant={withdrawType === 'collection' ? 'default' : 'ghost'}
                                onClick={() => setWithdrawType('collection')}
                                className="flex-1"
                            >
                                General Withdrawal
                            </Button>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="withdrawalAmount">Amount ($)</Label>
                            <Input
                                id="withdrawalAmount"
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="0.00"
                                value={withdrawalAmount}
                                onChange={(e) => setWithdrawalAmount(e.target.value)}
                                required
                            />
                        </div>

                        {withdrawType === 'collection' && (
                            <div className="space-y-2">
                                <Label htmlFor="withdrawalDescription">Description</Label>
                                <Textarea
                                    id="withdrawalDescription"
                                    placeholder="e.g., Payment for bus transport, refund to parent."
                                    value={withdrawalDescription}
                                    onChange={(e) => setWithdrawalDescription(e.target.value)}
                                    rows={2}
                                    required
                                />
                            </div>
                        )}

                        {withdrawType === 'child' && selectedCollection && (
                            <div className="space-y-2">
                                <Label htmlFor="withdrawalChild">Child</Label>
                                <Select
                                    value={withdrawalChildId}
                                    onValueChange={setWithdrawalChildId}
                                    required={withdrawType === 'child'}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Choose a child" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {getChildrenForCollection(selectedCollection).map((child) => (
                                            <SelectItem key={child.id} value={child.id}>
                                                {child.name}
                                                {child.parentId === currentParent.id
                                                    ? ' (Your child)'
                                                    : ` (${getParentName(child.parentId)})`}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>
                        )}

                        <Button type="submit" className="w-full">
                            Record Withdrawal
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>

            {/* Attachment file input */}
            <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileChange}
                className="hidden"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
            />

            {/* Collection image upload input */}
            <input
                type="file"
                ref={imageInputRef}
                onChange={handleImageChange}
                className="hidden"
                accept="image/*"
            />

            {/* Attachment confirm dialog */}
            <Dialog open={isAttachmentDialogOpen} onOpenChange={setIsAttachmentDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Confirm Attachment Upload</DialogTitle>
                        <DialogDescription>
                            Confirm uploading this file to <b>{uploadCollection?.name}</b>.
                        </DialogDescription>
                    </DialogHeader>
                    {selectedFile && (
                        <div className="space-y-2">
                            <p className="font-semibold">File Details:</p>
                            <Table>
                                <TableBody>
                                    <TableRow>
                                        <TableCell className="font-medium">Name</TableCell>
                                        <TableCell>{selectedFile.name}</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell className="font-medium">Type</TableCell>
                                        <TableCell>{selectedFile.type || 'N/A'}</TableCell>
                                    </TableRow>
                                    <TableRow>
                                        <TableCell className="font-medium">Size</TableCell>
                                        <TableCell>
                                            {(selectedFile.size / 1024).toFixed(2)} KB
                                        </TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </div>
                    )}
                    <div className="flex justify-end gap-2">
                        <Button
                            variant="outline"
                            onClick={() => setIsAttachmentDialogOpen(false)}
                        >
                            Cancel
                        </Button>
                        <Button onClick={handleAttachmentUpload}>Upload File</Button>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Close Collection Dialog */}
            <ReusableAlertDialog
                open={!!collectionToClose}
                onOpenChange={() => setCollectionToClose(null)}
                title="Confirm Collection Closure"
                description={
                    <>
                        Are you sure you want to close the collection:
                        <span className="font-bold text-foreground ml-1">
              {collectionToClose?.name}
            </span>
                        ? No further deposits or withdrawals will be allowed.
                    </>
                }
                actionText="Close Collection"
                onAction={handleCloseCollection}
                actionVariant="destructive"
                cancelText="Cancel"
            />

           {/* --- Dialog for DELETING collection --- */}
            <ReusableAlertDialog
                open={!!collectionToDelete}
                onOpenChange={() => setCollectionToDelete(null)}
                title="Delete Collection"
                actionVariant="destructive"
                
                // LOGIKA PRZYCISKU:
                // 1. Sprawdzamy statystyki
                // 2. Jeśli brakuje środków (available < totalPaid) -> zwracamy null/undefined (przycisk znika)
                // 3. W przeciwnym razie ustawiamy odpowiedni tekst
                actionText={
                    collectionToDelete && (() => {
                        const stats = getCollectionStats(collectionToDelete);
                        // Jeśli brakuje pieniędzy na zwroty -> ukrywamy przycisk (null)
                        if (stats.available < stats.totalPaid) return null; 
                        
                        // Jeśli są środki na zwrot -> tekst o zwrocie
                        if (stats.available > 0) return "Refund & Delete";
                        
                        // Standardowe usuwanie
                        return "Delete";
                    })()
                }
                
                // LOGIKA AKCJI:
                // Jeśli brakuje środków -> undefined (funkcja się nie wykona/przycisk się nie wyrenderuje)
                onAction={
                    collectionToDelete && getCollectionStats(collectionToDelete).available < getCollectionStats(collectionToDelete).totalPaid
                        ? undefined 
                        : handleDeleteCollection
                }
                
                cancelText="Cancel"
                description={
                    <div className="space-y-2">
                        <p>
                            Are you sure you want to delete the collection:
                            <span className="font-bold text-foreground ml-1">
                                {collectionToDelete?.name}
                            </span>?
                        </p>
                        {collectionToDelete && (() => {
                            const stats = getCollectionStats(collectionToDelete);
                            
                            // WARUNEK: Za mało pieniędzy (Deficyt)
                            if (stats.available < stats.totalPaid) {
                                const missingAmount = stats.totalPaid - stats.available;
                                return (
                                    <div className="bg-red-50 text-red-900 p-3 rounded-md text-sm border border-red-200 mt-2">
                                        <p className="font-bold flex items-center gap-2 mb-1">
                                            <AlertTriangle className="w-4 h-4 text-red-600" /> 
                                            Insufficient Funds!
                                        </p>
                                        <p>
                                            Parents contributed <b>${stats.totalPaid.toFixed(2)}</b>, but only <b>${stats.available.toFixed(2)}</b> remains.
                                        </p>
                                        <p className="mt-2 text-red-800">
                                            You are missing <b>${missingAmount.toFixed(2)}</b>. 
                                            You cannot delete this collection because you cannot fully refund the parents. 
                                            Please deposit the missing funds first.
                                        </p>
                                    </div>
                                );
                            } 
                            
                            // WARUNEK: Jest nadwyżka (Zwrot)
                            else if (stats.available > 0) {
                                return (
                                    <div className="bg-blue-50 text-blue-800 p-3 rounded-md text-sm border border-blue-200 mt-2">
                                        <p className="font-semibold flex items-center gap-2">
                                            <Wallet className="w-4 h-4" /> Refund Info:
                                        </p>
                                        <p>
                                            There is <b>${stats.available.toFixed(2)}</b> remaining in this collection.
                                        </p>
                                        <p className="mt-1">
                                            Deleting this collection will automatically <b>refund this money</b> to the parents' balances based on their contributions.
                                        </p>
                                    </div>
                                );
                            } 
                            
                            // WARUNEK: Saldo zero
                            else {
                                return (
                                    <div className="text-red-600 text-sm mt-2">
                                        <p>This action cannot be undone. All history regarding this collection will be lost.</p>
                                    </div>
                                );
                            }
                        })()}
                    </div>
                }
            />
        </div>
    );
}