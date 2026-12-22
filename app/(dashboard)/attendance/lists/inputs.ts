import type {
  FormField,
  LoadSelectOptions,
  LoadDependentSelectOptions
} from "@/src/types/form";

import type { AttendanceListFormInput } from "./schema";

export interface AttendanceListFieldLoaders {
  loadSchools: LoadSelectOptions;
  loadTerms: LoadSelectOptions;
  loadGroups: LoadDependentSelectOptions;
  schoolId: number | null;
}

export function createAttendanceListFields({
  loadSchools,
  loadTerms,
  loadGroups,
  schoolId
}: AttendanceListFieldLoaders): FormField<AttendanceListFormInput>[] {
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
      name: "group_id",
      type: "select",
      label: "Group",
      placeholder: schoolId ? "-select-" : "Select a school first",
      required: true,
      searchable: true,
      disabled: !schoolId,
      dependencyId: schoolId,
      loadOptions: (search, dependencyId) =>
        typeof dependencyId === "number" && dependencyId > 0
          ? loadGroups(search, dependencyId)
          : Promise.resolve([]),
      loadingMessage: "Loading groups...",
      emptyMessage: "No groups found."
    },
    {
      name: "term_id",
      type: "select",
      label: "Term",
      placeholder: "-select-",
      required: true,
      searchable: true,
      loadOptions: loadTerms,
      loadingMessage: "Loading terms...",
      emptyMessage: "No terms found."
    },
    {
      name: "description",
      type: "textarea",
      label: "Description",
      rows: 3
    }
  ];
}
