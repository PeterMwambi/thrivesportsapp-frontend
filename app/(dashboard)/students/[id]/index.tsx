"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef } from "react";
import { useWatch } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  CalendarDays,
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  Users,
  XCircle
} from "lucide-react";

import { useAuthUser } from "@/src/components/auth/shield";
import { useCrudForm } from "@/src/hooks/useCrudForm";

import { CrudFormModal } from "@/src/components/form/form-modal";
import { Badge } from "@/src/components/shared/badge";

import {
  ResourceViewLayout,
  ResourceViewStatus,
  ResourceViewSection,
  ResourceViewLinkCard,
  ResourceViewDetailGrid,
  ResourceViewSummaryCard
} from "@/src/components/resource-view";

import { createStudentFields } from "../inputs";
import { studentSchema } from "../schema";

import {
  getStudentRequest,
  getStudentAttendanceRequest,
  createStudentRequest,
  updateStudentRequest,
  deleteStudentRequest,
  loadStudentGroups,
  loadStudentSchools
} from "../requests";

import type { Student, StudentAttendanceRecord } from "../requests";

import { getStudentAge } from "../index";
import StudentViewSkeleton from "./skeleton";

interface StudentViewProps {
  studentId: string;
}

function formatDate(value: string | null) {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(date);
}

function normalizeGender(gender: string | null): "Male" | "Female" | "" {
  if (gender === "Male" || gender === "Female") {
    return gender;
  }

  return "";
}

function getAttendanceStatus(
  record: StudentAttendanceRecord,
  studentId: number,
  studentName: string
): "present" | "absent" | null {
  const isStudent = (item: { id: number; name: string } | string) => {
    if (typeof item === "string") {
      return item.trim().toLowerCase() === studentName.trim().toLowerCase();
    }

    return item.id === studentId;
  };

  if (record.students.present.some(isStudent)) {
    return "present";
  }

  if (record.students.absent.some(isStudent)) {
    return "absent";
  }

  return null;
}

export default function StudentView({ studentId }: StudentViewProps) {
  const router = useRouter();
  const user = useAuthUser();

  const canWrite = user?.role === "administrator";

  const id = Number(studentId);
  const isValidId = Number.isInteger(id) && id > 0;

  const queryKey = ["admin", "students"] as const;

  const crud = useCrudForm({
    schema: studentSchema,
    addFn: createStudentRequest,
    updateFn: updateStudentRequest,
    deleteFn: async (student) => {
      const result = await deleteStudentRequest(student.id);

      if (result.success) {
        router.push("/students");
      }

      return result;
    },
    queryKey,
    defaultValues: {
      school_id: 0,
      group_id: 0,
      first_name: "",
      last_name: "",
      gender: "",
      grade: "",
      date_of_birth: ""
    }
  });

  const schoolId = useWatch({
    control: crud.form.control,
    name: "school_id"
  });

  const schoolIsDirty = crud.form.formState.dirtyFields.school_id;

  const previousSchoolId = useRef(schoolId);

  useEffect(() => {
    if (previousSchoolId.current !== schoolId) {
      previousSchoolId.current = schoolId;

      if (schoolIsDirty) {
        crud.form.setValue("group_id", 0, {
          shouldDirty: false,
          shouldValidate: true
        });
      }
    }
  }, [schoolId, schoolIsDirty, crud.form]);

  const fields = useMemo(
    () =>
      createStudentFields({
        loadSchools: loadStudentSchools,
        loadGroups: loadStudentGroups,
        schoolId: typeof schoolId === "number" && schoolId > 0 ? schoolId : null
      }),
    [schoolId]
  );

  const {
    data: student,
    isPending,
    isError,
    refetch
  } = useQuery({
    queryKey: ["admin", "students", "detail", id],
    queryFn: () => getStudentRequest(id),
    enabled: isValidId
  });

  const {
    data: attendanceResponse,
    isPending: attendanceIsPending,
    isError: attendanceIsError,
    refetch: refetchAttendance
  } = useQuery({
    queryKey: ["admin", "students", "attendance", id],
    queryFn: () => getStudentAttendanceRequest(id),
    enabled: isValidId && !!student
  });

  if (!isValidId) {
    return <ResourceViewStatus status="invalid" resource="student" />;
  }

  if (isPending) {
    return <StudentViewSkeleton />;
  }

  if (isError || !student) {
    return (
      <ResourceViewStatus
        status="error"
        resource="student"
        onRetry={() => refetch()}
      />
    );
  }

  const getFormValues = (student: Student) => ({
    id: student.id,
    school_id: student.school?.id ?? 0,
    group_id: student.group?.id ?? 0,
    first_name: student.first_name,
    last_name: student.last_name,
    gender: normalizeGender(student.gender),
    grade: student.grade ?? "",
    date_of_birth: student.date_of_birth ?? ""
  });

  const handleEdit = () => {
    crud.openEdit(getFormValues(student));
  };

  const handleDelete = () => {
    crud.openDelete(getFormValues(student));
  };

  const age = getStudentAge(student.date_of_birth);

  const details = [
    { label: "First name", value: student.first_name },
    { label: "Last name", value: student.last_name },
    { label: "Gender", value: student.gender || "—" },
    { label: "Grade", value: student.grade || "—" },
    { label: "School", value: student.school?.name || "—" },
    {
      label: "Date of birth",
      value: formatDate(student.date_of_birth)
    },
    {
      label: "Age",
      value: age !== null ? `${age} ${age === 1 ? "year" : "years"}` : "—"
    }
  ];

  const attendanceRecords = attendanceResponse?.data ?? [];

  const studentName = `${student.first_name} ${student.last_name}`;

  const attendanceHistory = attendanceRecords
    .map((record) => ({
      record,
      status: getAttendanceStatus(record, student.id, studentName)
    }))
    .filter(
      (
        item
      ): item is {
        record: StudentAttendanceRecord;
        status: "present" | "absent";
      } => item.status !== null
    );

  const totalSessions = attendanceHistory.length;
  const presentSessions = attendanceHistory.filter(
    (item) => item.status === "present"
  ).length;
  const absentSessions = attendanceHistory.filter(
    (item) => item.status === "absent"
  ).length;

  const attendancePercentage =
    totalSessions > 0 ? Math.round((presentSessions / totalSessions) * 100) : 0;

  return (
    <>
      <ResourceViewLayout
        title={studentName}
        backHref="/students"
        onEdit={canWrite ? handleEdit : undefined}
        onDelete={canWrite ? handleDelete : undefined}
      >
        <ResourceViewSection title="Personal information">
          <ResourceViewDetailGrid
            items={details}
            columns="sm:grid-cols-2 lg:grid-cols-4"
            variant="cards"
          />
        </ResourceViewSection>

        <ResourceViewSection title="Group">
          {student.group?.id && student.group.name ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              <ResourceViewLinkCard
                href={`/groups/${student.group.id}`}
                title={student.group.name}
              />
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              This student is not assigned to any group.
            </p>
          )}
        </ResourceViewSection>

        <ResourceViewSection title="Attendance history">
          {attendanceIsPending ? (
            <p className="py-6 text-center text-sm text-muted-foreground">
              Loading attendance history...
            </p>
          ) : attendanceIsError ? (
            <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
              <p className="text-sm text-muted-foreground">
                Unable to load attendance history.
              </p>

              <button
                type="button"
                onClick={() => refetchAttendance()}
                className="mt-3 text-sm font-medium text-primary hover:underline"
              >
                Try again
              </button>
            </div>
          ) : totalSessions === 0 ? (
            <div className="rounded-xl border border-dashed border-border px-4 py-8 text-center">
              <CalendarDays className="mx-auto size-8 text-muted-foreground" />

              <p className="mt-3 text-sm font-medium text-foreground">
                No attendance records
              </p>

              <p className="mt-1 text-sm text-muted-foreground">
                Attendance sessions for this student will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <ResourceViewSummaryCard
                  label="Total sessions"
                  value={totalSessions}
                  icon={<ClipboardList className="size-5" />}
                />

                <ResourceViewSummaryCard
                  label="Attended"
                  value={presentSessions}
                  icon={<CheckCircle2 className="size-5" />}
                />

                <ResourceViewSummaryCard
                  label="Missed"
                  value={absentSessions}
                  icon={<XCircle className="size-5" />}
                  iconClassName="bg-destructive/10 text-destructive"
                />

                <ResourceViewSummaryCard
                  label="Attendance rate"
                  value={`${attendancePercentage}%`}
                  icon={<GraduationCap className="size-5" />}
                />
              </div>

              <div className="divide-y divide-border rounded-xl border border-border bg-light">
                {attendanceHistory.map(({ record, status }) => {
                  const group = record.attendance_list?.group;
                  const term = record.attendance_list?.term;

                  return (
                    <Link
                      key={record.id}
                      href={`/attendance/sessions/${record.id}`}
                      className="flex flex-col gap-3 p-4 transition-colors hover:bg-muted/40 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="flex min-w-0 items-start gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
                          <CalendarDays className="size-5" />
                        </div>

                        <div className="min-w-0 space-y-1">
                          <p className="truncate text-sm font-semibold text-foreground">
                            {record.session_plan?.topic ||
                              record.attendance_list?.name ||
                              "Attendance session"}
                          </p>

                          <p className="text-sm text-muted-foreground">
                            {formatDate(record.date)}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center justify-between gap-3 sm:justify-end">
                        <Badge
                          variant={
                            status === "present" ? "primary" : "destructive"
                          }
                          className="px-3 py-1"
                        >
                          {status === "present" ? "Present" : "Absent"}
                        </Badge>

                        <span className="text-xs font-medium text-primary">
                          View session
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}
        </ResourceViewSection>
      </ResourceViewLayout>

      {canWrite && (
        <CrudFormModal
          crud={crud}
          schema={studentSchema}
          fields={fields}
          resourceName="Student"
          canWrite={canWrite}
        />
      )}
    </>
  );
}
