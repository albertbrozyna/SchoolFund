import React, {useState, useEffect} from 'react';
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from './ui/card';
import {Button} from './ui/button';
import {Input} from './ui/input';
import {Label} from './ui/label';
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger} from './ui/dialog';
import {Badge} from './ui/badge';
import {Tabs, TabsContent, TabsList, TabsTrigger} from './ui/tabs';
import type { ClassRoom as Class, Parent, Child, PendingApproval } from '../api/types';
import {
    getClasses,
    createClassRoom,
    deleteClassRoom,
    getStudentsForClass,
    getPendingApprovalsForTreasurer,
    approveChildRequest,
    rejectChildRequest,
    kickFromClass,
    getAllParents, getChildById
} from '../api';
import {toast} from 'sonner';
import {
    Plus,
    Users,
    Copy,
    Check,
    X,
    Crown,
    LucideUsersRound,
    ScrollText,
    Trash2
} from 'lucide-react';
import {
    AlertDialog, AlertDialogAction, AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription, AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from "./ui/alert-dialog";
import {Avatar, AvatarFallback, AvatarImage} from "./ui/avatar.js";
import {generateClassPDF} from "../lib/pdf-generator.js";
import {resolveAvatarUrl} from "../api/image";

interface ClassesPanelProps {
    currentParent: Parent;
}

export function ClassesPanel({currentParent}: ClassesPanelProps) {
    const [classes, setClasses] = useState<Class[]>([]);
    const [myClasses, setMyClasses] = useState<Class[]>([]);
    const [children, setChildren] = useState<Child[]>([]);
    const [pendingApprovals, setPendingApprovals] = useState<PendingApproval[]>([]);
    const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
    const [className, setClassName] = useState('');
    const [classToDelete, setClassToDelete] = useState<Class | null>(null);
    const [copiedCode, setCopiedCode] = useState<string | null>(null);
    const [parents, setParents] = useState<Parent[]>([]);

    const [selectedClassForMembers, setSelectedClassForMembers] = useState<Class | null>(null);
    const [childToKick, setChildToKick] = useState<Child | null>(null);

    useEffect(() => {
        loadData();
    }, [currentParent]);

    const loadData = async () => {
        try {
            const myClassesRes = await getClasses({ treasurerId: currentParent.id });

            setClasses(myClassesRes);
            setMyClasses(myClassesRes);

            const [childrenArrays, approvalsRes, parentsRes] = await Promise.all([
                Promise.all(myClassesRes.map(c => getStudentsForClass(c.id))),
                getPendingApprovalsForTreasurer(currentParent.id),
                getAllParents(),
            ]);

            const childMap: Record<string, Child> = {};

            childrenArrays.flat().forEach(c => {
                childMap[c.id] = c;
            });

            for (const a of approvalsRes) {
                if (!childMap[a.childId]) {
                    const child = await getChildById(a.childId);
                    childMap[child.id] = child;
                }
            }

            setChildren(Object.values(childMap));
            setPendingApprovals(approvalsRes);
            setParents(parentsRes);

        } catch (err: any) {
            toast.error(err.message || 'Failed to load classes data');
        }
    };

    const handleCreateClass = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!className.trim()) {
            toast.error('Please enter a class name');
            return;
        }

        try {
            await createClassRoom(className, currentParent.id);
            await loadData();
            setClassName('');
            setIsCreateDialogOpen(false);
            toast.success('Class created successfully! You are now the treasurer.');
        } catch (err: any) {
            toast.error(err.message || 'Failed to create class');
        }
    };

    const handleDeleteClass = async () => {
        if (!classToDelete) return;

        try {
            await deleteClassRoom(classToDelete.id);
            await loadData();
            setClassToDelete(null);
            toast.success('Class successfully deleted!');
        } catch (err: any) {
            toast.error(err.message || 'Failed to delete class');
        }
    };

    const handleApproval = async (approval: PendingApproval, approve: boolean) => {
        try {
            if (approve) {
                await approveChildRequest(approval.id);
                toast.success('Child approved!');
            } else {
                await rejectChildRequest(approval.id);
                toast.success('Request rejected');
            }
            await loadData();
        } catch (err: any) {
            toast.error(err.message || 'Failed to update approval');
        }
    };

    const handleKickChild = async () => {
        if (!childToKick) return;

        try {
            await kickFromClass(childToKick.id);
            await loadData();
            setChildToKick(null);
            toast.success(`${childToKick.name} has been removed from the class.`);
        } catch (err: any) {
            toast.error(err.message || 'Failed to remove child');
        }
    };

    const copyClassCode = (code: string) => {
        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        toast.success('Class code copied!');
        setTimeout(() => setCopiedCode(null), 2000);
    };

    const getChildName = (childId: string): string => {
        const child = children.find((c: Child) => c.id === childId);
        return child?.name || "Unknown";
    };

    const getChildParentName = (childId: string): string => {
        const child = children.find((c: Child) => c.id === childId);
        if (!child) return "Unknown";

        const parent = parents.find((p: Parent) => p.id === child.parentId);
        return parent?.name || "Unknown";
    };

    const getClassStudentCount = (classId: string): number => {
        return children.filter((c: Child) => c.classId === classId && c.approved).length;
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h2>Classes</h2>
                    <p className="text-muted-foreground">Manage your classes and approve students</p>
                </div>
                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="w-4 h-4 mr-2"/>
                            Create Class
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create New Class</DialogTitle>
                            <DialogDescription>
                                Create a class and become its treasurer
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleCreateClass} className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="className">Class Name</Label>
                                <Input
                                    id="className"
                                    placeholder="e.g., Grade 3A, Class 2023"
                                    value={className}
                                    onChange={(e) => setClassName(e.target.value)}
                                    required
                                />
                            </div>
                            <Button type="submit" className="w-full">Create Class</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <Tabs defaultValue="my-classes">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="my-classes">
                        My Classes ({myClasses.length})
                    </TabsTrigger>
                    <TabsTrigger value="approvals">
                        Pending Approvals ({pendingApprovals.length})
                    </TabsTrigger>
                </TabsList>

                <TabsContent value="my-classes" className="space-y-4">
                    {myClasses.length === 0 ? (
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center py-12">
                                <Users className="w-12 h-12 text-muted-foreground mb-4"/>
                                <p className="text-muted-foreground text-center">
                                    No classes created yet. Create your first class to become a treasurer.
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {myClasses.map((classData) => (
                                <Card key={classData.id}>
                                    <CardHeader className="flex justify-between">
                                        <div className="flex-1">
                                            <div className="flex gap-2 items-center">
                                                <CardTitle className="font-medium">{classData.name}</CardTitle>
                                                <Badge variant="secondary" className="gap-2 py-0 m-0">
                                                    <Crown className="w-3 h-3"/>
                                                    Treasurer
                                                </Badge>
                                            </div>
                                            <CardDescription className="mt-1">
                                                {getClassStudentCount(classData.id)} student(s)
                                            </CardDescription>
                                        </div>
                                        <Button variant='ghost'
                                                size="icon"
                                                className="text-destructive hover:text-destructive"
                                                onClick={() => setClassToDelete(classData)}
                                        >
                                            <Trash2 className="w-4 h-4"/>
                                        </Button>
                                    </CardHeader>
                                    <CardContent className="space-y-3">
                                        <div className="flex items-center gap-2">
                                            <code className="flex-1 bg-muted px-3 py-2 rounded">
                                                {classData.code}
                                            </code>
                                            <Button
                                                variant="outline"
                                                size="icon"
                                                onClick={() => copyClassCode(classData.code)}
                                            >
                                                {copiedCode === classData.code ? (
                                                    <Check className="w-4 h-4"/>
                                                ) : (
                                                    <Copy className="w-4 h-4"/>
                                                )}
                                            </Button>
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                            Share this code with parents to join
                                        </p>
                                        <div className="flex justify-between gap-10">
                                            <Button
                                                className="font-normal flex-1"
                                                onClick={() => setSelectedClassForMembers(classData)}
                                            >
                                                <LucideUsersRound className="mr-2 h-4 w-4"/>
                                                Show members
                                            </Button>
                                            <Button className="font-normal flex-1"
                                                    onClick={() => generateClassPDF(classData)}>
                                                <ScrollText className="mr-2 h-4 w-4"/>
                                                Generate Report
                                            </Button>
                                        </div>
                                    </CardContent>
                                </Card>
                            ))}
                        </div>
                    )}
                </TabsContent>

                <TabsContent value="approvals" className="space-y-4">
                    {pendingApprovals.length === 0 ? (
                        <Card>
                            <CardContent className="flex flex-col items-center justify-center py-12">
                                <Check className="w-12 h-12 text-muted-foreground mb-4"/>
                                <p className="text-muted-foreground text-center">
                                    No pending approvals
                                </p>
                            </CardContent>
                        </Card>
                    ) : (
                        <div className="space-y-3">
                            {pendingApprovals.map((approval) => {
                                const classData = classes.find(c => c.id === approval.classId);
                                return (
                                    <Card key={approval.id}>
                                        <CardContent className="flex items-center justify-between py-4">
                                            <div>
                                                <p className="font-medium">{getChildName(approval.childId)}</p>
                                                <p className="text-sm text-muted-foreground">
                                                    Parent: {getChildParentName(approval.childId)} •
                                                    Class: {classData?.name}
                                                </p>
                                            </div>
                                            <div className="flex gap-2">
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() => handleApproval(approval, false)}
                                                >
                                                    <X className="w-4 h-4 mr-1"/>
                                                    Reject
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    onClick={() => handleApproval(approval, true)}
                                                >
                                                    <Check className="w-4 h-4 mr-1"/>
                                                    Approve
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </TabsContent>
            </Tabs>

            <AlertDialog open={!!classToDelete} onOpenChange={() => setClassToDelete(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Delete Class</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to delete <span className="font-bold text-foreground">
                                {classToDelete?.name}
                            </span>? This action cannot be undone.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleDeleteClass}
                                           className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                            Delete
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>

            <Dialog open={!!selectedClassForMembers} onOpenChange={() => setSelectedClassForMembers(null)}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Members of {selectedClassForMembers?.name}</DialogTitle>
                        <DialogDescription>
                            {getClassStudentCount(selectedClassForMembers?.id || '')} approved student(s)
                        </DialogDescription>
                    </DialogHeader>
                    <div className="max-h-[400px] overflow-y-auto space-y-2">
                        {children
                            .filter(c => c.classId === selectedClassForMembers?.id && c.approved)
                            .sort((a, b) => a.name.localeCompare(b.name))
                            .map((child) => (
                                <div key={child.id}
                                     className="flex items-center justify-between border-b last:border-b-0 py-2">
                                    <div className="flex items-center gap-3">
                                        <Avatar className="size-8">
                                            <AvatarImage src={resolveAvatarUrl(child.avatar)} alt={child.name}/>
                                            <AvatarFallback>{child.name[0]}</AvatarFallback>
                                        </Avatar>
                                        <div>
                                            <p className="font-medium">{child.name}</p>
                                            <p className="text-sm text-muted-foreground">
                                                Parent: {getChildParentName(child.id)}
                                            </p>
                                        </div>
                                    </div>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="text-destructive hover:text-destructive"
                                        onClick={() => setChildToKick(child)}
                                    >
                                        <Trash2 className="w-4 h-4"/>
                                    </Button>
                                </div>
                            ))}
                    </div>
                </DialogContent>
            </Dialog>

            <AlertDialog open={!!childToKick} onOpenChange={() => setChildToKick(null)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Remove Child from Class</AlertDialogTitle>
                        <AlertDialogDescription>
                            Are you sure you want to remove <span
                            className="font-bold text-foreground">{childToKick?.name}</span> from <span
                            className="font-bold text-foreground">{selectedClassForMembers?.name}</span>?
                            This action will unenroll the child and remove any pending payments/requests.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction
                            onClick={handleKickChild}
                            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                        >
                            Remove
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    );
}