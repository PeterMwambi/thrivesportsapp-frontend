import type { FormField, LoadSelectOptions } from "@/src/types/form";

import type { AttendanceStudentFormInput } from "./schema";

export interface AttendanceStudentFieldLoaders {
  loadAttendanceLists: LoadSelectOptions;
  loadStudents: LoadSelectOptions;
}

export function createAttendanceStudentFields({
  loadAttendanceLists,
  loadStudents
}: AttendanceStudentFieldLoaders): FormField<AttendanceStudentFormInput>[] {
  return [
    {
      name: "attendance_list_id",
      type: "select",
      label: "Attendance List",
      placeholder: "-select-",
      required: true,
      searchable: true,
      loadOptions: loadAttendanceLists,
      loadingMessage: "Loading attendance lists...",
      emptyMessage: "No attendance lists found."
    },
    {
      name: "date",
      type: "date",
      label: "Date",
      required: true
    },
    {
      name: "present_student_ids",
      type: "multi-select",
      label: "Present Students",
      placeholder: "Select present students",
      searchable: true,
      loadOptions: loadStudents,
      loadingMessage: "Loading students...",
      emptyMessage: "No students found."
    }
  ];
}
