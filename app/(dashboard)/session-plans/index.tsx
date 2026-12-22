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

import { loadSchoolOptions, loadGroupOptions } from "@/src/components/shared";

import { createSessionPlanFields } from "./inputs";
import { sessionPlanSchema } from "./schema";

import {
  createSessionPlanRequest,
  deleteSessionPlanRequest,
  getSessionPlansRequest,
  loadSessionPlanCoaches,
  updateSessionPlanRequest
} from "./requests";

import type { SessionPlan, SessionPlanPagination } from "./requests";
import { ResourceGroupHeading } from "@/src/components/resource-list/group-heading";

function formatSessionDate(date: string | null): string {
  if (!date) return "No date scheduled";

  const [year, month, day] = date.slice(0, 10).split("-").map(Number);

  if (!year || !month || !day) return date;

  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(year, month - 1, day));
}

function getDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatCreatedDate(date: string): string {
  return new Intl.DateTimeFormat("en-KE", {
    weekday: "long",
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(date));
}

function SessionPlansContent() {
  const user = useAuthUser();

  const isAdmin = user?.role === "administrator";
  const isCoach = user?.role === "coach";
  const canWrite = isAdmin || isCoach;

  const coachId = (user as typeof user & { coach?: { id: number } | null })
    ?.coach?.id;

  const [search, setSearch] = useState("");

  const queryKey = ["session-plans"] as const;

  const crud = useCrudForm({
    schema: sessionPlanSchema,
    addFn: createSessionPlanRequest,
    updateFn: updateSessionPlanRequest,
    deleteFn: (sessionPlan) => deleteSessionPlanRequest(sessionPlan.id),
    queryKey,
    canWrite,
    defaultValues: {
      school_id: 0,
      coach_id: coachId ?? 0,
      group_id: 0,
      topic: "",
      objective: "",
      category: "",
      session_date: "",
      start_time: "",
      end_time: "",
      duration_minutes: null,
      location: "",
      equipment: {},
      activities: []
    }
  });

  /* ------------------------------------------------------------------------ */
  /* SCHOOL → GROUP DEPENDENCY                                                */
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
      createSessionPlanFields({
        loadSchools: loadSchoolOptions,
        loadCoaches: loadSessionPlanCoaches,
        loadGroups: loadGroupOptions,
        schoolId:
          typeof schoolId === "number" && schoolId > 0 ? schoolId : null,
        isCoach
      }),
    [schoolId, isCoach]
  );

  /* ------------------------------------------------------------------------ */
  /* SESSION PLAN LIST                                                        */
  /* ------------------------------------------------------------------------ */

  const { data: sessionPlansResponse, setPagination } = useAdmin<
    { search: string; coach_id?: number },
    SessionPlanPagination
  >({
    queryKey: [...queryKey, coachId ?? "all"],
    search,
    defaultFilters: {
      search: "",
      ...(isCoach && coachId ? { coach_id: coachId } : {})
    },
    fetchFn: ({ page, per_page, filters }) =>
      getSessionPlansRequest({
        page,
        per_page,
        search: filters.search,
        coach_id: filters.coach_id,
        sort: "-created_at"
      })
  });

  const canManageSessionPlan = (sessionPlan: SessionPlan) =>
    isAdmin ||
    (isCoach && coachId !== undefined && sessionPlan.coach_id === coachId);

  /* ------------------------------------------------------------------------ */
  /* FORM ACTIONS                                                             */
  /* ------------------------------------------------------------------------ */

  const getFormValues = (sessionPlan: SessionPlan) => ({
    id: sessionPlan.id,
    school_id: Number(sessionPlan.group?.school_id ?? 0),
    coach_id: isCoach
      ? Number(coachId ?? 0)
      : Number(sessionPlan.coach?.id ?? sessionPlan.coach_id ?? 0),
    group_id: Number(sessionPlan.group?.id ?? sessionPlan.group_id ?? 0),
    topic: sessionPlan.topic,
    objective: sessionPlan.objective ?? "",
    category: sessionPlan.category,
    session_date: sessionPlan.session_date?.slice(0, 10) ?? "",
    start_time: sessionPlan.start_time?.slice(0, 5) ?? "",
    end_time: sessionPlan.end_time?.slice(0, 5) ?? "",
    duration_minutes: sessionPlan.duration_minutes ?? null,
    location: sessionPlan.location ?? "",
    equipment: sessionPlan.equipment ?? {},
    activities: sessionPlan.activities ?? []
  });

  const handleEdit = (sessionPlan: SessionPlan) => {
    const values = getFormValues(sessionPlan);
    crud.openEdit(values);
  };

  const handleDelete = (sessionPlan: SessionPlan) => {
    crud.openDelete(getFormValues(sessionPlan));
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

  const sessionPlans = sessionPlansResponse.data ?? [];

  /* ------------------------------------------------------------------------ */
  /* GROUP SESSION PLANS BY CREATION DATE                                     */
  /* ------------------------------------------------------------------------ */

  const groupedSessionPlans = useMemo(() => {
    const today = new Date();
    const yesterday = new Date(today);

    yesterday.setDate(yesterday.getDate() - 1);

    const todayKey = getDateKey(today);
    const yesterdayKey = getDateKey(yesterday);

    const groups = new Map<string, SessionPlan[]>();

    const sortedPlans = [...sessionPlans].sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    );

    sortedPlans.forEach((sessionPlan) => {
      const dateKey = getDateKey(new Date(sessionPlan.created_at));

      if (!groups.has(dateKey)) {
        groups.set(dateKey, []);
      }

      groups.get(dateKey)!.push(sessionPlan);
    });

    return Array.from(groups.entries()).map(([dateKey, plans]) => {
      let label: string;

      if (dateKey === todayKey) {
        label = "Today";
      } else if (dateKey === yesterdayKey) {
        label = "Yesterday";
      } else {
        label = formatCreatedDate(plans[0].created_at);
      }

      return {
        dateKey,
        label,
        plans
      };
    });
  }, [sessionPlans]);

  const currentPage = sessionPlansResponse.current_page ?? 1;
  const lastPage = sessionPlansResponse.last_page ?? 1;
  const total = sessionPlansResponse.total ?? 0;

  const basePath = "/session-plans";
  const pageTitle = isCoach ? "My Session Plans" : "Session Plans";

  return (
    <>
      <ResourcePage
        title={pageTitle}
        total={total}
        dashboardHref="dashboard"
        addLabel="Add Session Plan"
        onAdd={canWrite ? crud.openAdd : undefined}
        search={search}
        onSearchChange={handleSearch}
        searchPlaceholder="Search session plans"
        currentPage={currentPage}
        lastPage={lastPage}
        onPageChange={handlePageChange}
      >
        {sessionPlans.length > 0 ? (
          <section
            aria-label="Session Plans"
            className="grid grid-cols-1 gap-6"
          >
            {groupedSessionPlans.map((group) => (
              <div key={group.dateKey} className="grid gap-3">
                <ResourceGroupHeading title={group.label} variant="centered" />
                <div className="grid grid-cols-1 gap-3">
                  {group.plans.map((sessionPlan) => (
                    <ResourceCard
                      key={sessionPlan.id}
                      item={sessionPlan}
                      title={sessionPlan.topic}
                      href={`${basePath}/${sessionPlan.id}`}
                      showActions={canManageSessionPlan(sessionPlan)}
                      onEdit={
                        canManageSessionPlan(sessionPlan)
                          ? handleEdit
                          : undefined
                      }
                      onDelete={
                        canManageSessionPlan(sessionPlan)
                          ? handleDelete
                          : undefined
                      }
                    >
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                        <span>{sessionPlan.group?.name ?? "No Group"}</span>

                        <span className="text-muted-foreground">·</span>

                        <span>{sessionPlan.category}</span>

                        <span className="text-muted-foreground">·</span>

                        <span>
                          {formatSessionDate(sessionPlan.session_date)}
                        </span>
                      </div>
                    </ResourceCard>
                  ))}
                </div>
              </div>
            ))}
          </section>
        ) : (
          <ResourceEmptyState
            title="No session plans found"
            description="Session plans matching your search will appear here."
          />
        )}
      </ResourcePage>

      {canWrite && (
        <CrudFormModal
          crud={crud}
          schema={sessionPlanSchema}
          fields={fields}
          resourceName="Session Plan"
          canWrite={canWrite}
        />
      )}
    </>
  );
}

export default function SessionPlans() {
  return <SessionPlansContent />;
}
