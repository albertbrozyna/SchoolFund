import React, {useState, useEffect} from "react";
import {Card, CardContent, CardDescription, CardHeader, CardTitle} from "./ui/card";
import {Button} from "./ui/button";
import {Input} from "./ui/input";
import {Label} from "./ui/label";
import {Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger} from "./ui/dialog";
import {Badge} from "./ui/badge";
import {Tabs, TabsContent, TabsList, TabsTrigger} from "./ui/tabs";
import type {ClassRoom as Class, Parent, Child, PendingApproval} from "../api/types";
import {
    getClasses,
    createClassRoom,
    deleteClassRoom,
    getStudentsForClass,
    getPendingApprovalsForTreasurer,
    approveChildRequest,
    rejectChildRequest,
    kickFromClass,
    getAllParents,
    getChildById
} from "../api";
import {toast} from "sonner";
import {
    Plus,
    Copy,
    Check,
    X,
    Crown,
    LucideUsersRound,
    ScrollText,
    Trash2,
    Lock, Users
} from "lucide-react";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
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
    const [className, setClassName] = useState("");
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
            const myClassesRes = await getClasses({treasurerId: currentParent.id});
            setClasses(myClassesRes);
            setMyClasses(myClassesRes);

            const [childrenArrays, approvalsRes, parentsRes] = await Promise.all([
                Promise.all(myClassesRes.map((c) => getStudentsForClass(c.id))),
                getPendingApprovalsForTreasurer(currentParent.id),
                getAllParents()
            ]);

            const childMap: Record<string, Child> = {};

            childrenArrays.flat().forEach((c) => {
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
            toast.error(err.message || "Failed to load classes data");
        }
    };

    const handleCreateClass = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!className.trim()) return toast.error("Please enter a class name");

        try {
            await createClassRoom(className, currentParent.id);
            await loadData();
            setClassName("");
            setIsCreateDialogOpen(false);
        } catch (err: any) {
            toast.error(err.message || "Failed to create class");
        }
    };

    const copyClassCode = (code: string, isBlocked?: boolean) => {
        if (isBlocked) return;

        navigator.clipboard.writeText(code);
        setCopiedCode(code);
        toast.success("Class code copied!");
        setTimeout(() => setCopiedCode(null), 2000);
    };

    const handleApproval = async (approval: PendingApproval, approve: boolean) => {
        const classData = classes.find((c) => c.id === approval.classId);
        if (classData?.isBlocked) return;

        try {
            if (approve) await approveChildRequest(approval.id);
            else await rejectChildRequest(approval.id);

            await loadData();
        } catch (err: any) {
            toast.error(err.message || "Failed to update approval");
        }
    };

    const handleKickChild = async () => {
        if (!childToKick || !selectedClassForMembers) return;
        if (selectedClassForMembers.isBlocked) return;

        try {
            await kickFromClass(childToKick.id);
            await loadData();
            setChildToKick(null);
        } catch (err: any) {
            toast.error(err.message || "Failed to remove child");
        }
    };

    const getChildName = (id: string) =>
        children.find((c) => c.id === id)?.name || "Unknown";

    const getChildParentName = (id: string) => {
        const child = children.find((c) => c.id === id);
        if (!child) return "Unknown";
        return parents.find((p) => p.id === child.parentId)?.name || "Unknown";
    };

    const getClassStudentCount = (id: string) =>
        children.filter((c) => c.classId === id && c.approved).length;

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h2>Classes</h2>
                    <p className="text-muted-foreground">Manage your classes</p>
                </div>

                <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                    <DialogTrigger asChild>
                        <Button>
                            <Plus className="w-4 h-4 mr-2"/> Create Class
                        </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Create class</DialogTitle>
                            <DialogDescription>
                                Create a class and become its treasurer
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleCreateClass} className="space-y-4">
                            <Label>Class name</Label>
                            <Input placeholder="e.g., Grade 3A, Class 2023" value={className} onChange={(e) => setClassName(e.target.value)}/>
                            <Button type="submit">Create Class</Button>
                        </form>
                    </DialogContent>
                </Dialog>
            </div>

            <Tabs defaultValue="my-classes">
                <TabsList className="grid grid-cols-2 w-full">
                    <TabsTrigger value="my-classes">My Classes ({myClasses.length})</TabsTrigger>

                    <TabsTrigger value="approvals">
                        Pending Approvals ({pendingApprovals.length})
                    </TabsTrigger>

                </TabsList>

                {/* ---------- MY CLASSES ---------- */}
                <TabsContent value="my-classes">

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
                            {myClasses.map((classData) => {
                                const isBlocked = classData.isBlocked;

                                return (
                                    <Card key={classData.id}>
                                        <CardHeader className="flex justify-between">
                                            <div className="flex-1">
                                                <div className="flex gap-2 items-center">
                                                    <CardTitle className="font-medium">{classData.name}</CardTitle>
                                                    {isBlocked && (
                                                        <Badge variant="destructive" className="gap-1">
                                                            <Lock className="w-3 h-3" /> Blocked
                                                        </Badge>
                                                    )}
                                                    <Badge variant="secondary" className="gap-2 py-0 m-0">
                                                        <Crown className="w-3 h-3" />
                                                        Treasurer
                                                    </Badge>
                                                </div>
                                                <CardDescription className="mt-1">
                                                    {getClassStudentCount(classData.id)} student(s)
                                                </CardDescription>
                                            </div>
                                            {!isBlocked && (
                                                <Button
                                                    variant="ghost"
                                                    size="icon"
                                                    onClick={() => setClassToDelete(classData)}
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </Button>
                                            )}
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
                                                        <Check className="w-4 h-4" />
                                                    ) : (
                                                        <Copy className="w-4 h-4" />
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
                                                    <LucideUsersRound className="mr-2 h-4 w-4" />
                                                    Show members
                                                </Button>

                                                {/* REPORT ALWAYS WORKS */}
                                                <Button
                                                    className="flex-1"
                                                    onClick={() => generateClassPDF(classData)}
                                                >
                                                    <ScrollText className="w-4 h-4 mr-2"/>
                                                    Generate Report
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                );
                            })}
                        </div>
                    )}
                </TabsContent>

                {/* ---------- APPROVALS ---------- */}

                    <TabsContent value="approvals" className="space-y-3">
                        {pendingApprovals.length > 0 ? (
                            pendingApprovals.map((approval) => {
                                const classData = classes.find((c) => c.id === approval.classId);
                                const isBlocked = classData?.isBlocked;

                                return (
                                    <Card key={approval.id}>
                                        <CardContent className="flex justify-between items-center py-4">
                                            <div>
                                                <p className="font-medium">
                                                    {getChildName(approval.childId)}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    Parent: {getChildParentName(approval.childId)} • Class:{" "}
                                                    {classData?.name}
                                                </p>
                                            </div>

                                            {!isBlocked && (
                                                <div className="flex gap-2">
                                                    <Button
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={() => handleApproval(approval, false)}
                                                    >
                                                        <X className="w-4 h-4 mr-1"/> Reject
                                                    </Button>
                                                    <Button
                                                        size="sm"
                                                        onClick={() => handleApproval(approval, true)}
                                                    >
                                                        <Check className="w-4 h-4 mr-1"/> Approve
                                                    </Button>
                                                </div>
                                            )}
                                        </CardContent>
                                    </Card>
                                );
                            })) : (
                            <Card>
                                <CardContent className="flex flex-col items-center justify-center py-12">
                                    <Check className="w-12 h-12 text-muted-foreground mb-4"/>
                                    <p className="text-muted-foreground text-center">
                                        No pending approvals
                                    </p>
                                </CardContent>
                            </Card>
                        )}
                    </TabsContent>
            </Tabs>

            {/* ------- DELETE CLASS DIALOG ------- */}
            {!classToDelete?.isBlocked && (
                <AlertDialog open={!!classToDelete} onOpenChange={() => setClassToDelete(null)}>
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Delete Class</AlertDialogTitle>
                        </AlertDialogHeader>
                        <AlertDialogDescription>
                            Delete class <b>{classToDelete?.name}</b>?
                        </AlertDialogDescription>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                                onClick={async () => {
                                    if (!classToDelete) return;
                                    await deleteClassRoom(classToDelete.id);
                                    await loadData();
                                    setClassToDelete(null);
                                }}
                            >
                                Delete
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}

            {/* ------- MEMBERS MODAL ------- */}
            <Dialog
                open={!!selectedClassForMembers}
                onOpenChange={() => setSelectedClassForMembers(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            Members of {selectedClassForMembers?.name}
                        </DialogTitle>
                        <DialogDescription>
                            {getClassStudentCount(selectedClassForMembers?.id || "")} student(s)
                        </DialogDescription>
                    </DialogHeader>

                    <div className="max-h-[400px] overflow-y-auto space-y-2">
                        {children
                            .filter(
                                (c) =>
                                    c.classId === selectedClassForMembers?.id && c.approved
                            )
                            .sort((a, b) => a.name.localeCompare(b.name))
                            .map((child) => (
                                <div
                                    key={child.id}
                                    className="flex justify-between items-center py-2 border-b"
                                >
                                    <div className="flex items-center gap-3">
                                        <Avatar className="size-8">
                                            <AvatarImage
                                                src={resolveAvatarUrl(child.avatar)}
                                            />
                                            <AvatarFallback>
                                                {child.name[0]}
                                            </AvatarFallback>
                                        </Avatar>

                                        <div>
                                            <p className="font-medium">{child.name}</p>
                                            <p className="text-sm text-muted-foreground">
                                                Parent: {getChildParentName(child.id)}
                                            </p>
                                        </div>
                                    </div>

                                    {/* HIDE KICK IF BLOCKED */}
                                    {!selectedClassForMembers?.isBlocked && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => setChildToKick(child)}
                                        >
                                            <Trash2 className="w-4 h-4"/>
                                        </Button>
                                    )}
                                </div>
                            ))}
                    </div>
                </DialogContent>
            </Dialog>

            {/* ------- KICK MEMBER WARNING ------- */}
            {!selectedClassForMembers?.isBlocked && (
                <AlertDialog
                    open={!!childToKick}
                    onOpenChange={() => setChildToKick(null)}
                >
                    <AlertDialogContent>
                        <AlertDialogHeader>
                            <AlertDialogTitle>Remove from Class?</AlertDialogTitle>
                        </AlertDialogHeader>
                        <AlertDialogDescription>
                            Remove <b>{childToKick?.name}</b> from{" "}
                            <b>{selectedClassForMembers?.name}</b>?
                        </AlertDialogDescription>
                        <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction onClick={handleKickChild}>
                                Remove
                            </AlertDialogAction>
                        </AlertDialogFooter>
                    </AlertDialogContent>
                </AlertDialog>
            )}
        </div>
    );
}
