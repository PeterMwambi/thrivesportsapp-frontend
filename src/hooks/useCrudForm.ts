"use client";

import { useState } from "react";

import {
  useMutation,
  useQueryClient,
  type QueryKey
} from "@tanstack/react-query";

import {
  useForm,
  type DefaultValues,
  type Resolver,
  type FieldPath,
  type FieldValues,
  type UseFormProps,
  type UseFormReturn
} from "react-hook-form";

import { zodResolver } from "@hookform/resolvers/zod";

import { useAuthUser } from "@/src/components/auth/shield";

import type {
  FormSchema,
  FormInput,
  FormOutput,
  SubmitResults
} from "@/src/types/form";

import z from "zod";

export type CrudSchema = FormSchema;

type CrudAction = "add" | "update" | "delete";

export type IdEntity<T> = T & {
  id: number;
};

export interface CrudController<TSchema extends CrudSchema> {
  open: boolean;
  action: CrudAction;
  isSelected: boolean;

  selectedItem: IdEntity<FormOutput<TSchema>> | null;

  form: UseFormReturn<FormInput<TSchema>, unknown, FormOutput<TSchema>>;

  openAdd(): void;
  openEdit(item: IdEntity<FormOutput<TSchema>>): void;
  openDelete(item: IdEntity<FormOutput<TSchema>>): void;

  close(): void;

  handleSubmit(data: FormOutput<TSchema>): Promise<SubmitResults>;
  handleDelete(): Promise<SubmitResults>;

  executeAction(actionFn: () => Promise<SubmitResults>): Promise<SubmitResults>;

  editValues?: IdEntity<FormOutput<TSchema>>;

  isSubmitting: boolean;
  isDeleting: boolean;
  isActionPending: boolean;
}

export interface UseCrudFormProps<TSchema extends CrudSchema> {
  schema: TSchema;

  addFn?: (data: FormOutput<TSchema>) => Promise<SubmitResults>;

  updateFn?: (id: number, data: FormOutput<TSchema>) => Promise<SubmitResults>;

  deleteFn?: (item: IdEntity<FormOutput<TSchema>>) => Promise<SubmitResults>;

  queryKey?: QueryKey;
  queryKeys?: QueryKey[];

  onClose?: () => void;
  onDeleteSuccess?: () => void;

  formOptions?: UseFormProps<FormInput<TSchema>, unknown, FormOutput<TSchema>>;

  defaultValues?: DefaultValues<FormInput<TSchema>>;

  canWrite?: boolean;
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Something went wrong. Please try again.";
}

export function useCrudForm<TSchema extends CrudSchema>({
  schema,
  addFn,
  updateFn,
  deleteFn,
  onClose,
  onDeleteSuccess,
  queryKey,
  queryKeys,
  formOptions,
  defaultValues: crudDefaults,
  canWrite: canWriteOverride
}: UseCrudFormProps<TSchema>): CrudController<TSchema> {
  const user = useAuthUser();

  const canWrite = canWriteOverride ?? user?.role === "administrator";

  const [open, setOpen] = useState(false);

  const [selectedItem, setSelectedItem] = useState<IdEntity<
    FormOutput<TSchema>
  > | null>(null);

  const [action, setAction] = useState<CrudAction>("add");

  const isSelected = Boolean(selectedItem);

  const queryClient = useQueryClient();

  const form = useForm<FormInput<TSchema>, unknown, FormOutput<TSchema>>({
    ...formOptions,

    defaultValues: crudDefaults,

    mode: formOptions?.mode ?? "onChange",

    reValidateMode: formOptions?.reValidateMode ?? "onChange",

    resolver: zodResolver(schema) as Resolver<
      FormInput<TSchema>,
      unknown,
      FormOutput<TSchema>
    >
  });

  const ensureWriteAccess = () => {
    if (!canWrite) {
      throw new Error("You do not have permission to perform this operation.");
    }
  };

  const invalidate = async () => {
    if (queryKeys?.length) {
      await Promise.all(
        queryKeys.map((key) => queryClient.invalidateQueries({ queryKey: key }))
      );

      return;
    }

    if (queryKey) {
      await queryClient.invalidateQueries({ queryKey });
    }
  };

  const handleMutationSuccess = async (result: SubmitResults) => {
    if (result.success) {
      await invalidate();
    }
  };

  const addMutation = useMutation({
    mutationFn: async (data: FormOutput<TSchema>) => {
      ensureWriteAccess();

      if (!addFn) {
        throw new Error("addFn is required.");
      }

      return addFn(data);
    },
    onSuccess: handleMutationSuccess
  });

  const updateMutation = useMutation({
    mutationFn: async ({
      id,
      data
    }: {
      id: number;
      data: FormOutput<TSchema>;
    }) => {
      ensureWriteAccess();

      if (!updateFn) {
        throw new Error("updateFn is required.");
      }

      return updateFn(id, data);
    },
    onSuccess: handleMutationSuccess
  });

  const deleteMutation = useMutation({
    mutationFn: async (item: IdEntity<FormOutput<TSchema>>) => {
      ensureWriteAccess();

      if (!deleteFn) {
        throw new Error("deleteFn is required.");
      }

      return deleteFn(item);
    },
    onSuccess: handleMutationSuccess
  });

  // Generic mutation for custom CRUD operations.
  const actionMutation = useMutation({
    mutationFn: async (actionFn: () => Promise<SubmitResults>) => {
      ensureWriteAccess();

      return actionFn();
    },
    onSuccess: handleMutationSuccess
  });

  const openAdd = () => {
    if (!canWrite) return;

    setAction("add");
    setSelectedItem(null);

    form.reset(crudDefaults);

    setOpen(true);
  };

  const openEdit = (item: IdEntity<FormOutput<TSchema>>) => {
    if (!canWrite) return;

    setAction("update");
    setSelectedItem(item);

    form.reset(item as unknown as FormInput<TSchema>);

    setOpen(true);
  };

  const openDelete = (item: IdEntity<FormOutput<TSchema>>) => {
    if (!canWrite) return;

    setAction("delete");
    setSelectedItem(item);

    setOpen(true);
  };

  const close = () => {
    setOpen(false);
    setSelectedItem(null);
    setAction("add");

    form.reset(crudDefaults);

    onClose?.();
  };

  const handleSubmit = async (
    data: z.output<TSchema>
  ): Promise<SubmitResults> => {
    try {
      ensureWriteAccess();

      form.clearErrors();

      const result =
        isSelected && selectedItem
          ? await updateMutation.mutateAsync({
              id: selectedItem.id,
              data
            })
          : await addMutation.mutateAsync(data);

      if (!result.success) {
        applyServerErrors(form, result.errors);
      }

      if (result.success) {
        close();
      }

      return result;
    } catch (error) {
      return {
        success: false,
        message: getErrorMessage(error)
      };
    }
  };

  const handleDelete = async (): Promise<SubmitResults> => {
    try {
      ensureWriteAccess();

      if (!selectedItem) {
        throw new Error("No item selected.");
      }

      const result = await deleteMutation.mutateAsync(selectedItem);

      if (result.success) {
        close();
        onDeleteSuccess?.();
      }

      return result;
    } catch (error) {
      return {
        success: false,
        message: getErrorMessage(error)
      };
    }
  };

  // Execute a custom operation using the shared mutation lifecycle.
  const executeAction = async (
    actionFn: () => Promise<SubmitResults>
  ): Promise<SubmitResults> => {
    try {
      return await actionMutation.mutateAsync(actionFn);
    } catch (error) {
      return {
        success: false,
        message: getErrorMessage(error)
      };
    }
  };

  return {
    open,
    action,
    isSelected,
    selectedItem,

    form,

    openAdd,
    openEdit,
    openDelete,

    close,

    handleSubmit,
    handleDelete,
    executeAction,

    editValues: selectedItem ?? undefined,

    isSubmitting: addMutation.isPending || updateMutation.isPending,

    isDeleting: deleteMutation.isPending,

    isActionPending: actionMutation.isPending
  };
}

function applyServerErrors<
  TInput extends FieldValues,
  TContext,
  TOutput extends FieldValues
>(
  form: UseFormReturn<TInput, TContext, TOutput>,
  errors?: Record<string, string | string[]>
) {
  if (!errors) return;

  Object.entries(errors).forEach(([field, messages]) => {
    const message = Array.isArray(messages) ? messages[0] : messages;

    if (!message) return;

    form.setError(field as FieldPath<TInput>, {
      type: "server",
      message
    });
  });
}
