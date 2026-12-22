"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useWatch } from "react-hook-form";
import { useQuery } from "@tanstack/react-query";
import {
  CheckCircle2,
  ClipboardList,
  GraduationCap,
  School,
  UserRound,
  UsersRound,
  XCircle
} from "lucide-react";

import { useState } from "react";
import { ToastNotify } from "@/src/components/ui/toast";
import { useAuthUser } from "@/src/components/auth/shield";
import { useCrudForm } from "@/src/hooks/useCrudForm";

import { CrudFormModal } from "@/src/components/form/form-modal";

import {
  ResourceViewLayout,
  ResourceViewStatus,
  ResourceViewSection,
  ResourceViewSummaryCard
} from "@/src/components/resource-view";

import { Badge } from "@/src/components/shared/badge";

import {
  getAttendanceStudentRequest,
  updateAttendanceStudentRequest,
  deleteAttendanceStudentRequest,
  loadAttendanceStudentLists,
  loadAttendanceStudents,
  type AttendanceStudent,
  exportAttendanceStudentRequest
} from "../requests";

import { createAttendanceStudentFields } from "../inputs";
import { attendanceStudentSchema } from "../schema";
import AttendanceSessionSkeleton from "./skeleton";

interface AttendanceStudentViewProps {
  attendanceStudentId: string;
}

function parseDate(value: string): Date {
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);

  return new Date(year, month - 1, day);
}

function formatDate(value: string): string {
  return parseDate(value).toLocaleDateString("en-KE", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    year: "numeric"
  });
}

export default function AttendanceStudentView({
  attendanceStudentId
}: AttendanceStudentViewProps) {
  const user = useAuthUser();

  const [isExporting, setIsExporting] = useState(false);

  const isAdmin = user?.role === "administrator";
  const isCoach = user?.role === "coach";

  const canWrite = isAdmin || isCoach;
  const canDelete = isAdmin;

  const coachId = (user as typeof user & { coach?: { id: number } | null })
    ?.coach?.id;

  const basePath = "/attendance";
  const studentsPath = "/students";
  const sessionPlansPath = "/session-plans";

  const id = Number(attendanceStudentId);
  const isValidId = Number.isInteger(id) && id > 0;

  const queryKey = [
    "attendance-students",
    isCoach ? (coachId ?? "coach") : "admin"
  ] as const;

  const crud = useCrudForm({
    schema: attendanceStudentSchema,
    updateFn: updateAttendanceStudentRequest,
    deleteFn: (record: { id: number }) =>
      deleteAttendanceStudentRequest(record.id),
    queryKey,
    canWrite,
    defaultValues: {
      attendance_list_id: 0,
      date: "",
      present_student_ids: []
    }
  });

  const selectedListId = useWatch({
    control: crud.form.control,
    name: "attendance_list_id"
  });

  const fields = useMemo(
    () =>
      createAttendanceStudentFields({
        loadAttendanceLists: loadAttendanceStudentLists,
        loadStudents: (search) =>
          loadAttendanceStudents(
            search,
            typeof selectedListId === "number" && selectedListId > 0
              ? selectedListId
              : undefined
          )
      }),
    [selectedListId]
  );

  const {
    data: attendanceStudent,
    isPending,
    isError,
    refetch
  } = useQuery({
    queryKey: [...queryKey, "detail", id],
    queryFn: () => getAttendanceStudentRequest(id),
    enabled: isValidId
  });

  if (!isValidId) {
    return (
      <ResourceViewStatus status="invalid" resource="attendance session" />
    );
  }

  if (isPending) {
    return <AttendanceSessionSkeleton />;
  }

  if (isError || !attendanceStudent) {
    return (
      <ResourceViewStatus
        status="error"
        resource="attendance session"
        onRetry={() => refetch()}
      />
    );
  }

  const presentStudents = attendanceStudent.students?.present ?? [];
  const absentStudents = attendanceStudent.students?.absent ?? [];

  const term = attendanceStudent.attendance_list?.term;
  const group = attendanceStudent.attendance_list?.group;
  const school = group?.school;

  const getFormValues = (record: AttendanceStudent) => ({
    id: record.id,
    attendance_list_id: record.attendance_list_id,
    date: record.date,
    present_student_ids: record.students.present.map((student) => student.id)
  });

  const handleEdit = () => {
    crud.openEdit(getFormValues(attendanceStudent));
  };

  const handleDelete = () => {
    crud.openDelete(getFormValues(attendanceStudent));
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);

      const blob = await exportAttendanceStudentRequest(attendanceStudent.id);

      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = url;
      link.download = `attendance-session-${attendanceStudent.date}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);

      ToastNotify.success("Attendance session exported successfully.");
    } catch {
      ToastNotify.error("Unable to export attendance session.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <>
      <ResourceViewLayout
        title="Attendance Session"
        subtitle={formatDate(attendanceStudent.date)}
        backHref={basePath}
        onEdit={canWrite ? handleEdit : undefined}
        onDelete={canDelete ? handleDelete : undefined}
        onExport={handleExport}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <ResourceViewSummaryCard
            label="Recorded By"
            value={attendanceStudent.recorder?.name ?? "—"}
            icon={<UserRound className="size-5" />}
          />

          <ResourceViewSummaryCard
            label="Present"
            value={presentStudents.length}
            icon={<CheckCircle2 className="size-5" />}
          />

          <ResourceViewSummaryCard
            label="Absent"
            value={absentStudents.length}
            icon={<XCircle className="size-5" />}
            iconClassName="bg-destructive/10 text-destructive"
          />

          <ResourceViewSummaryCard
            label="Total Students"
            value={presentStudents.length + absentStudents.length}
            icon={<UsersRound className="size-5" />}
          />
        </div>

        <ResourceViewSection title="Session Information">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <ResourceViewSummaryCard
              label="Attendance List"
              value={attendanceStudent.attendance_list?.name ?? "—"}
              icon={<ClipboardList className="size-5" />}
            />

            <ResourceViewSummaryCard
              label="Term"
              value={term ? `${term.name} ${term.year}` : "—"}
              icon={<GraduationCap className="size-5" />}
            />

            <ResourceViewSummaryCard
              label="Group"
              value={group?.name ?? "—"}
              icon={<UsersRound className="size-5" />}
            />

            <ResourceViewSummaryCard
              label="School"
              value={school?.name ?? "—"}
              icon={<School className="size-5" />}
            />
          </div>
        </ResourceViewSection>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <ResourceViewSection
            title={
              <div className="flex items-center gap-2">
                <span>Present Students</span>
                <Badge variant="primary">{presentStudents.length}</Badge>
              </div>
            }
          >
            {presentStudents.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                No students were marked present.
              </p>
            ) : (
              <div className="divide-y divide-border rounded-xl border border-border bg-light">
                {presentStudents.map((student, index) => (
                  <Link
                    key={`present-${student.id}-${index}`}
                    href={`${studentsPath}/${student.id}`}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-primary/5"
                  >
                    <span className="min-w-0 truncate text-sm font-medium text-foreground">
                      {student.name}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </ResourceViewSection>

          <ResourceViewSection
            title={
              <div className="flex items-center gap-2">
                <span>Absent Students</span>
                <Badge variant="destructive">{absentStudents.length}</Badge>
              </div>
            }
          >
            {absentStudents.length === 0 ? (
              <p className="rounded-xl border border-dashed border-border px-4 py-6 text-center text-sm text-muted-foreground">
                No students were marked absent.
              </p>
            ) : (
              <div className="divide-y divide-border rounded-xl border border-border bg-light">
                {absentStudents.map((student, index) => (
                  <Link
                    key={`absent-${student.id}-${index}`}
                    href={`${studentsPath}/${student.id}`}
                    className="flex items-center gap-3 px-4 py-3 transition-colors hover:bg-destructive/5"
                  >
                    <span className="min-w-0 truncate text-sm font-medium text-foreground">
                      {student.name}
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </ResourceViewSection>
        </div>

        {attendanceStudent.session_plan && (
          <ResourceViewSection title="Session Plan">
            <Link
              href={`${sessionPlansPath}/${attendanceStudent.session_plan.id}`}
              className="flex items-center justify-between gap-3 rounded-xl border border-border bg-light p-4 transition-colors hover:border-primary/60"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <ClipboardList className="size-5" />
                </div>

                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {attendanceStudent.session_plan.topic}
                  </p>

                  <p className="text-xs text-muted-foreground">
                    View session plan
                  </p>
                </div>
              </div>

              <span className="shrink-0 text-sm font-medium text-primary">
                View
              </span>
            </Link>
          </ResourceViewSection>
        )}
      </ResourceViewLayout>

      {canWrite && (
        <CrudFormModal
          crud={crud}
          schema={attendanceStudentSchema}
          fields={fields}
          resourceName="Attendance"
          canWrite={canWrite}
        />
      )}
    </>
  );
}
