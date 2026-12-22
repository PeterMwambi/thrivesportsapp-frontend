"use client";

import { useEffect, useState } from "react";
import { useController } from "react-hook-form";
import type { ControlledRegistryInputProps } from "@/src/types/form";
import type { SessionPlanFormInput } from "@/app/(dashboard)/session-plans/schema";

import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/src/components/ui/button";
import { Input } from "@/src/components/ui/input";

interface EquipmentItem {
  id: string;
  name: string;
  quantity: number;
}

function createEquipmentId() {
  return `equipment-${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
}

export function EquipmentInput({
  field: config,
  control,
  disabled
}: ControlledRegistryInputProps<SessionPlanFormInput>) {
  const { field } = useController({
    control,
    name: config.name
  });

  const equipment = (field.value ?? {}) as Record<string, number>;

  const [items, setItems] = useState<EquipmentItem[]>(() =>
    Object.entries(equipment).map(([name, quantity], index) => ({
      id: createEquipmentId(),
      name,
      quantity
    }))
  );

  // Sync when the form is reset or receives different equipment data.
  useEffect(() => {
    setItems((current) => {
      const currentByName = new Map(current.map((item) => [item.name, item]));

      return Object.entries(equipment).map(([name, quantity]) => {
        const existing = currentByName.get(name);

        return {
          id: existing?.id ?? createEquipmentId(),
          name,
          quantity
        };
      });
    });
  }, [field.value]);

  const commit = (next: EquipmentItem[]) => {
    setItems(next);

    field.onChange(
      Object.fromEntries(next.map(({ name, quantity }) => [name, quantity]))
    );
  };

  const add = () => {
    let index = 1;
    let name = "New equipment";

    while (items.some((item) => item.name === name)) {
      index += 1;
      name = `New equipment ${index}`;
    }

    commit([
      ...items,
      {
        id: createEquipmentId(),
        name,
        quantity: 0
      }
    ]);
  };

  const rename = (id: string, newName: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id ? { ...item, name: newName } : item
      )
    );
  };

  const saveName = (id: string) => {
    const current = items.find((item) => item.id === id);
    if (!current) return;

    const name = current.name.trim();

    if (
      !name ||
      items.some(
        (item) =>
          item.id !== id &&
          item.name.trim().toLowerCase() === name.toLowerCase()
      )
    ) {
      setItems((currentItems) =>
        currentItems.map((item) =>
          item.id === id
            ? {
                ...item,
                name:
                  Object.keys(equipment).find(
                    (existing) =>
                      !currentItems.some(
                        (other) => other.id !== id && other.name === existing
                      )
                  ) ?? "New equipment"
              }
            : item
        )
      );
      return;
    }

    commit(items.map((item) => (item.id === id ? { ...item, name } : item)));
  };

  const updateQuantity = (id: string, value: string) => {
    setItems((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              quantity:
                value === "" ? 0 : Math.max(0, Math.floor(Number(value)))
            }
          : item
      )
    );
  };

  const saveQuantity = (id: string) => {
    commit(items);
  };

  const remove = (id: string) => {
    commit(items.filter((item) => item.id !== id));
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        {config.label && (
          <span className="text-sm font-medium">{config.label}</span>
        )}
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

      {items.length > 0 ? (
        <div className="space-y-2">
          {items.map((item) => (
            <div key={item.id} className="flex items-center gap-2">
              <Input
                value={item.name}
                disabled={disabled}
                aria-label="Equipment name"
                onChange={(event) => rename(item.id, event.target.value)}
                onBlur={() => saveName(item.id)}
              />

              <Input
                type="number"
                min={0}
                step={1}
                value={item.quantity}
                disabled={disabled}
                className="w-24"
                aria-label={`${item.name} quantity`}
                onChange={(event) =>
                  updateQuantity(item.id, event.target.value)
                }
                onBlur={() => saveQuantity(item.id)}
              />

              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={disabled}
                onClick={() => remove(item.id)}
                aria-label={`Remove ${item.name}`}
              >
                <Trash2 className="size-4 text-muted-foreground" />
              </Button>
            </div>
          ))}
        </div>
      ) : (
        <p className="rounded-lg border border-dashed border-border px-3 py-5 text-center text-sm text-muted-foreground">
          No equipment added.
        </p>
      )}
    </div>
  );
}
