import type { FormField, LoadSelectOptions } from "@/src/types/form";

import type { GroupFormInput } from "./schema";

export interface GroupFieldLoaders {
  loadSchools: LoadSelectOptions;
  loadCoaches: LoadSelectOptions;
}

export function createGroupFields({
  loadSchools,
  loadCoaches
}: GroupFieldLoaders): FormField<GroupFormInput>[] {
  return [
    {
      name: "name",
      type: "text",
      label: "Name",
      autoComplete: "off",
      required: true
    },
    {
      name: "school_id",
      type: "select",
      label: "School",
      placeholder: "-select-",
      required: true,
      searchable: true,
      loadOptions: loadSchools,
      loadingMessage: "Loading schools...",
      emptyMessage: "No schools found."
    },
    {
      name: "coach_ids",
      type: "multi-select",
      label: "Coach",
      placeholder: "-select-",
      searchable: true,
      loadOptions: loadCoaches,
      loadingMessage: "Loading coaches...",
      emptyMessage: "No coaches found."
    },
    {
      name: "description",
      type: "textarea",
      label: "Description",
      rows: 3
    }
  ];
}
