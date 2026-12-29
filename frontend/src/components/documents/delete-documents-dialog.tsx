"use client";

import React from "react";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ApiError, deleteDocument } from "@/services/api";

type Target = { id: string; name: string };

export function DeleteDocumentsDialog({
  targets,
  onClose,
  onDeleted,
}: {
  targets: Target[];
  onClose: () => void;
  onDeleted: (ids: string[]) => void;
}) {
  const [isDeleting, setIsDeleting] = React.useState(false);
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  const hasErrors = targets.some((target) => errors[target.id]);

  function close() {
    if (isDeleting) return;
    setErrors({});
    onClose();
  }

  async function confirmDelete() {
    setIsDeleting(true);
    setErrors({});
    const deleted: string[] = [];
    const failed: Record<string, string> = {};

    for (const { id } of targets) {
      try {
        await deleteDocument(id);
        deleted.push(id);
      } catch (error) {
        // Already gone counts as deleted.
        if (error instanceof ApiError && error.status === 404) deleted.push(id);
        else failed[id] = (error as Error).message;
      }
    }

    setErrors(failed);
    setIsDeleting(false);

    const failures = Object.keys(failed).length;
    if (deleted.length) toast.success(`Deleted ${deleted.length} document${deleted.length === 1 ? "" : "s"}`);
    if (failures) toast.error(`${failures} document${failures === 1 ? "" : "s"} could not be deleted`);
    onDeleted(deleted);
  }

  return (
    <Dialog open={targets.length > 0} onOpenChange={(open) => !open && close()}>
      <DialogContent showCloseButton={!isDeleting}>
        <DialogHeader>
          <DialogTitle>
            {targets.length === 1 ? "Delete this document?" : `Delete ${targets.length} documents?`}
          </DialogTitle>
          <DialogDescription className="text-slate-600">
            This permanently removes the document and its indexed content. It cannot be undone.
          </DialogDescription>
        </DialogHeader>
        <ul className="max-h-48 space-y-2 overflow-y-auto">
          {targets.map((target) => (
            <li key={target.id} className="break-all">
              <span className="font-medium">{target.name}</span>
              {errors[target.id] && (
                <span role="alert" className="block text-xs text-red-700">
                  {errors[target.id]}
                </span>
              )}
            </li>
          ))}
        </ul>
        <DialogFooter>
          <Button variant="outline" onClick={close} disabled={isDeleting}>
            Cancel
          </Button>
          <Button
            className="bg-destructive text-white hover:bg-destructive/90"
            onClick={confirmDelete}
            disabled={isDeleting}
          >
            {isDeleting && <Loader2 className="animate-spin" />}
            {isDeleting ? "Deleting..." : hasErrors ? "Retry delete" : "Delete"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
