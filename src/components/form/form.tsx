"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import type { Resolver } from "react-hook-form";
import type { FormProps, FormSchema } from "@/src/types/form";
import { FormFields } from "@/src/components/form/form-fields";
import { Button } from "@/src/components/ui/button";
import { ToastNotify } from "@/src/components/ui/toast";

import { cn } from "cn";

export function Form<TSchema extends FormSchema>({
  schema,
  fields,
  form: externalForm,
  defaultValues,
  onSubmit,
  onError,
  mode,
  reValidateMode,
  disabled,
  submitLabel,
  submittingLabel,
  showSubmitButton = true,
  className,
  fieldsClassName,
  containerClassName,
  submitButtonClassName,
  children
}: FormProps<TSchema>) {
  const internalForm = useForm<z.input<TSchema>, unknown, z.output<TSchema>>({
    resolver: zodResolver(schema) as Resolver<
      z.input<TSchema>,
      unknown,
      z.output<TSchema>
    >,
    defaultValues,
    mode,
    reValidateMode
  });

  const form = externalForm ?? internalForm;

  const {
    register,
    control,
    setValue,
    watch,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = form;
  const formDisabled = disabled || isSubmitting;

  const handleFormSubmit = async (data: z.output<TSchema>) => {
    try {
      const result = await onSubmit(data);

      if (!result.success) {
        ToastNotify.error(
          "Operation failed",
          result.message || "Please check your information and try again."
        );

        return;
      }

      ToastNotify.success(
        "Operation successful",
        result.message || "Your information has been saved successfully."
      );
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "Something went wrong. Please try again.";

      ToastNotify.error("Operation failed", message);
    }
  };

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit, onError)}
      noValidate
      className={cn(containerClassName ? "" : "grid gap-6", className)}
    >
      <div className={fieldsClassName}>
        <FormFields
          fields={fields}
          register={register}
          control={control}
          setValue={setValue}
          watch={watch}
          errors={errors}
          containerClassName={containerClassName}
          disabled={formDisabled}
        />
      </div>

      {children}

      {showSubmitButton && (
        <div className="flex justify-end">
          <Button
            type="submit"
            disabled={formDisabled}
            className={submitButtonClassName}
          >
            {isSubmitting ? submittingLabel : submitLabel}
          </Button>
        </div>
      )}
    </form>
  );
}
