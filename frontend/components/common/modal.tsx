import { ReactNode } from "react";
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"

interface IProps {
    title?: string;
    description?: string | ReactNode;
    children: ReactNode;
    open?: boolean;
    onOpenChange?: (open: boolean) => void;
    trigger?: ReactNode;
    showCloseButton?: boolean;
}

export const Modal = ({ title, description, children, trigger, open, onOpenChange, showCloseButton = true }: IProps) => {
    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogTrigger hidden={!trigger} asChild>
                {trigger}
            </DialogTrigger>
            <DialogContent 
                showCloseButton={showCloseButton}
                // className="sm:max-w-[425px]"
            >
                <DialogHeader>
                     <DialogTitle>{title}</DialogTitle>
                     <DialogDescription hidden={!description}>
                        {description}
                    </DialogDescription>
                </DialogHeader>
                {children}
            </DialogContent>
        </Dialog>
    )
}