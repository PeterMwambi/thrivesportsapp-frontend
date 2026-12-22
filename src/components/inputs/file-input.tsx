"use client";

import { useEffect, useState } from "react";
import type { DragEvent } from "react";

import type { RegistryInputProps } from "@/src/types/form";

import { Input } from "@/src/components/ui/input";
import { Button } from "@/src/components/ui/button";

import { ImagePlus, RotateCcw, Trash2, UserRound } from "lucide-react";

export function FileInput({
  field,
  register,
  setValue,
  watch,
  disabled,
  error
}: RegistryInputProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const imageValue = watch(field.name);

  const selectedImage =
    typeof File !== "undefined" && imageValue instanceof File
      ? imageValue
      : null;

  const removeImage = watch("remove_image") as boolean;
  const currentImage = field.type === "file" ? field.currentImageUrl : null;
  const isDisabled = disabled || field.disabled;

  const registration = register(field.name);

  useEffect(() => {
    if (!selectedImage) {
      setPreview(null);
      return;
    }

    const url = URL.createObjectURL(selectedImage);
    setPreview(url);

    return () => URL.revokeObjectURL(url);
  }, [selectedImage]);

  const imageUrl = preview || (!removeImage ? currentImage : null);

  const updateImage = (file: File | null) => {
    setValue(field.name, file as never, {
      shouldDirty: true,
      shouldValidate: true
    });

    setValue("remove_image" as never, false as never, {
      shouldDirty: true,
      shouldValidate: true
    });
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);

    if (isDisabled) return;

    const file = event.dataTransfer.files?.[0];

    if (file) updateImage(file);
  };

  const handleRemove = () => {
    setValue(field.name, null as never, {
      shouldDirty: true,
      shouldValidate: true
    });

    setValue(
      "remove_image" as never,
      (!removeImage && !!currentImage) as never,
      {
        shouldDirty: true,
        shouldValidate: true
      }
    );
  };

  return (
    <div className="space-y-2">
      <div
        role="button"
        tabIndex={isDisabled ? -1 : 0}
        aria-label="Upload profile image"
        onClick={() => {
          if (!isDisabled) {
            document.getElementById(String(field.name))?.click();
          }
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            if (!isDisabled) {
              document.getElementById(String(field.name))?.click();
            }
          }
        }}
        onDrop={handleDrop}
        onDragOver={(event) => {
          event.preventDefault();
          if (!isDisabled) setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        className={`flex flex-col items-center gap-5 rounded-lg border border-dashed p-3 transition-colors ${
          isDragging
            ? "border-primary bg-primary/5"
            : "border-border hover:border-primary/60"
        } ${isDisabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}`}
      >
        <div className="flex size-40 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt="Profile"
              className="size-full object-cover"
            />
          ) : (
            <UserRound className="size-9 text-muted-foreground" />
          )}
        </div>
        <div className="min-w-0 flex flex-col items-center">
          <ImagePlus className="size-5 shrink-0 text-muted-foreground" />

          <p className="truncate text-sm font-medium">
            {selectedImage?.name ||
              (imageUrl ? "Profile image" : "Add profile image")}
          </p>
          <p className="text-xs text-muted-foreground">
            {isDragging ? "Drop image here" : "JPG, PNG or WEBP · Max 5 MB"}
          </p>
        </div>
      </div>

      <Input
        id={String(field.name)}
        type="file"
        accept={field.type === "file" ? field.accept : undefined}
        multiple={false}
        disabled={isDisabled}
        aria-invalid={!!error}
        className="hidden"
        name={registration.name}
        ref={registration.ref}
        onBlur={registration.onBlur}
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];

          if (!file) return;

          setValue(field.name, file as never, {
            shouldDirty: true,
            shouldValidate: true
          });

          setValue("remove_image" as never, false as never, {
            shouldDirty: true,
            shouldValidate: true
          });

          event.currentTarget.value = "";
        }}
      />

      {error && (
        <p className="text-xs text-destructive" role="alert">
          {error}
        </p>
      )}

      {(selectedImage || currentImage) && (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={isDisabled}
            onClick={handleRemove}
            className={
              removeImage ? "" : "text-destructive hover:text-destructive"
            }
          >
            {removeImage ? (
              <>
                <RotateCcw className="mr-2 size-4" />
                Undo removal
              </>
            ) : (
              <>
                <Trash2 className="mr-2 size-4" />
                Remove image
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}
