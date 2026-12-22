"use client";

import { useEffect, useState } from "react";
import { Controller } from "react-hook-form";

import { Check, ChevronDown, Loader2, RefreshCw, Search } from "lucide-react";

import type {
  ControlledRegistryInputProps,
  FieldOption
} from "@/src/types/form";

import {
  Popover,
  PopoverContent,
  PopoverTrigger
} from "@/src/components/ui/popover";

import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList
} from "@/src/components/ui/command";

import { cn } from "cn";
import { inputClassName } from "./text-input";

export function SelectInput({
  field,
  control,
  disabled,
  error
}: ControlledRegistryInputProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");

  const [asyncOptions, setAsyncOptions] = useState<FieldOption[] | null>(null);

  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);
  const [selectedOption, setSelectedOption] = useState<FieldOption | null>(
    null
  );

  if (field.type !== "select") return null;

  const searchable = field.searchable ?? Boolean(field.loadOptions);
  const debounceMs = field.debounceMs ?? 300;

  const options = asyncOptions ?? field.options ?? [];

  useEffect(() => {
    if (!field.loadOptions) return;

    if (field.dependencyId == null && field.disabled) {
      setAsyncOptions([]);
      return;
    }

    if (field.loadOnOpen === false && !search.trim()) return;

    let active = true;

    const timeout = window.setTimeout(
      async () => {
        setLoading(true);
        setLoadError(false);

        try {
          const result = await field.loadOptions!(
            search,
            field.dependencyId ?? undefined
          );

          if (active) {
            setAsyncOptions(result);
          }
        } catch {
          if (active) {
            setLoadError(true);
            setAsyncOptions([]);
          }
        } finally {
          if (active) {
            setLoading(false);
          }
        }
      },
      search ? debounceMs : 0
    );

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [
    search,
    retryKey,
    field.loadOptions,
    field.loadOnOpen,
    field.dependencyId,
    field.disabled,
    debounceMs
  ]);

  const filteredOptions = field.loadOptions
    ? options
    : options.filter((option) =>
        option.label.toLowerCase().includes(search.toLowerCase())
      );

  return (
    <Controller
      name={field.name}
      control={control}
      render={({ field: controllerField, fieldState }) => {
        const selectedValue =
          controllerField.value === null || controllerField.value === undefined
            ? ""
            : String(controllerField.value);

        const currentSelectedOption =
          selectedOption && String(selectedOption.value) === selectedValue
            ? selectedOption
            : options.find((option) => String(option.value) === selectedValue);

        const selectedLabel = currentSelectedOption?.label;

        const handleSelect = (option: FieldOption) => {
          const value =
            typeof option.value === "number" ||
            (typeof option.value === "string" &&
              option.value.trim() !== "" &&
              !isNaN(Number(option.value)))
              ? Number(option.value)
              : option.value;

          controllerField.onChange(value);

          setSelectedOption({
            ...option,
            value
          });

          setOpen(false);
          setSearch("");

          controllerField.onBlur();
        };
        return (
          <Popover
            open={open}
            onOpenChange={(nextOpen) => {
              setOpen(nextOpen);

              if (!nextOpen) {
                controllerField.onBlur();
                setSearch("");
              }
            }}
          >
            <PopoverTrigger asChild>
              <button
                ref={controllerField.ref}
                id={String(field.name)}
                type="button"
                disabled={disabled || field.disabled}
                onBlur={controllerField.onBlur}
                aria-invalid={!!(fieldState.error || error)}
                aria-expanded={open}
                aria-haspopup="listbox"
                className={cn(
                  inputClassName,
                  "flex items-center justify-between gap-2 text-left text-sm text-foreground outline-none",
                  "focus-visible:outline-none",
                  "disabled:cursor-not-allowed disabled:opacity-60",
                  "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/10",
                  !selectedLabel && "text-muted-foreground",
                  field.className
                )}
              >
                <span className="truncate">
                  {selectedLabel || field.placeholder || "Select an option"}
                </span>

                <ChevronDown className="size-4 shrink-0 text-muted-foreground" />
              </button>
            </PopoverTrigger>

            <PopoverContent
              align="start"
              sideOffset={6}
              className={cn(
                "w-(--radix-popover-trigger-width) min-w-52",
                "rounded-2xl",
                "border border-input",
                "text-foreground",
                "p-1.5",
                "shadow-lg shadow-black/5",
                "outline-none"
              )}
              onOpenAutoFocus={(event) => {
                if (searchable) {
                  event.preventDefault();
                }
              }}
            >
              <Command>
                {searchable && (
                  <div className="flex items-center rounded-xl border-b border-border px-3">
                    <Search className="mr-2 size-4 shrink-0 text-muted-foreground" />

                    <CommandInput
                      autoFocus
                      value={search}
                      onChange={(event) => setSearch(event.target.value)}
                      placeholder="Search options..."
                      aria-label={`Search ${field.label}`}
                    />
                  </div>
                )}

                <CommandList>
                  {loading && (
                    <div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
                      <Loader2 className="size-4 animate-spin" />
                      {field.loadingMessage ?? "Loading options..."}
                    </div>
                  )}

                  {!loading && loadError && (
                    <div className="flex flex-col items-center gap-2 px-4 py-6 text-center">
                      <p className="text-sm text-destructive">
                        Unable to load options.
                      </p>

                      <button
                        type="button"
                        onClick={() => setRetryKey((value) => value + 1)}
                        className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline"
                      >
                        <RefreshCw className="size-3.5" />
                        Try again
                      </button>
                    </div>
                  )}

                  {!loading && !loadError && filteredOptions.length === 0 && (
                    <CommandEmpty>
                      {field.emptyMessage ?? "No options found."}
                    </CommandEmpty>
                  )}

                  {!loading && !loadError && filteredOptions.length > 0 && (
                    <CommandGroup>
                      {filteredOptions.map((option) => {
                        const isSelected =
                          selectedValue === String(option.value);

                        return (
                          <CommandItem
                            key={String(option.value)}
                            disabled={option.disabled}
                            aria-selected={isSelected}
                            className="rounded-lg"
                            onClick={() => handleSelect(option)}
                          >
                            <Check
                              className={cn(
                                "size-4 shrink-0 text-primary",
                                isSelected ? "opacity-100" : "opacity-0"
                              )}
                            />

                            <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                              <span className="truncate text-sm font-medium text-foreground">
                                {option.label}
                              </span>

                              {option.description && (
                                <span className="truncate text-xs font-normal mt-2 text-muted-foreground">
                                  {option.description}
                                </span>
                              )}
                            </div>
                          </CommandItem>
                        );
                      })}
                    </CommandGroup>
                  )}
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        );
      }}
    />
  );
}
