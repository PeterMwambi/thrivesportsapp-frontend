"use client";

import { useEffect, useMemo, useState } from "react";
import { Controller } from "react-hook-form";
import {
  Check,
  ChevronDown,
  Loader2,
  RefreshCw,
  Search,
  X
} from "lucide-react";

import type {
  ControlledRegistryInputProps,
  FieldOption,
  MultiSelectField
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
  CommandList
} from "@/src/components/ui/command";

import { cn } from "cn";
import { inputClassName } from "./text-input";

type MultiSelectInputProps = ControlledRegistryInputProps<any>;

type MultiSelectFieldProps = Omit<MultiSelectInputProps, "field"> & {
  field: MultiSelectField<any>;
};

export function MultiSelectInput(props: MultiSelectInputProps) {
  if (props.field.type !== "multi-select") return null;

  return <MultiSelectFieldInput {...props} field={props.field} />;
}

function MultiSelectFieldInput({
  field,
  control,
  disabled,
  error
}: MultiSelectFieldProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [asyncOptions, setAsyncOptions] = useState<FieldOption[] | null>(null);
  const [optionCache, setOptionCache] = useState<Map<string, FieldOption>>(
    new Map()
  );
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [retryKey, setRetryKey] = useState(0);

  const searchable = field.searchable ?? Boolean(field.loadOptions);
  const debounceMs = field.debounceMs ?? 300;
  const isDisabled = disabled || field.disabled;

  const options = asyncOptions ?? field.options ?? [];

  useEffect(() => {
    if (!open || !field.loadOptions) return;
    if (field.loadOnOpen === false && !search.trim()) return;

    let active = true;

    const timeout = window.setTimeout(
      async () => {
        setLoading(true);
        setLoadError(false);

        try {
          const result = await field.loadOptions!(search);

          if (!active) return;

          setAsyncOptions(result);

          setOptionCache((current) => {
            const next = new Map(current);

            result.forEach((option) => {
              next.set(String(option.value), option);
            });

            return next;
          });
        } catch {
          if (!active) return;

          setLoadError(true);
          setAsyncOptions([]);
        } finally {
          if (active) setLoading(false);
        }
      },
      search.trim() ? debounceMs : 0
    );

    return () => {
      active = false;
      window.clearTimeout(timeout);
    };
  }, [open, search, retryKey, field.loadOptions, field.loadOnOpen, debounceMs]);

  useEffect(() => {
    if (!field.options) return;

    setOptionCache((current) => {
      const next = new Map(current);

      field.options?.forEach((option) => {
        next.set(String(option.value), option);
      });

      return next;
    });
  }, [field.options]);

  const localOptions = useMemo(() => {
    if (!searchable || field.loadOptions) return options;

    return options.filter((option) =>
      option.label.toLowerCase().includes(search.trim().toLowerCase())
    );
  }, [options, search, searchable, field.loadOptions]);

  return (
    <Controller
      name={field.name}
      control={control}
      render={({ field: controllerField }) => {
        const selectedValues: Array<string | number> = Array.isArray(
          controllerField.value
        )
          ? controllerField.value
          : [];

        const selectedOptions = selectedValues.map((value) => {
          const key = String(value);

          return (
            optionCache.get(key) ??
            options.find((option) => String(option.value) === key) ?? {
              label: `Option ${value}`,
              value
            }
          );
        });

        const toggleOption = (option: FieldOption) => {
          if (option.disabled || isDisabled) return;

          const selected = selectedValues.some(
            (value) => String(value) === String(option.value)
          );

          const nextValues = selected
            ? selectedValues.filter(
                (value) => String(value) !== String(option.value)
              )
            : [...selectedValues, option.value];

          controllerField.onChange(nextValues);
        };

        const removeOption = (value: string | number) => {
          if (isDisabled) return;

          controllerField.onChange(
            selectedValues.filter((item) => String(item) !== String(value))
          );
        };

        return (
          <div className="grid gap-2">
            {selectedOptions.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {selectedOptions.map((option) => (
                  <span
                    key={String(option.value)}
                    className="inline-flex max-w-full items-center gap-1 rounded-md bg-primary/10 px-2 py-1 text-xs text-primary"
                  >
                    <span className="truncate">{option.label}</span>

                    <button
                      type="button"
                      disabled={isDisabled}
                      onClick={() => removeOption(option.value)}
                      aria-label={`Remove ${option.label}`}
                      className="shrink-0 rounded-sm hover:bg-primary/15 disabled:opacity-50"
                    >
                      <X className="size-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <Popover
              open={open}
              onOpenChange={(nextOpen) => {
                setOpen(nextOpen);

                if (!nextOpen) setSearch("");
              }}
            >
              <PopoverTrigger asChild>
                <button
                  type="button"
                  disabled={isDisabled}
                  aria-expanded={open}
                  aria-invalid={Boolean(error)}
                  className={cn(
                    inputClassName,
                    "flex min-h-11 items-center justify-between gap-2 text-left",
                    "disabled:cursor-not-allowed disabled:opacity-60",
                    error && "border-destructive focus:border-destructive"
                  )}
                >
                  <span
                    className={cn(
                      "truncate",
                      !selectedValues.length && "text-muted-foreground"
                    )}
                  >
                    {selectedValues.length
                      ? `${selectedValues.length} selected`
                      : field.placeholder || "Select options"}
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
                        placeholder="Search..."
                        value={search}
                        onChange={(event) => setSearch(event.target.value)}
                      />
                    </div>
                  )}

                  <CommandList>
                    {loading && (
                      <div className="flex items-center justify-center py-5">
                        <Loader2 className="size-4 animate-spin text-muted-foreground" />
                      </div>
                    )}

                    {!loading && loadError && (
                      <div className="flex flex-col items-center gap-2 py-5">
                        <span className="text-xs text-destructive">
                          Unable to load options.
                        </span>

                        <button
                          type="button"
                          onClick={() => setRetryKey((current) => current + 1)}
                          className="inline-flex items-center gap-1 text-xs text-primary hover:underline"
                        >
                          <RefreshCw className="size-3" />
                          Retry
                        </button>
                      </div>
                    )}

                    {!loading && !loadError && (
                      <>
                        {localOptions.length === 0 ? (
                          <CommandEmpty>
                            {field.emptyMessage || "No options found."}
                          </CommandEmpty>
                        ) : (
                          <CommandGroup>
                            <div className="grid gap-0.5 p-1">
                              {localOptions.map((option) => {
                                const selected = selectedValues.some(
                                  (value) =>
                                    String(value) === String(option.value)
                                );

                                return (
                                  <button
                                    key={String(option.value)}
                                    type="button"
                                    disabled={option.disabled || isDisabled}
                                    onClick={() => toggleOption(option)}
                                    aria-pressed={selected}
                                    className={cn(
                                      "flex w-full items-center justify-between gap-3 rounded-lg px-2 py-2 text-left text-sm outline-none",
                                      "hover:bg-accent hover:text-accent-foreground",
                                      "focus-visible:bg-accent focus-visible:text-accent-foreground",
                                      "disabled:pointer-events-none disabled:opacity-50"
                                    )}
                                  >
                                    <span className="truncate">
                                      {option.label}
                                    </span>

                                    <Check
                                      className={cn(
                                        "size-4 shrink-0 text-primary",
                                        selected ? "opacity-100" : "opacity-0"
                                      )}
                                    />
                                  </button>
                                );
                              })}
                            </div>
                          </CommandGroup>
                        )}
                      </>
                    )}
                  </CommandList>
                </Command>
              </PopoverContent>
            </Popover>
          </div>
        );
      }}
    />
  );
}
