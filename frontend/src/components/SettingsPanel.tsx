import {Parent} from "../types/index.js";
import React, {useEffect, useState} from "react";
import {Card, CardDescription, CardHeader, CardTitle} from "./ui/card.js";
import {Avatar, AvatarFallback, AvatarImage} from "./ui/avatar.js";
import {CardGroup} from "react-bootstrap";
import {Button} from "./ui/button.js";

interface CollectionsPanelProps {
    currentParent: Parent;
}

export function SettingsPanel({currentParent}: CollectionsPanelProps) {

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
                        <Button variant="outline" padding="xxl">
                            Edit Profile
                        </Button>
                        <Button>
                            Change Password
                        </Button>
                    </CardGroup>
                </CardHeader>
            </Card>
        </div>
    )
        ;
}
