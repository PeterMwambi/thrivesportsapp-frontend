import type {
  FieldOption,
  FormField,
  LoadSelectOptions
} from "@/src/types/form";

import type { StudentFormInput } from "./schema";

export interface StudentFieldLoaders {
  loadSchools: LoadSelectOptions;
  loadGroups: (search: string, schoolId: number) => Promise<FieldOption[]>;
  schoolId: number | null;
}

export function createStudentFields({
  loadSchools,
  loadGroups,
  schoolId
}: StudentFieldLoaders): FormField<StudentFormInput>[] {
  return [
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
      loadOptions: (search) =>
        schoolId ? loadGroups(search, schoolId) : Promise.resolve([]),
      loadingMessage: "Loading groups...",
      emptyMessage: "No groups found for this school."
    },
    {
      name: "first_name",
      type: "text",
      label: "First name",
      autoComplete: "given-name",
      required: true
    },
    {
      name: "last_name",
      type: "text",
      label: "Last name",
      autoComplete: "family-name",
      required: true
    },
    {
      name: "gender",
      type: "select",
      label: "Gender",
      placeholder: "-select-",
      options: [
        { label: "Male", value: "Male" },
        { label: "Female", value: "Female" }
      ]
    },
    {
      name: "grade",
      type: "text",
      label: "Grade"
    },
    {
      name: "date_of_birth",
      type: "date",
      label: "Date of birth"
    }
  ];
}
