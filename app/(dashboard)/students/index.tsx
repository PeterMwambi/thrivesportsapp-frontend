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

import { createStudentFields } from "./inputs";
import { studentSchema } from "./schema";

import {
  createStudentRequest,
  deleteStudentRequest,
  getStudentsRequest,
  loadStudentGroups,
  loadStudentSchools,
  updateStudentRequest
} from "./requests";

import type { Student, StudentPagination } from "./requests";
import { ResourceGroupHeading } from "@/src/components/resource-list/group-heading";

export function getStudentAge(dateOfBirth: string | null): number | null {
  if (!dateOfBirth) return null;

  const [year, month, day] = dateOfBirth.slice(0, 10).split("-").map(Number);

  if (!year || !month || !day) return null;

  const today = new Date();
  let age = today.getFullYear() - year;

  const birthdayHasPassed =
    today.getMonth() + 1 > month ||
    (today.getMonth() + 1 === month && today.getDate() >= day);

  if (!birthdayHasPassed) age--;

  return age >= 0 ? age : null;
}

function StudentsContent() {
  const user = useAuthUser();

  const canWrite = user?.role === "administrator";
  const isCoach = user?.role === "coach";

  const [search, setSearch] = useState("");

  const queryKey = ["admin", "students"] as const;

  const crud = useCrudForm({
    schema: studentSchema,
    addFn: createStudentRequest,
    updateFn: updateStudentRequest,
    deleteFn: (student) => deleteStudentRequest(student.id),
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
    data: studentsResponse,
    pagination,
    setPagination
  } = useAdmin<{ search: string }, StudentPagination>({
    queryKey,
    search,
    defaultFilters: {
      search: ""
    },
    fetchFn: ({ page, per_page, filters }) =>
      getStudentsRequest({
        page,
        per_page,
        search: filters.search
      })
  });

  const normalizeGender = (gender: string | null): "Male" | "Female" | "" => {
    if (gender === "Male" || gender === "Female") {
      return gender;
    }

    return "";
  };

  const handleEdit = (student: Student) => {
    crud.openEdit({
      id: student.id,
      school_id: student.school?.id ?? 0,
      group_id: student.group?.id ?? 0,
      first_name: student.first_name,
      last_name: student.last_name,
      gender: normalizeGender(student.gender),
      grade: student.grade ?? "",
      date_of_birth: student.date_of_birth ?? ""
    });
  };

  const handleDelete = (student: Student) => {
    crud.openDelete({
      id: student.id,
      school_id: student.school?.id ?? 0,
      group_id: student.group?.id ?? 0,
      first_name: student.first_name,
      last_name: student.last_name,
      gender: normalizeGender(student.gender),
      grade: student.grade ?? "",
      date_of_birth: student.date_of_birth ?? ""
    });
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

  const students = studentsResponse.data ?? [];

  const groupedStudents = useMemo(() => {
    const schools = new Map<
      string,
      {
        id: string;
        name: string;
        groups: Map<
          string,
          {
            id: string;
            name: string;
            students: Student[];
          }
        >;
      }
    >();

    students.forEach((student) => {
      const schoolId = String(student.school?.id ?? "no-school");
      const groupId = String(student.group?.id ?? "no-group");

      if (!schools.has(schoolId)) {
        schools.set(schoolId, {
          id: schoolId,
          name: student.school?.name ?? "No School",
          groups: new Map()
        });
      }

      const school = schools.get(schoolId)!;

      if (!school.groups.has(groupId)) {
        school.groups.set(groupId, {
          id: groupId,
          name: student.group?.name ?? "No Group",
          students: []
        });
      }

      school.groups.get(groupId)!.students.push(student);
    });

    return Array.from(schools.values())
      .map((school) => ({
        ...school,
        groups: Array.from(school.groups.values())
          .map((group) => ({
            ...group,
            students: [...group.students].sort((a, b) =>
              a.first_name.localeCompare(b.first_name)
            )
          }))
          .sort((a, b) => a.name.localeCompare(b.name))
      }))
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [students]);

  const currentPage = studentsResponse.current_page ?? 1;
  const lastPage = studentsResponse.last_page ?? 1;
  const total = studentsResponse.total ?? 0;

  const basePath = "/students";
  const pageTitle = isCoach ? "My Students" : "Students";

  return (
    <>
      <ResourcePage
        title={pageTitle}
        total={total}
        dashboardHref="/dashboard"
        addLabel="Add Student"
        onAdd={canWrite ? crud.openAdd : undefined}
        search={search}
        onSearchChange={handleSearch}
        searchPlaceholder="Search students"
        currentPage={currentPage}
        lastPage={lastPage}
        onPageChange={handlePageChange}
      >
        {groupedStudents.length > 0 ? (
          <section aria-label="Students" className="grid grid-cols-1 gap-5">
            {groupedStudents.map((school) => (
              <div key={school.id} className="grid gap-4">
                {/* School */}
                <ResourceGroupHeading title={school.name} variant="centered" />
                {/* Groups */}
                <div className="grid gap-4">
                  {school.groups.map((group) => (
                    <div key={group.id} className="grid gap-3">
                      <div className="flex items-center justify-between gap-3">
                        <ResourceGroupHeading title={group.name} />
                        <span className="text-[10px] text-muted-foreground">
                          {group.students.length}{" "}
                          {group.students.length === 1 ? "Student" : "Students"}
                        </span>
                      </div>

                      {/* Students */}
                      <div className="grid grid-cols-1 gap-3">
                        {group.students.map((student) => {
                          const age = getStudentAge(student.date_of_birth);

                          return (
                            <ResourceCard
                              key={student.id}
                              item={student}
                              title={`${student.first_name} ${student.last_name}`}
                              href={`${basePath}/${student.id}`}
                              onEdit={canWrite ? handleEdit : undefined}
                              onDelete={canWrite ? handleDelete : undefined}
                            >
                              <span className="text-xs">
                                {[
                                  student.gender,
                                  age !== null
                                    ? `${age} ${age === 1 ? "Year" : "Years"}`
                                    : null
                                ]
                                  .filter(Boolean)
                                  .join(" · ") || "Student"}
                              </span>
                            </ResourceCard>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </section>
        ) : (
          <ResourceEmptyState
            title="No students found"
            description="Students matching your search will appear here."
          />
        )}
      </ResourcePage>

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

export default function Students() {
  return <StudentsContent />;
}
