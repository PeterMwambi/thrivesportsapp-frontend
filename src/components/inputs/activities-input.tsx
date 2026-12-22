"use client";

import { useController } from "react-hook-form";
import type { ControlledRegistryInputProps } from "@/src/types/form";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";
import { ActivityTasksInput } from "./activity-task-input";
import { SessionPlanFormInput } from "@/app/(dashboard)/session-plans/schema";

export function ActivitiesInput({
  field: config,
  control,
  disabled
}: ControlledRegistryInputProps<SessionPlanFormInput>) {
  const { field } = useController({
    control,
    name: config.name
  });

  const activities = (field.value ?? []) as SessionPlanFormInput["activities"];

  const update = (
    index: number,
    values: Partial<SessionPlanFormInput["activities"][number]>
  ) => {
    field.onChange(
      activities.map((activity, i) =>
        i === index ? { ...activity, ...values } : activity
      )
    );
  };

  const add = () => {
    field.onChange([...activities, { name: "", duration: "", tasks: [""] }]);
  };

  const remove = (index: number) => {
    field.onChange(activities.filter((_, i) => i !== index));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium">{config.label}</span>

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={add}
          disabled={disabled}
          className="border-foreground text-foreground hover:border-primary hover:text-primary hover:ring-2 ring-primary/30 bg-transparent"
        >
          <Plus className="mr-1.5 size-4" />
          Add
        </Button>
      </div>

      {activities.length > 0 ? (
        <div className="space-y-3">
          {activities.map((activity, index) => (
            <div
              key={index}
              className="space-y-3 rounded-xl border border-border p-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">
                  Activity {index + 1}
                </span>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  disabled={disabled}
                  onClick={() => remove(index)}
                  aria-label={`Remove activity ${index + 1}`}
                >
                  <Trash2 className="size-4 text-muted-foreground" />
                </Button>
              </div>

              <div className="grid gap-2">
                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Name
                  </label>
                  <Input
                    value={activity.name}
                    disabled={disabled}
                    onChange={(event) =>
                      update(index, { name: event.target.value })
                    }
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-sm font-medium">
                    Duration
                  </label>
                  <Input
                    value={activity.duration}
                    disabled={disabled}
                    onChange={(event) =>
                      update(index, { duration: event.target.value })
                    }
                  />
                </div>
              </div>

              <ActivityTasksInput
                tasks={activity.tasks ?? []}
                disabled={disabled}
                onChange={(tasks) => update(index, { tasks })}
              />
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border px-3 py-5 text-center text-sm text-muted-foreground">
          No activities added.
        </p>
      )}
    </div>
  );
}
