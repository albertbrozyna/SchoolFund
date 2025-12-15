import React, {useState, useEffect, useRef} from 'react';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from './ui/card';
import {Button} from './ui/button';
import {Input} from './ui/input';
import {Label} from './ui/label';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from './ui/dialog';
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from './ui/alert-dialog';
import {Avatar, AvatarFallback, AvatarImage} from './ui/avatar';
import {Badge} from './ui/badge';
import type { Child, Parent, ClassRoom as Class, Payment } from '../api/types';
import {
    getMyChildren,
    createChild,
    updateChild,
    deleteChild,
    joinClass,
    withdrawFromClass,
    cancelJoin,
    getClasses, getCollectionsByClassIds, getPaymentsForCollection,
} from '../api';
import {toast} from 'sonner';
import {Plus, UserPlus, Check, Clock, Trash2, Upload, ScrollText, EditIcon} from 'lucide-react';
import {ReusableAlertDialog} from "./ui/reusable-alert-dialog.js";
import {generateChildPDF} from "../lib/pdf-generator.js";
import {resolveAvatarUrl} from "../api/image";

interface ChildrenPanelProps {
    currentParent: Parent;
}

const AVATAR_OPTIONS = [
    'https://api.dicebear.com/7.x/avataaars/svg?seed=1',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=2',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=3',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=4',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=5',
    'https://api.dicebear.com/7.x/avataaars/svg?seed=6',
];

export function ChildrenPanel({currentParent}: ChildrenPanelProps) {
    const [children, setChildren] = useState<Child[]>([]);
    const [classes, setClasses] = useState<Class[]>([]);
    const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
    const [isJoinDialogOpen, setIsJoinDialogOpen] = useState(false);
    const [selectedChild, setSelectedChild] = useState<Child | null>(null);
    const [childToDelete, setChildToDelete] = useState<Child | null>(null);
    const [childToCancel, setChildToCancel] = useState<Child | null>(null);
    const [childToEdit, setChildToEdit] = useState<Child | null>(null);
    const [withdrawChildFromClass, setWithdrawChildFromClass] = useState<Child | null>(null);
    
    // POPRAWKA: Dwa osobne refy dla dwóch różnych inputów
    const addFileInputRef = useRef<HTMLInputElement>(null);
    const editFileInputRef = useRef<HTMLInputElement>(null);

    const [childFirstName, setChildFirstName] = useState('');
    const [childLastName, setChildLastName] = useState('');
    const [selectedAvatar, setSelectedAvatar] = useState(AVATAR_OPTIONS[0]);
    const [dateOfBirth, setDateOfBirth] = useState('');
    const [uploadedPhoto, setUploadedPhoto] = useState<string | null>(null);
    const [classCode, setClassCode] = useState('');

    useEffect(() => {
        loadData();
    }, [currentParent]);

    useEffect(() => {
        if (childToEdit) {
            const [firstName, ...lastNameParts] = childToEdit.name.split(" ");

            setChildFirstName(firstName || '');
            setChildLastName(lastNameParts.join(' ') || '');
            setDateOfBirth(childToEdit.dateOfBirth || '');

            const isCustomPhoto = childToEdit.avatar && !AVATAR_OPTIONS.includes(childToEdit.avatar);
            
            setUploadedPhoto(isCustomPhoto ? childToEdit.avatar : null);
            setSelectedAvatar(
                !isCustomPhoto && childToEdit.avatar 
                    ? childToEdit.avatar 
                    : AVATAR_OPTIONS[0]
            );
        } else {
            // Ten else jest ważny, ale resetowanie lepiej robić przy zamykaniu dialogu
            setChildFirstName('');
            setChildLastName('');
            setDateOfBirth('');
            setUploadedPhoto(null);
            setSelectedAvatar(AVATAR_OPTIONS[0]);
        }
    }, [childToEdit]);

    const loadData = async () => {
        try {
            const [childrenRes, classesRes] = await Promise.all([
                getMyChildren(currentParent.id),
                getClasses(),
            ]);

            setChildren(childrenRes);
            setClasses(classesRes as any);
        } catch (err: any) {
            toast.error(err.message || 'Failed to load children data');
        }
    };

    const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onloadend = () => {
                setUploadedPhoto(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };

    const handleAddChild = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!childFirstName.trim() || !childLastName.trim()) {
            toast.error('Please fill in first and last name');
            return;
        }

        const dob = new Date(dateOfBirth);
        const today = new Date();
        dob.setHours(0, 0, 0, 0);

        if (dob >= today) {
            toast.error('Date of birth must be a past date.');
            return;
        }

        try {
            await createChild({
                parentId: currentParent.id,
                name: `${childFirstName} ${childLastName}`,
                avatar: uploadedPhoto || selectedAvatar,
                dateOfBirth: dateOfBirth || undefined,
            });

            await loadData();
            // Resetowanie formularza
            setChildFirstName('');
            setChildLastName('');
            setSelectedAvatar(AVATAR_OPTIONS[0]);
            setDateOfBirth('');
            setUploadedPhoto(null);
            
            setIsAddDialogOpen(false);
            toast.success('Child added successfully!');
        } catch (err: any) {
            toast.error(err.message || 'Failed to add child');
        }
    };

    const handleEditChild = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!childToEdit) return;

        if (!childFirstName.trim() || !childLastName.trim()) {
            toast.error('Please fill in first and last name');
            return;
        }

        const dob = new Date(dateOfBirth);
        const today = new Date();
        dob.setHours(0, 0, 0, 0);

        if (dob >= today) {
            toast.error('Date of birth must be a past date.');
            return;
        }

        try {
            await updateChild(childToEdit.id, {
                name: `${childFirstName} ${childLastName}`,
                avatar: uploadedPhoto || selectedAvatar,
                dateOfBirth: dateOfBirth || undefined,
            });

            await loadData();
            setChildToEdit(null);
            toast.success('Child updated successfully!');
        } catch (err: any) {
            toast.error(err.message || 'Failed to update child');
        }
    };

    const handleDeleteChild = async () => {
        if (!childToDelete) return;

        try {
            await deleteChild(childToDelete.id);
            await loadData();
            setChildToDelete(null);
            toast.success('Child deleted successfully');
        } catch (err: any) {
            toast.error(err.message || 'Failed to delete child');
        }
    };

    const handleJoinClass = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedChild) return;

        try {
            await joinClass(selectedChild.id, classCode);
            await loadData();
            setClassCode('');
            setSelectedChild(null);
            setIsJoinDialogOpen(false);
            toast.success('Join request sent! Waiting for treasurer approval.');
        } catch (err: any) {
            toast.error(err.message || 'Failed to join class');
        }
    };

    const handleWithdrawFromClass = async () => {
        if (!withdrawChildFromClass) return;
        try {
            await withdrawFromClass(withdrawChildFromClass.id);
            await loadData();
            toast.success(`${withdrawChildFromClass.name} has been withdrawn from class.`);
        } catch (err: any) {
            toast.error(err.message || 'Failed to withdraw child');
        }
    };

    const handleCancelFromClass = async () => {
        if (!childToCancel) return;
        try {
            await cancelJoin(childToCancel.id);
            await loadData();
            toast.success(`${childToCancel.name} request join to class has been canceled.`);
        } catch (err: any) {
            toast.error(err.message || 'Failed to cancel join request');
        }
    };

    const getClassName = (classId?: string) => {
        if (!classId) return null;
        const classData = classes.find(c => c.id === classId);
        return classData?.name;
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h2>My Children</h2>
                    <p className="text-muted-foreground">Manage your children and assign them to classes</p>
                </div>
                <Dialog 
                    open={isAddDialogOpen} 
                    onOpenChange={(open) => {
                        setIsAddDialogOpen(open);
                        // Reset formularza przy zamknięciu
                        if (!open) {
                            setChildFirstName('');
                            setChildLastName('');
                            setUploadedPhoto(null);
                            setSelectedAvatar(AVATAR_OPTIONS[0]);
                            setDateOfBirth('');
                        }
                    }}
                >
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="w-4 h-4 mr-2"/>
                            Add Child
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Add New Child</DialogTitle>
                            <DialogDescription>
                                Create a profile for your child
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleAddChild} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="childFirstName">First Name</Label>
                                <Input
                                    id="childFirstName"
                                    placeholder="First Name"
                                    value={childFirstName}
                                    onChange={(e) => setChildFirstName(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="childLastName">Last Name</Label>
                                <Input
                                    id="childLastName"
                                    placeholder="Last Name"
                                    value={childLastName}
                                    onChange={(e) => setChildLastName(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="dateOfBirth">Date of Birth</Label>
                                <Input
                                    id="dateOfBirth"
                                    type="date"
                                    value={dateOfBirth}
                                    onChange={(e) => setDateOfBirth(e.target.value)}
                                />
                            </div>
                            
                            {/* SEKCJIA ZDJĘCIA DLA DODAWANIA */}
                            <div className="space-y-2">
                                <Label>Profile Picture</Label>
                                <div className="flex flex-col gap-3">
                                    {uploadedPhoto && (
                                        <div className="flex justify-center">
                                            <Avatar className="w-24 h-24">
                                                <AvatarImage src={uploadedPhoto}/>
                                                <AvatarFallback>Photo</AvatarFallback>
                                            </Avatar>
                                        </div>
                                    )}
                                    <input
                                        ref={addFileInputRef} // POPRAWKA: Używamy addFileInputRef
                                        type="file"
                                        accept="image/*"
                                        onChange={handlePhotoUpload}
                                        className="hidden"
                                    />
                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => addFileInputRef.current?.click()} // POPRAWKA
                                            className="w-full flex-1"
                                        >
                                            <Upload className="w-4 h-4 mr-2"/>
                                            {uploadedPhoto ? 'Change Photo' : 'Upload Photo'}
                                        </Button>
                                        {uploadedPhoto && (
                                            <Button
                                                type="button"
                                                variant="destructive"
                                                size="icon"
                                                onClick={() => {
                                                    setUploadedPhoto(null);
                                                    if (addFileInputRef.current) addFileInputRef.current.value = ''; // POPRAWKA
                                                }}
                                                title="Remove photo"
                                            >
                                                <Trash2 className="w-4 h-4"/>
                                            </Button>
                                        )}
                                    </div>
                                </div>
                            </div>

                            {/* Pokaż wybór avatarów TYLKO gdy nie ma wgranego zdjęcia */}
                            {!uploadedPhoto && (
                                <div className="space-y-2">
                                    <Label>Or Choose Avatar</Label>
                                    <div className="grid grid-cols-6 gap-2">
                                        {AVATAR_OPTIONS.map((avatar, index) => (
                                            <button
                                                key={index}
                                                type="button"
                                                onClick={() => {
                                                    setSelectedAvatar(avatar);
                                                    setUploadedPhoto(null);
                                                }}
                                                className={`rounded-full border-2 ${
                                                    selectedAvatar === avatar && !uploadedPhoto ? 'border-primary' : 'border-transparent'
                                                }`}
                                            >
                                                <Avatar>
                                                    <AvatarImage src={avatar}/>
                                                    <AvatarFallback>C</AvatarFallback>
                                                </Avatar>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}
                            <Button type="submit" className="w-full">Add Child</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            {children.length === 0 ? (
                <Card>
                    <CardContent className="flex flex-col items-center justify-center py-12">
                        <UserPlus className="w-12 h-12 text-muted-foreground mb-4"/>
                        <p className="text-muted-foreground text-center">
                            No children added yet. Add your first child to get started.
                        </p>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {children.map((child) => (
                        <Card key={child.id}>
                            <CardHeader>
                                <div className="flex items-start justify-between">
                                    <div className="flex items-center gap-3">
                                        <Avatar className="w-12 h-12">
                                            <AvatarImage src={resolveAvatarUrl(child.avatar)} />
                                            <AvatarFallback>{child.name[0]}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <CardTitle className="text-lg">{child.name}</CardTitle>
                                            {child.dateOfBirth && (
                                                <CardDescription className="text-xs">
                                                    Born: {new Date(child.dateOfBirth).toLocaleDateString()}
                                                </CardDescription>
                                            )}
                                            {child.classId && (
                                                <CardDescription className="flex items-center gap-1 mt-1">
                                                    {child.approved ? (
                                                        <>
                                                            <Check className="w-3 h-3 text-green-600"/>
                                                            <span>{getClassName(child.classId)}</span>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <Clock className="w-3 h-3 text-orange-600"/>
                                                            <span>Pending approval</span>
                                                        </>
                                                    )}
                                                </CardDescription>
                                            )}
                                        </div>
                                    </div>
                                    <div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="mr-2"
                                            onClick={() => setChildToEdit(child)}>
                                            <EditIcon className="w-4 h-4"/>
                                        </Button>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="text-destructive hover:text-destructive"
                                            onClick={() => setChildToDelete(child)}>
                                            <Trash2 className="w-4 h-4"/>
                                        </Button>
                                    </div>
                                </div>
                            </CardHeader>
                            <CardContent>
                                {!child.classId ? (
                                    <Button
                                        variant="outline"
                                        className="w-full"
                                        onClick={() => {
                                            setSelectedChild(child);
                                            setIsJoinDialogOpen(true);
                                        }}
                                    >
                                        Join Class
                                    </Button>
                                ) : child.approved ? (
                                    <div>
                                        <Badge variant="default" className="w-full justify-center cursor-pointer" onClick={async () => {
                                            try {
                                                const classData = classes.find(c => c.id === child.classId) || null;
                                                if (!classData) {
                                                    toast.error("This child is not assigned to any class.");
                                                    return;
                                                }
                                                const collections = await getCollectionsByClassIds([classData.id]);
                                                let payments: Payment[] = [];
                                                for (const col of collections) {
                                                    const colPayments = await getPaymentsForCollection(col.id);
                                                    payments.push(...colPayments.filter(p => p.childId === child.id));
                                                }
                                                await generateChildPDF(
                                                    child,
                                                    currentParent,
                                                    classData,
                                                    collections,
                                                    payments
                                                );
                                            } catch (err: any) {
                                                toast.error(err.message || "Failed to generate report");
                                            }
                                        }}
                                        >
                                            <ScrollText className="w-5 h-5"/> Generate Report
                                        </Badge>
                                        <Badge variant="destructive" className="w-full justify-center cursor-pointer"
                                               onClick={() => setWithdrawChildFromClass(child)}>
                                            Withdraw from class
                                        </Badge>
                                    </div>
                                ) : (
                                    <div>
                                        <Badge variant="secondary" className="w-full justify-center">
                                            Waiting for Approval
                                        </Badge>
                                        <Badge variant="destructive" className="w-full justify-center cursor-pointer" onClick={()=>setChildToCancel(child)}>
                                            Cancel joining
                                        </Badge>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))}
                </div>
            )}

            <ReusableAlertDialog
                open={!!withdrawChildFromClass}
                onOpenChange={() => setWithdrawChildFromClass(null)}
                title="Withdraw from class"
                description={
                    <>
                        Are you sure you want to withdraw{" "}
                        <b>{withdrawChildFromClass?.name}</b> from class{" "}
                        <b>{getClassName(withdrawChildFromClass?.classId)}</b>?
                    </>
                }
                cancelText="Cancel"
                actionText="Delete"
                actionVariant="destructive"
                onAction={handleWithdrawFromClass}
            />

            <ReusableAlertDialog
                open={!!childToCancel}
                onOpenChange={() => setChildToCancel(null)}
                title="Cancel joining"
                description={
                    <>
                        Are you sure you want to cancel joining to class?
                    </>
                }
                cancelText="Cancel"
                actionText="Cancel joining"
                actionVariant="destructive"
                onAction={handleCancelFromClass}
            />

            <Dialog open={isJoinDialogOpen} onOpenChange={setIsJoinDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Join Class</DialogTitle>
                        <DialogDescription>
                            Enter the class code to join {selectedChild?.name} to a class
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleJoinClass} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="classCode">Class Code</Label>
                            <Input
                                id="classCode"
                                placeholder="Enter class code"
                                value={classCode}
                                onChange={(e) => setClassCode(e.target.value)}
                                required
                            />
                        </div>
                        <Button type="submit" className="w-full">Join Class</Button>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={!!childToEdit} onOpenChange={() => setChildToEdit(null)}>
                <DialogContent onOpenAutoFocus={(e) => e.preventDefault()}>
                    <DialogHeader>
                        <DialogTitle>Edit Child</DialogTitle>
                        <DialogDescription>
                            Edit profile of your child
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleEditChild} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="childFirstName">First Name</Label>
                            <Input
                                id="childFirstName"
                                placeholder="First Name"
                                value={childFirstName}
                                onChange={(e) => setChildFirstName(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="childLastName">Last Name</Label>
                            <Input
                                id="childLastName"
                                placeholder="Last Name"
                                value={childLastName}
                                onChange={(e) => setChildLastName(e.target.value)}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="dateOfBirth">Date of Birth</Label>
                            <Input
                                id="dateOfBirth"
                                type="date"
                                value={dateOfBirth}
                                onChange={(e) => setDateOfBirth(e.target.value)}
                            />
                        </div>
                        
                        {/* SEKCJIA ZDJĘCIA DLA EDYCJI */}
                        <div className="space-y-2">
                            <Label>Profile Picture</Label>
                            <div className="flex flex-col gap-3">
                                {uploadedPhoto && (
                                   <div className="flex justify-center">
                                    <Avatar className="w-24 h-24">
                                        <AvatarImage 
                                            src={
                                                uploadedPhoto?.startsWith('data:') 
                                                ? uploadedPhoto 
                                                : resolveAvatarUrl(uploadedPhoto)
                                            } 
                                        />
                                        {/* ▲▲▲ KONIEC ZMIANY ▲▲▲ */}
                                        <AvatarFallback>Photo</AvatarFallback>
                                    </Avatar>
                                </div>
                                )}
                                <input
                                    ref={editFileInputRef} // POPRAWKA: Używamy editFileInputRef
                                    type="file"
                                    accept="image/*"
                                    onChange={handlePhotoUpload}
                                    className="hidden"
                                />
                                <div className="flex gap-2">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => editFileInputRef.current?.click()} // POPRAWKA
                                        className="w-full flex-1"
                                    >
                                        <Upload className="w-4 h-4 mr-2"/>
                                        {uploadedPhoto ? 'Change Photo' : 'Upload Photo'}
                                    </Button>
                                    {uploadedPhoto && (
                                        <Button
                                            type="button"
                                            variant="destructive"
                                            size="icon"
                                            onClick={() => {
                                                setUploadedPhoto(null);
                                                if (editFileInputRef.current) editFileInputRef.current.value = ''; // POPRAWKA
                                            }}
                                            title="Remove photo"
                                        >
                                            <Trash2 className="w-4 h-4"/>
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Pokaż wybór avatarów TYLKO gdy nie ma wgranego zdjęcia */}
                        {!uploadedPhoto && (
                            <div className="space-y-2">
                                <Label>Or Choose Avatar</Label>
                                <div className="grid grid-cols-6 gap-2">
                                    {AVATAR_OPTIONS.map((avatar, index) => (
                                        <button
                                            key={index}
                                            type="button"
                                            onClick={() => {
                                                setSelectedAvatar(avatar);
                                                setUploadedPhoto(null);
                                            }}
                                            className={`rounded-full border-2 ${
                                                selectedAvatar === avatar && !uploadedPhoto ? 'border-primary' : 'border-transparent'
                                            }`}
                                        >
                                            <Avatar>
                                                <AvatarImage src={avatar}/>
                                                <AvatarFallback>C</AvatarFallback>
                                            </Avatar>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                        <Button type="submit" className="w-full">Save</Button>
                    </form>
                </DialogContent>
            </Dialog>

            <AlertDialog open={!!childToDelete} onOpenChange={() => setChildToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Edit info about child</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete {childToDelete?.name}? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteChild}
                                           className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}