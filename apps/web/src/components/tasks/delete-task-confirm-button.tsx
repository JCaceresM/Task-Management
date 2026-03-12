"use client";

import { deleteTaskAction } from "@/app/[locale]/tasks/actions";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";

type DeleteTaskConfirmButtonProps = {
  taskId: string;
  taskTitle?: string | null;
  redirectTo?: string;
  triggerLabel?: string;
  triggerVariant?: React.ComponentProps<typeof Button>["variant"];
  triggerSize?: React.ComponentProps<typeof Button>["size"];
  className?: string;
};

export function DeleteTaskConfirmButton({
  taskId,
  taskTitle,
  redirectTo,
  triggerLabel = "Delete",
  triggerVariant = "destructive",
  triggerSize = "sm",
  className,
}: DeleteTaskConfirmButtonProps) {
  const router = useRouter();
  const t = useTranslations("Tasks");

  const handleConfirmDelete = async () => {
    const result = await deleteTaskAction(taskId);
    if (!result.success) {
      throw new Error(result.error ?? "Failed to delete task");
    }

    if (redirectTo) {
      router.replace(redirectTo);
    }
    router.refresh();
  };

  return (
    <ConfirmDialog
      title={t("confirmDeletion")}
      description={t("actionCannotBeUndone")}
      info={
        <div className="space-y-1">
          <p className="text-xs text-muted-foreground">{t("titleLabel")}</p>
          <p className="font-medium">{taskTitle || taskId}</p>
        </div>
      }
      trigger={
        <Button
          type="button"
          variant={triggerVariant}
          size={triggerSize}
          className={className}
        >
          {triggerLabel}
        </Button>
      }
      confirmText={t("delete")}
      cancelText={t("cancel", { fallback: "Cancel" })}
      pendingText={t("deleting", { fallback: "Deleting..." })}
      confirmVariant="destructive"
      onConfirm={handleConfirmDelete}
    />
  );
}
