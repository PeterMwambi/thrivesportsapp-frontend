"use client";

import { useMemo, useState } from "react";

import { useAuthUser } from "@/src/components/auth/shield";
import { useAdmin } from "@/src/hooks/useAdmin";
import { useCrudForm } from "@/src/hooks/useCrudForm";

import { ResourcePage } from "@/src/components/resource-list/page";
import { ResourceCard } from "@/src/components/resource-list/card";
import { ResourceEmptyState } from "@/src/components/resource-list/empty-state";
import { CrudFormModal } from "@/src/components/form/form-modal";

import { createTermFields } from "./inputs";
import { termSchema } from "./schema";

import {
  createTermRequest,
  deleteTermRequest,
  getTermsRequest,
  updateTermRequest
} from "./requests";

import type { Term, TermPagination } from "./requests";

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

function getTermDuration(startDate: string, endDate: string): number {
  const start = new Date(`${startDate.slice(0, 10)}T00:00:00`);
  const end = new Date(`${endDate.slice(0, 10)}T00:00:00`);

  const days = Math.ceil(
    (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );

  return Math.ceil(days / 7);
}

/* -------------------------------------------------------------------------- */
/* TERMS CONTENT                                                              */
/* -------------------------------------------------------------------------- */

function TermsContent() {
  const user = useAuthUser();

  const canWrite = user?.role === "administrator";
  const isCoach = user?.role === "coach";

  const [search, setSearch] = useState("");

  const queryKey = ["admin", "terms"] as const;

  const crud = useCrudForm({
    schema: termSchema,
    addFn: createTermRequest,
    updateFn: updateTermRequest,
    deleteFn: (term) => deleteTermRequest(term.id),
    queryKey,
    defaultValues: {
      name: "",
      year: new Date().getFullYear(),
      start_date: "",
      end_date: "",
      description: "",
      status: "upcoming"
    }
  });

  const fields = useMemo(() => createTermFields(), []);

  const { data: termsResponse } = useAdmin<{ search: string }, TermPagination>({
    queryKey,
    search,
    defaultFilters: {
      search: ""
    },
    fetchFn: ({ page, per_page, filters }) =>
      getTermsRequest({
        page,
        per_page,
        search: filters.search,
        sort: "-year"
      })
  });

  const handleEdit = (term: Term) => {
    crud.openEdit({
      id: term.id,
      name: term.name,
      year: term.year,
      start_date: term.start_date?.slice(0, 10) ?? "",
      end_date: term.end_date?.slice(0, 10) ?? "",
      description: term.description ?? "",
      status: term.status
    });
  };

  const handleDelete = (term: Term) => {
    crud.openDelete({
      id: term.id,
      name: term.name,
      year: term.year,
      start_date: term.start_date?.slice(0, 10) ?? "",
      end_date: term.end_date?.slice(0, 10) ?? "",
      description: term.description ?? "",
      status: term.status
    });
  };

  const handleSearch = (value: string) => {
    setSearch(value);
  };

  const handlePageChange = (page: number) => {
    // Pagination is managed by useAdmin through its pagination state.
    // This callback is retained for ResourcePage navigation.
    setPaginationPage(page);
  };

  const [paginationPage, setPaginationPage] = useState(1);

  const terms = termsResponse.data ?? [];

  const currentPage = termsResponse.current_page ?? paginationPage;
  const lastPage = termsResponse.last_page ?? 1;
  const total = termsResponse.total ?? 0;

  const basePath = "/terms";
  const pageTitle = isCoach ? "My Terms" : "Terms";

  return (
    <>
      <ResourcePage
        title={pageTitle}
        total={total}
        dashboardHref="/dashboard"
        addLabel="Add Term"
        onAdd={canWrite ? crud.openAdd : undefined}
        search={search}
        onSearchChange={handleSearch}
        searchPlaceholder="Search terms"
        currentPage={currentPage}
        lastPage={lastPage}
        onPageChange={handlePageChange}
      >
        {terms.length > 0 ? (
          <section aria-label="Terms" className="grid grid-cols-1 gap-3">
            {terms.map((term) => (
              <ResourceCard
                key={term.id}
                item={term}
                title={`${term.name} ${term.year}`}
                href={`${basePath}/${term.id}`}
                onEdit={canWrite ? handleEdit : undefined}
                onDelete={canWrite ? handleDelete : undefined}
              >
                <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs">
                  <span>
                    {getTermDuration(term.start_date, term.end_date)}{" "}
                    {getTermDuration(term.start_date, term.end_date) === 1
                      ? "Week"
                      : "Weeks"}
                  </span>

                  <span className="text-muted-foreground">·</span>

                  <span>
                    {term.attendance_lists_count ?? 0}{" "}
                    {(term.attendance_lists_count ?? 0) === 1
                      ? "Attendance list"
                      : "Attendance lists"}
                  </span>
                </div>
              </ResourceCard>
            ))}
          </section>
        ) : (
          <ResourceEmptyState
            title="No terms found"
            description="Terms matching your search will appear here."
          />
        )}
      </ResourcePage>

      {canWrite && (
        <CrudFormModal
          crud={crud}
          schema={termSchema}
          fields={fields}
          resourceName="Term"
          canWrite={canWrite}
        />
      )}
    </>
  );
}

export default function Terms() {
  return <TermsContent />;
}
