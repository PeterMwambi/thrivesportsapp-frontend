"use client";

import { useState } from "react";

import { useAuthUser } from "@/src/components/auth/shield";
import { useAdmin } from "@/src/hooks/useAdmin";
import { useCrudForm } from "@/src/hooks/useCrudForm";

import { ResourcePage } from "@/src/components/resource-list/page";
import { ResourceCard } from "@/src/components/resource-list/card";
import { ResourceEmptyState } from "@/src/components/resource-list/empty-state";
import { CrudFormModal } from "@/src/components/form/form-modal";

import { coachFields } from "./inputs";
import { coachSchema } from "./schema";

import {
  createCoachRequest,
  deleteCoachRequest,
  getCoachesRequest,
  updateCoachRequest
} from "./requests";

import type { Coach, CoachPagination } from "./requests";

function CoachesContent() {
  const user = useAuthUser();

  const canWrite = user?.role === "administrator";
  const isCoach = user?.role === "coach";

  const [search, setSearch] = useState("");

  const queryKey = ["admin", "coaches"] as const;

  const {
    data: coachesResponse,
    pagination,
    setPagination
  } = useAdmin<{ search: string }, CoachPagination>({
    queryKey,
    search,
    defaultFilters: {
      search: ""
    },
    fetchFn: ({ page, per_page, filters }) =>
      getCoachesRequest({
        page,
        per_page,
        search: filters.search
      })
  });

  const crud = useCrudForm({
    schema: coachSchema,
    addFn: createCoachRequest,
    updateFn: updateCoachRequest,
    deleteFn: (coach) => deleteCoachRequest(coach.id),
    queryKey,
    defaultValues: {
      firstname: "",
      lastname: "",
      email: "",
      phone_number: "",
      gender: ""
    }
  });

  const handleEdit = (coach: Coach) => {
    crud.openEdit({
      ...coach,
      email: coach.email ?? "",
      phone_number: coach.phone_number ?? "",
      gender: coach.gender ?? ""
    });
  };

  const handleDelete = (coach: Coach) => {
    crud.openDelete({
      ...coach,
      email: coach.email ?? "",
      phone_number: coach.phone_number ?? "",
      gender: coach.gender ?? ""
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

  const coaches = coachesResponse.data ?? [];

  const currentPage = coachesResponse.current_page ?? 1;
  const lastPage = coachesResponse.last_page ?? 1;
  const total = coachesResponse.total ?? 0;

  const basePath = "/coaches";

  const pageTitle = isCoach ? "My Coaches" : "Coaches";

  return (
    <>
      <ResourcePage
        title={pageTitle}
        total={total}
        dashboardHref="/dashboard"
        addLabel="Add Coach"
        onAdd={canWrite ? crud.openAdd : undefined}
        search={search}
        onSearchChange={handleSearch}
        searchPlaceholder="Search coaches"
        currentPage={currentPage}
        lastPage={lastPage}
        onPageChange={handlePageChange}
      >
        {coaches.length > 0 ? (
          <section aria-label="Coaches" className="grid grid-cols-1 gap-4">
            {coaches.map((coach) => (
              <ResourceCard
                key={coach.id}
                item={coach}
                title={coach.fullname}
                href={`${basePath}/${coach.id}`}
                image={coach.image_url}
                AllowAvatarOrImage
                onEdit={canWrite ? handleEdit : undefined}
                onDelete={canWrite ? handleDelete : undefined}
              >
                <span className="text-xs">
                  {coach.phone_number ?? "No phone number"}
                </span>
                <span className="mx-1.5">·</span>
                <span className="text-xs">
                  {coach.groups_count}{" "}
                  {coach.groups_count === 1 ? "Group" : "Groups"}
                </span>
              </ResourceCard>
            ))}
          </section>
        ) : (
          <ResourceEmptyState
            title="No coaches found"
            description="Coaches matching your search will appear here."
          />
        )}
      </ResourcePage>

      {canWrite && (
        <CrudFormModal
          crud={crud}
          schema={coachSchema}
          fields={coachFields}
          resourceName="Coach"
          canWrite={canWrite}
        />
      )}
    </>
  );
}

export default function Coaches() {
  return <CoachesContent />;
}
