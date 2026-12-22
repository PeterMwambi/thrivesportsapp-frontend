"use client";

import type { ReactNode } from "react";

import { AlertTriangle, LoaderCircle, Plus, Save, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { Modal } from "@/src/components/ui/modal";
import { Button } from "@/src/components/ui/button";
import { Form } from "@/src/components/form/form";

import type { CrudController, CrudSchema } from "@/src/hooks/useCrudForm";

import type { FormField, FormInput } from "@/src/types/form";
import { ToastNotify } from "../ui/toast";

interface CrudFormModalProps<TSchema extends CrudSchema> {
  crud: CrudController<TSchema>;

  schema: TSchema;
  fields: FormField<FormInput<TSchema>>[];

  resourceName: string;

  additionalContent?: ReactNode;

  canWrite?: boolean;
}

export function CrudFormModal<TSchema extends CrudSchema>({
  crud,
  schema,
  fields,
  resourceName,
  additionalContent,
  canWrite = true
}: CrudFormModalProps<TSchema>) {
  const isEditing = crud.action === "update";
  const isDeleting = crud.action === "delete";

  const resource = resourceName.toLowerCase();

  const title = isDeleting
    ? `Delete ${resourceName}`
    : isEditing
      ? `Edit ${resourceName}`
      : `Add ${resourceName}`;

  const description = isDeleting
    ? `Confirm that you want to delete this ${resource}.`
    : isEditing
      ? `Update the details of this ${resource}.`
      : `Enter the details to create a new ${resource}.`;

  const handleDelete = async () => {
    const result = await crud.handleDelete();

    if (!result.success) {
      ToastNotify.error("Something unexpected Happened!", result.message);
      return;
    }

    ToastNotify.success("Successful", result.message);
  };

  if (!canWrite || !crud.open) {
    return null;
  }

  return (
    <Modal
      isOpen={crud.open}
      onClose={crud.close}
      title={title}
      description={description}
      size={isDeleting ? "small" : "large"}
    >
      {isDeleting ? (
        <div className="grid gap-6">
          <div className="flex items-start gap-3 rounded-lg border border-destructive/20 bg-destructive/5 p-4">
            <AlertTriangle className="mt-0.5 size-5 shrink-0 text-destructive" />

            <div className="min-w-0">
              <p className="text-sm font-medium text-foreground">
                Are you sure you want to delete this {resource}?
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                This action cannot be undone.
              </p>
            </div>
          </div>

          <div className="flex flex-col-reverse justify-end gap-3 sm:flex-row">
            <Button
              type="button"
              variant="outline"
              onClick={crud.close}
              disabled={crud.isDeleting}
            >
              Cancel
            </Button>

            <Button
              type="button"
              variant="destructive"
              onClick={handleDelete}
              disabled={crud.isDeleting}
            >
              {crud.isDeleting ? (
                <>
                  <LoaderCircle className="size-4 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="size-4" />
                  Yes, delete
                </>
              )}
            </Button>
          </div>
        </div>
      ) : (
        <Form<TSchema>
          key={crud.action}
          schema={schema}
          fields={fields}
          form={crud.form}
          onSubmit={crud.handleSubmit}
          submitLabel={
            <>
              {isEditing ? (
                <Save className="size-4" />
              ) : (
                <Plus className="size-4" />
              )}
              {isEditing ? "Save changes" : "Add"}
            </>
          }
          submittingLabel={
            <>
              <LoaderCircle className="size-4 animate-spin" />
              {isEditing ? "Saving changes..." : "Adding..."}
            </>
          }
          submitButtonClassName="w-full !text-white !rounded-xl"
          className="grid gap-6"
        >
          {additionalContent}
        </Form>
      )}
    </Modal>
  );
}

export default CrudFormModal;
