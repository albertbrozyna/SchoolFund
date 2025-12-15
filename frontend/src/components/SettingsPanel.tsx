import React, {useEffect, useState} from "react";
import {Parent} from "../api/types";
import {toast} from "sonner";
import {Card, CardDescription, CardHeader, CardTitle} from "./ui/card";
import {Avatar, AvatarFallback, AvatarImage} from "./ui/avatar";
import {Button} from "./ui/button";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription
} from "./ui/dialog";
import {Input} from "./ui/input";
import {Label} from "./ui/label";
import {changePassword, updateParentProfile} from "../api";
import {useUser} from "../context/UserContext";
import {Camera} from "lucide-react";
import {resolveAvatarUrl} from "../api/image";

interface SettingsPanelProps {
    currentParent: Parent;
}

export function SettingsPanel({currentParent}: SettingsPanelProps) {
    const [email, setEmail] = useState(currentParent.email);
    const [dateOfBirth, setDateOfBirth] = useState(currentParent.dateOfBirth || "");
    const [phone, setPhone] = useState(currentParent.phone || "");

    const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
    const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);

    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const [editFirstName, setEditFirstName] = useState("");
    const [editLastName, setEditLastName] = useState("");

    const {parent, setParent} = useUser();

    useEffect(() => {
        const [first, ...lastParts] = currentParent.name.split(" ");
        setEditFirstName(first || "");
        setEditLastName(lastParts.join(" ") || "");
        setEmail(currentParent.email);
        setDateOfBirth(currentParent.dateOfBirth || "");
        setPhone(currentParent.phone || "");
    }, [currentParent]);

    /* ---------------------------------------
       AUTO-UPLOAD AVATAR IMMEDIATELY
    --------------------------------------- */
    const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        const reader = new FileReader();
        reader.onloadend = async () => {
            try {
                const base64 = reader.result as string;

                const updated = await updateParentProfile({
                    avatar: base64
                });

                setParent(updated);
                toast.success("Avatar updated!");

            } catch (err: any) {
                toast.error(err.message || "Failed to upload avatar");
            }
        };

        reader.readAsDataURL(file);
    };

    /* ---------------------------------------
       SAVE PROFILE (NAME / EMAIL ETC)
    --------------------------------------- */
    const handleSaveProfile = async (e: React.FormEvent) => {
        e.preventDefault();

        const fullName = `${editFirstName.trim()} ${editLastName.trim()}`;

        try {
            const updated = await updateParentProfile({
                name: fullName,
                email,
                phone,
                dateOfBirth
            });

            setParent(updated);
            toast.success("Profile updated!");
            setIsEditDialogOpen(false);

        } catch (err: any) {
            toast.error(err.message || "Update failed");
        }
    };

    /* ---------------------------------------
       CHANGE PASSWORD
    --------------------------------------- */
    const handleChangePassword = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!currentPassword || !newPassword || !confirmPassword) {
            toast.error("All fields are required.");
            return;
        }

        if (newPassword !== confirmPassword) {
            toast.error("New passwords do not match.");
            return;
        }

        try {
            await changePassword({
                currentPassword,
                newPassword
            });

            toast.success("Password changed!");
            setIsPasswordDialogOpen(false);

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");

        } catch (err: any) {
            toast.error(err.message || "Failed to change password");
        }
    };

    return (
        <div className="space-y-4">
            <div>
                <h2>Settings</h2>
                <p className="text-muted-foreground">Change your personal information.</p>
            </div>

            <Card className="pb-6">
                <CardHeader className="flex gap-3 justify-between">
                    <CardTitle className="flex gap-3">
                        <div className="relative w-48 h-48">

                            {/* SHOW UPDATED AVATAR */}
                            <Avatar className="w-48 h-48">
                                <AvatarImage src={resolveAvatarUrl(parent?.avatar)}/>
                                <AvatarFallback className="text-5xl">{parent?.name?.[0]}</AvatarFallback>
                            </Avatar>

                            {/* CAMERA BUTTON */}
                            <button
                                type="button"
                                onClick={() => document.getElementById("avatarUpload")?.click()}
                                className="
                                    absolute bottom-2 right-2
                                    bg-black/70 text-white
                                    w-10 h-10 rounded-full
                                    flex items-center justify-center
                                    hover:bg-black/90
                                    transition
                                "
                            >
                                <Camera className="w-5 h-5"/>
                            </button>

                            {/* HIDDEN FILE INPUT */}
                            <input
                                id="avatarUpload"
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handlePhotoUpload}
                            />
                        </div>

                        <CardDescription className="flex flex-col justify-around text-xl font-normal h-48 py-5">
                            <span>Name: <span className="text-black">{parent?.name}</span></span>
                            <span>E-mail: <span className="text-black">{parent?.email}</span></span>
                            <span>Date of birth: <span className="text-black">{parent?.dateOfBirth}</span></span>
                            <span>Phone: <span className="text-black">{parent?.phone}</span></span>
                        </CardDescription>
                    </CardTitle>

                    <div className="flex flex-col gap-2 justify-center h-48">
                        <Button variant="outline" onClick={() => setIsEditDialogOpen(true)}>
                            Edit Profile
                        </Button>
                        <Button onClick={() => setIsPasswordDialogOpen(true)}>
                            Change Password
                        </Button>
                    </div>
                </CardHeader>
            </Card>

            {/* EDIT DIALOG */}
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
                                <Label>First Name</Label>
                                <Input value={editFirstName} onChange={(e) => setEditFirstName(e.target.value)}/>
                            </div>
                            <div className="space-y-2">
                                <Label>Last Name</Label>
                                <Input value={editLastName} onChange={(e) => setEditLastName(e.target.value)}/>
                            </div>
                        </div>
                        <div className="space-y-2">
                            <Label>Email</Label>
                            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)}/>
                        </div>
                        <div className="grid grid-cols-2 gap-4 space-y-2">
                            <div className="space-y-2">
                                <Label>Date of Birth</Label>
                                <Input type="date" value={dateOfBirth}
                                       onChange={(e) => setDateOfBirth(e.target.value)}/>
                            </div>

                            <div className="space-y-2">
                                <Label>Phone</Label>
                                <Input value={phone} onChange={(e) => setPhone(e.target.value)}/>
                            </div>
                        </div>

                        <Button className="w-full mt-4" type="submit">
                            Save changes
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>

            {/* PASSWORD DIALOG */}
            <Dialog open={isPasswordDialogOpen} onOpenChange={setIsPasswordDialogOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Change Password</DialogTitle>
                    </DialogHeader>

                    <form onSubmit={handleChangePassword} className="space-y-4">
                        <div className="space-y-2">
                            <Label>Current Password</Label>
                            <Input type="password" value={currentPassword}
                                   onChange={(e) => setCurrentPassword(e.target.value)}/>
                        </div>

                        <div className="space-y-2">
                            <Label>New Password</Label>
                            <Input type="password" value={newPassword}
                                   onChange={(e) => setNewPassword(e.target.value)}/>
                        </div>

                        <div className="space-y-2">
                            <Label>Confirm New Password</Label>
                            <Input type="password" value={confirmPassword}
                                   onChange={(e) => setConfirmPassword(e.target.value)}/>
                        </div>

                        <Button className="w-full mt-4" type="submit">
                            Change Password
                        </Button>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
