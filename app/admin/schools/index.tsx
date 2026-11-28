"use client";

import { useState } from "react";

import { useAuthUser } from "@/src/components/auth/shield";
import { useAdmin } from "@/src/hooks/useAdmin";
import { useCrudForm } from "@/src/hooks/useCrudForm";

import { ResourcePage } from "@/src/components/resource-list/page";
import { ResourceCard } from "@/src/components/resource-list/card";
import { ResourceEmptyState } from "@/src/components/resource-list/empty-state";
import { CrudFormModal } from "@/src/components/form/form-modal";

import { schoolFields } from "./inputs";
import { schoolSchema } from "./schema";

import {
  createSchoolRequest,
  deleteSchoolRequest,
  getSchoolsRequest,
  updateSchoolRequest
} from "./requests";

import type { School, SchoolPagination } from "./requests";

type SchoolCardData = School & {
  groups_count?: number;
  students_count?: number;
};

function SchoolsContent() {
  const user = useAuthUser();

  const canWrite = user?.role === "administrator";
  const isCoach = user?.role === "coach";

  const [search, setSearch] = useState("");

  const queryKey = ["admin", "schools"] as const;

  const {
    data: schoolsResponse,
    pagination,
    setPagination
  } = useAdmin<{ search: string }, SchoolPagination>({
    queryKey,
    search,
    defaultFilters: {
      search: ""
    },
    fetchFn: ({ page, per_page, filters }) =>
      getSchoolsRequest({
        page,
        per_page,
        search: filters.search
      })
  });

  const crud = useCrudForm({
    schema: schoolSchema,
    addFn: createSchoolRequest,
    updateFn: updateSchoolRequest,
    deleteFn: (school) => deleteSchoolRequest(school.id),
    queryKey,
    defaultValues: {
      name: "",
      email: "",
      phone: ""
    }
  });

  const handleEdit = (school: SchoolCardData) => {
    crud.openEdit({
      ...school,
      email: school.email ?? "",
      phone: school.phone ?? ""
    });
  };

  const handleDelete = (school: SchoolCardData) => {
    crud.openDelete({
      ...school,
      email: school.email ?? "",
      phone: school.phone ?? ""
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

  const schools = (schoolsResponse.data ?? []) as SchoolCardData[];

  const currentPage = schoolsResponse.current_page ?? 1;
  const lastPage = schoolsResponse.last_page ?? 1;
  const total = schoolsResponse.total ?? 0;

  const basePath = isCoach ? "/coach/schools" : "/admin/schools";

  const pageTitle = isCoach ? "My Schools" : "Schools";

  return (
    <>
      <ResourcePage
        title={pageTitle}
        total={total}
        dashboardHref={isCoach ? "/coach/dashboard" : "/admin/dashboard"}
        addLabel="Add School"
        onAdd={canWrite ? crud.openAdd : undefined}
        search={search}
        onSearchChange={handleSearch}
        searchPlaceholder="Search schools"
        currentPage={currentPage}
        lastPage={lastPage}
        onPageChange={handlePageChange}
      >
        {schools.length > 0 ? (
          <section aria-label="Schools" className="grid grid-cols-1 gap-4">
            {schools.map((school) => (
              <ResourceCard
                key={school.id}
                item={school}
                title={school.name}
                href={`${basePath}/${school.id}`}
                onEdit={canWrite ? handleEdit : undefined}
                onDelete={canWrite ? handleDelete : undefined}
              >
                <span className="text-xs">
                  {school.groups_count ?? "—"}{" "}
                  {school.groups_count === 1 ? "Group" : "Groups"}
                </span>
                <span className="mx-1.5">·</span>
                <span className="text-xs">
                  {school.students_count ?? "0"}{" "}
                  {school.students_count === 1 ? "Student" : "Students"}
                </span>
              </ResourceCard>
            ))}
          </section>
        ) : (
          <ResourceEmptyState
            title="No schools found"
            description="Schools matching your search will appear here."
          />
        )}
      </ResourcePage>

      {canWrite && (
        <CrudFormModal
          crud={crud}
          schema={schoolSchema}
          fields={schoolFields}
          resourceName="School"
          canWrite={canWrite}
        />
      )}
    </>
  );
}

export default function Schools() {
  return <SchoolsContent />;
}
