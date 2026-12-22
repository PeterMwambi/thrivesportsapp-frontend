"use client";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";

interface ActivityTasksInputProps {
  tasks: string[];
  disabled?: boolean;
  onChange: (tasks: string[]) => void;
}

export function ActivityTasksInput({
  tasks,
  disabled,
  onChange
}: ActivityTasksInputProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">Tasks</span>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          onClick={() => onChange([...tasks, ""])}
          className="border-foreground text-foreground hover:border-primary hover:text-primary hover:ring-2 ring-primary/30 bg-transparent"
        >
          <Plus className="mr-1.5 size-4" />
          Add
        </Button>
      </div>

      {tasks.map((task, index) => (
        <div key={index} className="flex items-center gap-2">
          <Input
            value={task}
            placeholder={`Task ${index + 1}`}
            disabled={disabled}
            onChange={(event) =>
              onChange(
                tasks.map((item, i) =>
                  i === index ? event.target.value : item
                )
              )
            }
          />

          <Button
            type="button"
            variant="ghost"
            size="icon"
            disabled={disabled || tasks.length === 1}
            onClick={() => onChange(tasks.filter((_, i) => i !== index))}
            aria-label={`Remove task ${index + 1}`}
          >
            <Trash2 className="size-4 text-muted-foreground" />
          </Button>
        </div>
      ))}
    </div>
  );
}
