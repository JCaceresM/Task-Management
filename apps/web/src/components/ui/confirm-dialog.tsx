"use client";

import { ReactNode, useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

type ConfirmDialogProps = {
  trigger: ReactNode;
  title: ReactNode;
  description: ReactNode;
  onConfirm: () => Promise<void> | void;
  info?: ReactNode;
  confirmText?: string;
  cancelText?: string;
  pendingText?: string;
  confirmVariant?: React.ComponentProps<typeof Button>["variant"];
};

export function ConfirmDialog({
  trigger,
  title,
  description,
  onConfirm,
  info,
  confirmText = "Confirm",
  cancelText = "Cancel",
  pendingText = "Processing...",
  confirmVariant = "destructive",
}: ConfirmDialogProps) {
  const [open, setOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleOpenChange = (nextOpen: boolean) => {
    if (isPending) return;
    setOpen(nextOpen);
    if (!nextOpen) setError(null);
  };

  const handleConfirm = async () => {
    setError(null);
    setIsPending(true);

    try {
      await onConfirm();
      setOpen(false);
    } catch (err) {
      const message =
        err instanceof Error && err.message ? err.message : "Action failed";
      setError(message);
    } finally {
      setIsPending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent showCloseButton={!isPending}>
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        {info ? (
          <div className="rounded-md border border-border/70 bg-muted/40 p-3 text-sm">
            {info}
          </div>
        ) : null}

        {error ? (
          <p className="rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        ) : null}

        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline" disabled={isPending}>
              {cancelText}
            </Button>
          </DialogClose>
          <Button
            variant={confirmVariant}
            disabled={isPending}
            onClick={handleConfirm}
          >
            {isPending ? pendingText : confirmText}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
