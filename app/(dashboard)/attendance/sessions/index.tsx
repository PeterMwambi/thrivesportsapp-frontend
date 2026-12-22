"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useWatch } from "react-hook-form";

import { useAuthUser } from "@/src/components/auth/shield";
import { useAdmin } from "@/src/hooks/useAdmin";
import { useCrudForm } from "@/src/hooks/useCrudForm";

import { ResourcePage } from "@/src/components/resource-list/page";
import { ResourceCard } from "@/src/components/resource-list/card";
import { ResourceEmptyState } from "@/src/components/resource-list/empty-state";
import { ResourceGroupHeading } from "@/src/components/resource-list/group-heading";
import { CrudFormModal } from "@/src/components/form/form-modal";

import { createAttendanceStudentFields } from "./inputs";

// These imports can remain here temporarily.
// We'll move schema.ts and requests.ts into this shared module next.
import { attendanceStudentSchema } from "./schema";

import {
  createAttendanceStudentRequest,
  deleteAttendanceStudentRequest,
  getAttendanceStudentsRequest,
  loadAttendanceStudentLists,
  loadAttendanceStudents,
  updateAttendanceStudentRequest
} from "./requests";

import type {
  AttendanceStudent,
  AttendanceStudentPagination
} from "./requests";

function getCurrentDate(): string {
  const date = new Date();

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function getDateKey(date: string): string {
  return date.slice(0, 10);
}

function formatGroupDate(date: string): string {
  const [year, month, day] = date.split("-").map(Number);

  return new Intl.DateTimeFormat("en-KE", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(year, month - 1, day));
}

function AttendanceStudentsContent() {
  const user = useAuthUser();

  const isAdmin = user?.role === "administrator";
  const isCoach = user?.role === "coach";

  const canWrite = isAdmin || isCoach;
  const canDelete = isAdmin;

  const coachId = (user as typeof user & { coach?: { id: number } | null })
    ?.coach?.id;

  const basePath = "/attendance";
  const pageTitle = isCoach ? "My Sessions" : "Attendance Sessions";

  const [search, setSearch] = useState("");

  const queryKey = [
    "attendance-students",
    isCoach ? (coachId ?? "coach") : "admin"
  ] as const;

  const crud = useCrudForm({
    schema: attendanceStudentSchema,
    addFn: createAttendanceStudentRequest,
    updateFn: updateAttendanceStudentRequest,
    deleteFn: (attendanceStudent) =>
      deleteAttendanceStudentRequest(attendanceStudent.id),
    queryKey,
    canWrite,
    defaultValues: {
      attendance_list_id: 0,
      date: getCurrentDate(),
      present_student_ids: []
    }
  });

  const attendanceListId = useWatch({
    control: crud.form.control,
    name: "attendance_list_id"
  });

  const previousAttendanceListId = useRef(attendanceListId);

  useEffect(() => {
    if (previousAttendanceListId.current === attendanceListId) return;

    previousAttendanceListId.current = attendanceListId;

    crud.form.setValue("present_student_ids", [], {
      shouldDirty: false,
      shouldValidate: false
    });
  }, [attendanceListId, crud.form]);

  const fields = useMemo(
    () =>
      createAttendanceStudentFields({
        loadAttendanceLists: loadAttendanceStudentLists,
        loadStudents: (search) =>
          loadAttendanceStudents(
            search,
            typeof attendanceListId === "number" && attendanceListId > 0
              ? attendanceListId
              : undefined
          )
      }),
    [attendanceListId]
  );

  const { data: attendanceStudentsResponse, setPagination } = useAdmin<
    { search: string },
    AttendanceStudentPagination
  >({
    queryKey,
    search,
    defaultFilters: {
      search: ""
    },
    fetchFn: ({ page, per_page, filters }) =>
      getAttendanceStudentsRequest({
        page,
        per_page,
        search: filters.search,
        sort: "-date"
      })
  });

  const getFormValues = (attendanceStudent: AttendanceStudent) => ({
    id: attendanceStudent.id,
    attendance_list_id: attendanceStudent.attendance_list_id,
    date: attendanceStudent.date,
    present_student_ids: []
  });

  const handleDelete = (attendanceStudent: AttendanceStudent) => {
    crud.openDelete(getFormValues(attendanceStudent));
  };

  const handleSearch = (value: string) => {
    setSearch(value);

    setPagination((current) => ({
      ...current,
      pageIndex: 0
    }));
  };

  const handlePageChange = (page: number) => {
    setPagination((current) => ({
      ...current,
      pageIndex: page - 1
    }));
  };

  const attendanceStudents = attendanceStudentsResponse.data ?? [];

  const latestAttendancePerList = useMemo(() => {
    const latestRecords = new Map<number, AttendanceStudent>();

    attendanceStudents.forEach((record) => {
      const listId = record.attendance_list_id;
      const existing = latestRecords.get(listId);

      if (
        !existing ||
        (record.date ?? "") > (existing.date ?? "") ||
        (record.date === existing.date && record.id > existing.id)
      ) {
        latestRecords.set(listId, record);
      }
    });

    return Array.from(latestRecords.values()).sort((a, b) =>
      (b.date ?? "").localeCompare(a.date ?? "")
    );
  }, [attendanceStudents]);

  const groupedAttendanceStudents = useMemo(() => {
    const today = getCurrentDate();

    const yesterdayDate = new Date();
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);

    const yesterday = [
      yesterdayDate.getFullYear(),
      String(yesterdayDate.getMonth() + 1).padStart(2, "0"),
      String(yesterdayDate.getDate()).padStart(2, "0")
    ].join("-");

    const groups = new Map<string, AttendanceStudent[]>();

    latestAttendancePerList.forEach((record) => {
      if (!record.date) return;

      const dateKey = getDateKey(record.date);

      if (!groups.has(dateKey)) {
        groups.set(dateKey, []);
      }

      groups.get(dateKey)!.push(record);
    });

    return Array.from(groups.entries())
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([dateKey, records]) => {
        let label: string;

        if (dateKey === today) {
          label = "Today";
        } else if (dateKey === yesterday) {
          label = "Yesterday";
        } else {
          label = formatGroupDate(dateKey);
        }

        return {
          dateKey,
          label,
          records
        };
      });
  }, [latestAttendancePerList]);

  const currentPage = attendanceStudentsResponse.meta.current_page ?? 1;
  const lastPage = attendanceStudentsResponse.meta.last_page ?? 1;
  const total = attendanceStudentsResponse.meta.total ?? 0;

  return (
    <>
      <ResourcePage
        title={pageTitle}
        total={total}
        dashboardHref="/dashboard"
        addLabel="Add Attendance"
        onAdd={canWrite ? crud.openAdd : undefined}
        search={search}
        onSearchChange={handleSearch}
        searchPlaceholder="Search attendance"
        currentPage={currentPage}
        lastPage={lastPage}
        onPageChange={handlePageChange}
      >
        {groupedAttendanceStudents.length > 0 ? (
          <section
            aria-label="Attendance Sessions"
            className="grid grid-cols-1 gap-6"
          >
            {groupedAttendanceStudents.map((group) => (
              <div key={group.dateKey} className="grid gap-3">
                <ResourceGroupHeading title={group.label} variant="centered" />

                <div className="grid grid-cols-1 gap-3">
                  {group.records.map((attendanceStudent) => {
                    const attendanceList = attendanceStudent.attendance_list;

                    return (
                      <ResourceCard
                        key={attendanceStudent.id}
                        item={attendanceStudent}
                        title={attendanceList?.name ?? "Attendance Session"}
                        href={`${basePath}/sessions/${attendanceStudent.id}`}
                        onDelete={canDelete ? handleDelete : undefined}
                      >
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                          <span>
                            {attendanceList?.group?.school?.name ??
                              "Unknown school"}
                          </span>

                          <span className="text-muted-foreground">·</span>

                          <span>
                            {attendanceList?.group?.name ?? "No Group"}
                          </span>
                        </div>
                      </ResourceCard>
                    );
                  })}
                </div>
              </div>
            ))}
          </section>
        ) : (
          <ResourceEmptyState
            title="No attendance sessions found"
            description="Attendance sessions matching your search will appear here."
          />
        )}
      </ResourcePage>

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

export default function AttendanceStudents() {
  return <AttendanceStudentsContent />;
}
