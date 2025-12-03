import {Parent} from "../types/index.js";
import React, {useEffect, useState} from "react";
import {Card, CardDescription, CardHeader, CardTitle} from "./ui/card.js";
import {Avatar, AvatarFallback, AvatarImage} from "./ui/avatar.js";
import {CardGroup} from "react-bootstrap";
import {Button} from "./ui/button.js";
import {Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription} from "./ui/dialog.js";
import {Input} from "./ui/input.js";
import {Label} from "./ui/label.js";
import {storage} from "../lib/storage.js";
import {toast} from "sonner";

interface CollectionsPanelProps {
    currentParent: Parent;
}

export function SettingsPanel({currentParent}: CollectionsPanelProps) {
    const [name, setName] = useState(currentParent.name);
    const [email, setEmail] = useState(currentParent.email);
    const [dateOfBirth, setDateOfBirth] = useState(currentParent.dateOfBirth || '');
    const [phone, setPhone] = useState(currentParent.phone || '');
    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

    const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
    const [currentPassword, setCurrentPassword] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const [firstName, ...lastNameParts] = currentParent.name.split(" ");
    const initialFirstName = firstName || '';
    const initialLastName = lastNameParts.join(' ') || '';

    const [editFirstName, setEditFirstName] = useState(initialFirstName);
    const [editLastName, setEditLastName] = useState(initialLastName);

    useEffect(() => {
        setName(currentParent.name);
        setEmail(currentParent.email);
        setDateOfBirth(currentParent.dateOfBirth || '');
        setPhone(currentParent.phone || '');
    }, [currentParent]);

    useEffect(() => {
        const [firstName, ...lastNameParts] = currentParent.name.split(" ");
        setEditFirstName(firstName || '');
        setEditLastName(lastNameParts.join(' ') || '');
        setEmail(currentParent.email);
        setDateOfBirth(currentParent.dateOfBirth || '');
        setPhone(currentParent.phone || '');
    }, [currentParent]);

    const handleSaveProfile = (e: React.FormEvent) => {
        e.preventDefault();

        if (!editFirstName.trim() || !editLastName.trim() || !email.trim()) {
            toast.error("Name, Last Name, and Email are required.");
            return;
        }

        const fullName = `${editFirstName.trim()} ${editLastName.trim()}`;

        const updates = {
            name: fullName,
            email: email,
            dateOfBirth: dateOfBirth || undefined,
            phone: phone || undefined,
        };

        storage.updateParent(currentParent.id, updates);

        toast.success("Profile updated successfully!");
        setIsEditDialogOpen(false);
    };

    const handleEditClick = () => {
        const [firstName, ...lastNameParts] = currentParent.name.split(" ");
        setEditFirstName(firstName || '');
        setEditLastName(lastNameParts.join(' ') || '');
        setEmail(currentParent.email);
        setDateOfBirth(currentParent.dateOfBirth || '');
        setPhone(currentParent.phone || '');
        setIsEditDialogOpen(true);
    };

    const handleChangePassword = (e: React.FormEvent) => {
        e.preventDefault();

        if (!currentPassword || !newPassword || !confirmPassword) {
            toast.error("All fields are required.");
            return;
        }

        if (newPassword.length < 6) {
            toast.error("New password must be at least 6 characters long.");
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("New passwords do not match.");
            return;
        }

        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        setIsPasswordDialogOpen(false);

        toast.success("Password changed successfully!");
    };

    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <div>
                    <h2>Settings</h2>
                    <p className="text-muted-foreground">Change your personal information.</p>
                </div>

            </div>
            <Card className="pb-6">
                <CardHeader className="flex gap-3 justify-between">
                    <CardTitle className="flex gap-3">
                        <Avatar className="w-48 h-48">
                            <AvatarImage src="https://api.dicebear.com/7.x/avataaars/svg?seed=1" />
                            <AvatarFallback>Photo</AvatarFallback>
                        </Avatar>

                    <CardDescription className="flex flex-col justify-around text-xl font-normal h-48 py-5">
                        <span>Name: <span className="text-black">{currentParent.name}</span></span>
                        <span>E-mail: <span className="text-black">{currentParent.email}</span></span>
                        <span>Date of birth: <span className="text-black">{currentParent.dateOfBirth}</span></span>
                        <span>Phone: <span className="text-black">{currentParent.phone}</span></span>
                    </CardDescription>
                    </CardTitle>
                    <CardGroup className="flex flex-col gap-2 justify-center h-48">
                        <Button variant="outline" padding="xxl" onClick={handleEditClick}>
                            Edit Profile
                        </Button>
                        <Button onClick={() => setIsPasswordDialogOpen(true)}>
                            Change Password
                        </Button>
                    </CardGroup>
                </CardHeader>
            </Card>

            <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Edit Profile</DialogTitle>
                        <DialogDescription>
                            Update your personal information.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleSaveProfile} className="space-y-4">

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="editFirstName">First Name</Label>
                                <Input
                                    id="editFirstName"
                                    value={editFirstName}
                                    onChange={(e) => setEditFirstName(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="editLastName">Last Name</Label>
                                <Input
                                    id="editLastName"
                                    value={editLastName}
                                    onChange={(e) => setEditLastName(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="editEmail">Email</Label>
                            <Input
                                id="editEmail"
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                            />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="editDateOfBirth">Date of Birth</Label>
                                <Input
                                    id="editDateOfBirth"
                                    type="date"
                                    value={dateOfBirth}
                                    onChange={(e) => setDateOfBirth(e.target.value)}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="editPhone">Phone</Label>
                                <Input
                                    id="editPhone"
                                    type="tel"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <Button type="submit">Save Changes</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

            <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Change Password</DialogTitle>
                        <DialogDescription>
                            Update your password for security.
                        </DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleChangePassword} className="space-y-4">

                        <div className="space-y-2">
                            <Label htmlFor="currentPassword">Current Password</Label>
                            <Input
                                id="currentPassword"
                                type="password"
                                value={currentPassword}
                                onChange={(e) => setCurrentPassword(e.target.value)}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="newPassword">New Password</Label>
                            <Input
                                id="newPassword"
                                type="password"
                                value={newPassword}
                                onChange={(e) => setNewPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm New Password</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                minLength={6}
                            />
                        </div>

                        <div className="flex justify-end pt-4">
                            <Button type="submit">Change Password</Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>

        </div>
    )
        ;
}
