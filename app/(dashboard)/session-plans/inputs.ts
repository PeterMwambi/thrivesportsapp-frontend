import type {
  FormField,
  LoadSelectOptions,
  LoadDependentSelectOptions
} from "@/src/types/form";
import type { SessionPlanFormInput } from "./schema";

export interface SessionPlanFieldLoaders {
  loadSchools: LoadSelectOptions;
  loadCoaches: LoadSelectOptions;
  loadGroups: LoadDependentSelectOptions;
  schoolId: number | null;
  isCoach: boolean;
}

export function createSessionPlanFields({
  loadSchools,
  loadCoaches,
  loadGroups,
  schoolId,
  isCoach
}: SessionPlanFieldLoaders): FormField<SessionPlanFormInput>[] {
  const coachField: FormField<SessionPlanFormInput> = {
    name: "coach_id",
    type: "select",
    label: "Coach",
    placeholder: "Select a coach",
    required: true,
    searchable: true,
    loadOptions: loadCoaches
  };

  return [
    {
      name: "session_date",
      type: "date",
      label: "Date"
    },
    {
      name: "topic",
      type: "text",
      label: "Topic",
      autoComplete: "off",
      required: true
    },
    {
      name: "objective",
      type: "textarea",
      label: "Session Objective",
      rows: 3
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
      name: "category",
      type: "text",
      label: "Category",
      autoComplete: "off",
      required: true
    },
    ...(!isCoach ? [coachField] : []),
    {
      name: "start_time",
      type: "time",
      label: "Start Time"
    },
    {
      name: "end_time",
      type: "time",
      label: "End Time"
    },
    {
      name: "duration_minutes",
      type: "number",
      label: "Duration (Minutes)",
      min: 1,
      max: 65535,
      step: 1
    },
    {
      name: "location",
      type: "text",
      label: "Location",
      autoComplete: "off"
    },
    {
      name: "equipment",
      type: "equipment",
      label: "Equipment",
      showLabel: false
    },
    {
      name: "activities",
      type: "activities",
      label: "Activities",
      showLabel: false
    }
  ];
}
