import React, { ReactNode, ComponentProps } from "react"
import {
    AlertDialog,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogFooter,
    AlertDialogCancel,
    AlertDialogAction
} from "./alert-dialog"

interface ReusableDialogProps extends ComponentProps<typeof AlertDialogContent> {
    open: boolean
    onOpenChange: (open: boolean) => void
    title: string
    description?: ReactNode

    cancelText?: string
    actionText?: string
    onAction?: () => void
    actionVariant?: "destructive" | "default"
}

export function ReusableAlertDialog({
                                        open,
                                        onOpenChange,
                                        title,
                                        description,
                                        className,

                                        cancelText = "Cancel",
                                        actionText = "Confirm",
                                        onAction,
                                        actionVariant = "default",

                                        ...props
                                    }: ReusableDialogProps) {
    return (
        <AlertDialog open={open} onOpenChange={onOpenChange}>
            <AlertDialogContent className={className} {...props}>
                <AlertDialogHeader>
                    <AlertDialogTitle>{title}</AlertDialogTitle>
                    {description && (
                        <AlertDialogDescription>
                            {description}
                        </AlertDialogDescription>
                    )}
                </AlertDialogHeader>

                <AlertDialogFooter>
                    <AlertDialogCancel>{cancelText}</AlertDialogCancel>
                    <AlertDialogAction
                        onClick={onAction}
                        className={
                            actionVariant === "destructive"
                                ? "bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                : undefined
                        }
                    >
                        {actionText}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
