"use client";

import * as React from "react";
import { cn } from "cn";

function Command({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="command"
      className={cn(
        "flex w-full flex-col overflow-hidden bg-background text-foreground",
        className
      )}
      {...props}
    />
  );
}

function CommandInput({ className, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      data-slot="command-input"
      className={cn(
        "h-10 w-full border-b border-border bg-transparent px-2 text-sm outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

function CommandList({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="command-list"
      role="listbox"
      className={cn(
        "max-h-60 overflow-y-auto overflow-x-hidden outline-none",
        className
      )}
      {...props}
    />
  );
}

function CommandEmpty({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="command-empty"
      role="status"
      aria-live="polite"
      className={cn(
        "py-6 text-center text-sm text-muted-foreground",
        className
      )}
      {...props}
    />
  );
}

function CommandGroup({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="command-group"
      className={cn("overflow-hidden p-1", className)}
      {...props}
    />
  );
}

interface CommandItemProps extends React.ComponentProps<"div"> {
  active?: boolean;
  disabled?: boolean;
}

function CommandItem({
  className,
  active = false,
  disabled = false,
  ...props
}: CommandItemProps) {
  return (
    <div
      data-slot="command-item"
      role="option"
      aria-disabled={disabled}
      aria-selected={active}
      data-active={active}
      data-disabled={disabled}
      tabIndex={-1}
      className={cn(
        "flex w-full items-center gap-2 rounded-md  py-3 text-left text-sm outline-none transition-colors",
        "data-[active=true]:bg-accent data-[active=true]:text-accent-foreground",
        "hover:bg-accent hover:text-accent-foreground",
        "data-[disabled=true]:pointer-events-none data-[disabled=true]:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export {
  Command,
  CommandInput,
  CommandList,
  CommandEmpty,
  CommandGroup,
  CommandItem
};
