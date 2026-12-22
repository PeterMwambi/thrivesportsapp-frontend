"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useWatch } from "react-hook-form";

import { useAuthUser } from "@/src/components/auth/shield";
import { useAdmin } from "@/src/hooks/useAdmin";
import { useCrudForm } from "@/src/hooks/useCrudForm";

import { ResourcePage } from "@/src/components/resource-list/page";
import { ResourceCard } from "@/src/components/resource-list/card";
import { ResourceEmptyState } from "@/src/components/resource-list/empty-state";
import { CrudFormModal } from "@/src/components/form/form-modal";

import { loadGroupOptions, loadSchoolOptions } from "@/src/components/shared";

import { createAttendanceListFields } from "./inputs";
import { attendanceListSchema } from "./schema";

import {
  createAttendanceListRequest,
  deleteAttendanceListRequest,
  getAttendanceListsRequest,
  loadAttendanceListTerms,
  updateAttendanceListRequest
} from "./requests";
import { ResourceGroupHeading } from "@/src/components/resource-list/group-heading";
import type { AttendanceList, AttendanceListPagination } from "./requests";

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

function formatDate(date: string | null | undefined): string {
  if (!date) return "No date available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return date;

  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(parsedDate);
}

/* -------------------------------------------------------------------------- */
/* ATTENDANCE LISTS                                                           */
/* -------------------------------------------------------------------------- */

function AttendanceListsContent() {
  const user = useAuthUser();
  const [search, setSearch] = useState("");
  const isAdmin = user?.role === "administrator";
  const isCoach = user?.role === "coach";
  const canWrite = isAdmin;

  const coachId = (
    user as typeof user & {
      coach?: { id: number } | null;
    }
  )?.coach?.id;

  const queryKey = [
    "attendance-lists",
    isCoach ? (coachId ?? "coach") : "admin"
  ] as const;

  /* ------------------------------------------------------------------------ */
  /* CRUD FORM                                                                */
  /* ------------------------------------------------------------------------ */

  const crud = useCrudForm({
    schema: attendanceListSchema,
    addFn: createAttendanceListRequest,
    updateFn: updateAttendanceListRequest,
    deleteFn: (attendanceList) =>
      deleteAttendanceListRequest(attendanceList.id),
    queryKey,
    canWrite,
    defaultValues: {
      term_id: 0,
      school_id: 0,
      group_id: 0,
      name: "",
      description: ""
    }
  });

  /* ------------------------------------------------------------------------ */
  /* FORM FIELDS                                                              */
  /* ------------------------------------------------------------------------ */

  const schoolId = useWatch({
    control: crud.form.control,
    name: "school_id"
  });

  const schoolIsDirty = crud.form.formState.dirtyFields.school_id;
  const previousSchoolId = useRef(schoolId);

  useEffect(() => {
    if (previousSchoolId.current === schoolId) return;

    previousSchoolId.current = schoolId;

    if (schoolIsDirty) {
      crud.form.setValue("group_id", 0, {
        shouldDirty: false,
        shouldValidate: false
      });
    }
  }, [schoolId, schoolIsDirty, crud.form]);

  const fields = useMemo(
    () =>
      createAttendanceListFields({
        loadSchools: loadSchoolOptions,
        loadTerms: loadAttendanceListTerms,
        loadGroups: loadGroupOptions,
        schoolId: typeof schoolId === "number" && schoolId > 0 ? schoolId : null
      }),
    [schoolId]
  );

  /* ------------------------------------------------------------------------ */
  /* ATTENDANCE LIST DATA                                                     */
  /* ------------------------------------------------------------------------ */

  const { data: attendanceListsResponse, setPagination } = useAdmin<
    { search: string },
    AttendanceListPagination
  >({
    queryKey,
    search,
    defaultFilters: {
      search: ""
    },
    fetchFn: ({ page, per_page, filters }) =>
      getAttendanceListsRequest({
        page,
        per_page,
        search: filters.search
      })
  });

  /* ------------------------------------------------------------------------ */
  /* FORM ACTIONS                                                             */
  /* ------------------------------------------------------------------------ */

  const getFormValues = (attendanceList: AttendanceList) => ({
    id: attendanceList.id,
    name: attendanceList.name,
    school_id: Number(attendanceList.group?.school?.id ?? 0),
    group_id: Number(attendanceList.group?.id ?? attendanceList.group_id),
    term_id: Number(attendanceList.term?.id ?? attendanceList.term_id),
    description: attendanceList.description ?? ""
  });

  const handleEdit = (attendanceList: AttendanceList) => {
    crud.openEdit(getFormValues(attendanceList));
  };

  const handleDelete = (attendanceList: AttendanceList) => {
    crud.openDelete(getFormValues(attendanceList));
  };

  /* ------------------------------------------------------------------------ */
  /* PAGINATION & SEARCH                                                      */
  /* ------------------------------------------------------------------------ */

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

  const attendanceLists = attendanceListsResponse.data ?? [];

  const groupedAttendanceLists = useMemo(() => {
    const groups = new Map<
      string,
      {
        termName: string;
        year: number;
        lists: AttendanceList[];
      }
    >();

    attendanceLists.forEach((attendanceList) => {
      const termName = attendanceList.term?.name ?? "No Term";
      const year = attendanceList.term?.year ?? 0;
      const key = `${termName}-${year}`;

      if (!groups.has(key)) {
        groups.set(key, {
          termName,
          year,
          lists: []
        });
      }

      groups.get(key)!.lists.push(attendanceList);
    });

    return Array.from(groups.values()).sort((a, b) => {
      if (b.year !== a.year) return b.year - a.year;
      return a.termName.localeCompare(b.termName);
    });
  }, [attendanceLists]);

  const currentPage = attendanceListsResponse.meta.current_page ?? 1;
  const lastPage = attendanceListsResponse.meta.last_page ?? 1;
  const total = attendanceListsResponse.meta.total ?? 0;

  const basePath = "/attendance/lists";

  const pageTitle = isCoach ? "My Lists" : "Attendance Lists";

  /* ------------------------------------------------------------------------ */
  /* RENDER                                                                   */
  /* ------------------------------------------------------------------------ */

  return (
    <>
      <ResourcePage
        title={pageTitle}
        total={total}
        dashboardHref="/dashboard"
        addLabel="Add List"
        onAdd={canWrite ? crud.openAdd : undefined}
        search={search}
        onSearchChange={handleSearch}
        searchPlaceholder="Search lists"
        currentPage={currentPage}
        lastPage={lastPage}
        onPageChange={handlePageChange}
      >
        {attendanceLists.length > 0 ? (
          <section
            aria-label="Attendance Lists"
            className="grid grid-cols-1 gap-6"
          >
            {groupedAttendanceLists.map((group) => (
              <div
                key={`${group.termName}-${group.year}`}
                className="grid gap-3"
              >
                <ResourceGroupHeading
                  title={
                    group.year
                      ? `${group.termName} ${group.year}`
                      : group.termName
                  }
                  variant="centered"
                />

                <div className="grid grid-cols-1 gap-3">
                  {group.lists.map((attendanceList) => (
                    <ResourceCard
                      key={attendanceList.id}
                      item={attendanceList}
                      title={attendanceList.name}
                      href={`${basePath}/${attendanceList.id}`}
                      onEdit={canWrite ? handleEdit : undefined}
                      onDelete={canWrite ? handleDelete : undefined}
                    >
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                        <span>
                          {attendanceList.group?.school?.name ?? "No School"}
                        </span>

                        <span className="text-muted-foreground">·</span>

                        <span>{attendanceList.group?.name ?? "No Group"}</span>

                        <span className="text-muted-foreground">·</span>

                        <p className="text-xs text-muted-foreground">
                          {attendanceList.attendance_students_count ?? 0}{" "}
                          {attendanceList.attendance_students_count === 1
                            ? "Session"
                            : "Sessions"}
                        </p>
                      </div>
                    </ResourceCard>
                  ))}
                </div>
              </div>
            ))}
          </section>
        ) : (
          <ResourceEmptyState
            title="No attendance lists found"
            description="Attendance lists matching your search will appear here."
          />
        )}
      </ResourcePage>

      {canWrite && (
        <CrudFormModal
          crud={crud}
          schema={attendanceListSchema}
          fields={fields}
          resourceName="Attendance List"
          canWrite={canWrite}
        />
      )}
    </>
  );
}

export default function AttendanceLists() {
  return <AttendanceListsContent />;
}
