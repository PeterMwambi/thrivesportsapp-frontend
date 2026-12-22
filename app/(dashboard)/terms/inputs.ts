import type { FormField } from "@/src/types/form";

import type { TermFormInput } from "./schema";

export function createTermFields(): FormField<TermFormInput>[] {
  return [
    {
      name: "name",
      type: "text",
      label: "Term name",
      placeholder: "e.g. Term 1",
      required: true
    },
    {
      name: "year",
      type: "number",
      label: "Academic year",
      placeholder: "e.g. 2026",
      required: true
    },
    {
      name: "start_date",
      type: "date",
      label: "Start date",
      required: true
    },
    {
      name: "end_date",
      type: "date",
      label: "End date",
      required: true
    },
    {
      name: "description",
      type: "textarea",
      label: "Description",
      placeholder: "Enter a description for this term..."
    },
    {
      name: "status",
      type: "select",
      label: "Status",
      placeholder: "-select-",
      required: true,
      options: [
        { label: "Upcoming", value: "upcoming" },
        { label: "Active", value: "active" },
        { label: "Completed", value: "completed" }
      ]
    }
  ];
}
