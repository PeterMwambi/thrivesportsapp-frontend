"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useWatch } from "react-hook-form";
import { ToastNotify } from "@/src/components/ui/toast";
import {
  CalendarDays,
  Clock3,
  MapPin,
  Dumbbell,
  ClipboardList,
  UserRound,
  UsersRound,
  Users,
  School
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { useAuthUser } from "@/src/components/auth/shield";
import { useCrudForm } from "@/src/hooks/useCrudForm";

import { CrudFormModal } from "@/src/components/form/form-modal";

import {
  ResourceViewLayout,
  ResourceViewStatus,
  ResourceViewSection,
  ResourceViewPanel,
  ResourceViewSummaryCard,
  ResourceViewLinkCard
} from "@/src/components/resource-view";

import ViewDetail from "@/src/components/resource-view/detail";

import { loadSchoolOptions, loadGroupOptions } from "@/src/components/shared";

import { createSessionPlanFields } from "../inputs";
import { sessionPlanSchema } from "../schema";

import {
  createSessionPlanRequest,
  deleteSessionPlanRequest,
  getSessionPlanRequest,
  loadSessionPlanCoaches,
  updateSessionPlanRequest,
  exportSessionPlanRequest
} from "../requests";

import type { SessionPlan } from "../requests";
import SessionPlanViewSkeleton from "./skeleton";

interface SessionPlanViewProps {
  sessionPlanId: string;
}

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";

  const date = new Date(`${value.slice(0, 10)}T00:00:00`);

  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat("en-KE", {
        day: "numeric",
        month: "short",
        year: "numeric"
      }).format(date);
}

function formatTime(value: string | null | undefined): string {
  if (!value) return "—";

  const [hours, minutes] = value.split(":").map(Number);

  if (Number.isNaN(hours) || Number.isNaN(minutes)) return value;

  const date = new Date();
  date.setHours(hours, minutes, 0, 0);

  return new Intl.DateTimeFormat("en-KE", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true
  }).format(date);
}

function formatDuration(minutes: number | null | undefined): string {
  if (!minutes) return "—";

  const hours = Math.floor(minutes / 60);
  const remaining = minutes % 60;

  if (hours && remaining) return `${hours}h ${remaining}m`;
  if (hours) return `${hours} ${hours === 1 ? "hour" : "hours"}`;

  return `${remaining} min`;
}

export default function SessionPlanView({
  sessionPlanId
}: SessionPlanViewProps) {
  const user = useAuthUser();

  const [isExporting, setIsExporting] = useState(false);

  const isAdmin = user?.role === "administrator";
  const isCoach = user?.role === "coach";

  const coachId = (user as typeof user & { coach?: { id: number } | null })
    ?.coach?.id;

  const id = Number(sessionPlanId);
  const isValidId = Number.isInteger(id) && id > 0;

  /* ------------------------------------------------------------------------ */
  /* FORM                                                                     */
  /* ------------------------------------------------------------------------ */

  const crud = useCrudForm({
    schema: sessionPlanSchema,
    addFn: createSessionPlanRequest,
    updateFn: updateSessionPlanRequest,
    deleteFn: (sessionPlan) => deleteSessionPlanRequest(sessionPlan.id),
    queryKey: ["session-plans", "detail", id],
    defaultValues: {
      school_id: 0,
      coach_id: 0,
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
  /* SESSION PLAN                                                             */
  /* ------------------------------------------------------------------------ */

  const {
    data: sessionPlan,
    isPending,
    isError,
    refetch
  } = useQuery({
    queryKey: ["admin", "session-plans", "detail", id],
    queryFn: () => getSessionPlanRequest(id),
    enabled: isValidId
  });

  /* ------------------------------------------------------------------------ */
  /* PERMISSIONS & FORM ACTIONS                                               */
  /* ------------------------------------------------------------------------ */

  const canManageSessionPlan =
    !!sessionPlan &&
    (isAdmin ||
      (isCoach && coachId !== undefined && sessionPlan.coach_id === coachId));

  const getFormValues = (plan: SessionPlan) => ({
    id: plan.id,
    school_id: Number(plan.group?.school_id ?? 0),
    coach_id: Number(plan.coach?.id ?? plan.coach_id ?? 0),
    group_id: Number(plan.group?.id ?? plan.group_id ?? 0),
    topic: plan.topic,
    objective: plan.objective ?? "",
    category: plan.category,
    session_date: plan.session_date?.slice(0, 10) ?? "",
    start_time: plan.start_time?.slice(0, 5) ?? "",
    end_time: plan.end_time?.slice(0, 5) ?? "",
    duration_minutes: plan.duration_minutes ?? null,
    location: plan.location ?? "",
    equipment: plan.equipment ?? {},
    activities: plan.activities ?? []
  });

  const handleEdit = () => {
    if (!sessionPlan || !canManageSessionPlan) return;

    crud.openEdit(getFormValues(sessionPlan));
  };

  const handleDelete = () => {
    if (!sessionPlan || !canManageSessionPlan) return;

    crud.openDelete(getFormValues(sessionPlan));
  };

  const handleExport = async () => {
    if (!sessionPlan) return;

    try {
      setIsExporting(true);

      const blob = await exportSessionPlanRequest(sessionPlan.id);
      const url = window.URL.createObjectURL(blob);

      const link = document.createElement("a");
      link.href = url;
      link.download = `session-plan-${sessionPlan.id}.pdf`;

      document.body.appendChild(link);
      link.click();
      link.remove();

      window.setTimeout(() => {
        window.URL.revokeObjectURL(url);
      }, 1000);

      ToastNotify.success("Session plan exported successfully.");
    } catch {
      ToastNotify.error("Unable to export session plan.");
    } finally {
      setIsExporting(false);
    }
  };

  /* ------------------------------------------------------------------------ */
  /* LOADING & ERROR STATES                                                   */
  /* ------------------------------------------------------------------------ */

  if (!isValidId) {
    return <ResourceViewStatus status="invalid" resource="session plan" />;
  }

  if (isPending) {
    return <SessionPlanViewSkeleton />;
  }

  if (isError || !sessionPlan) {
    return (
      <ResourceViewStatus
        status="error"
        resource="session plan"
        onRetry={() => refetch()}
      />
    );
  }

  /* ------------------------------------------------------------------------ */
  /* DISPLAY DATA                                                             */
  /* ------------------------------------------------------------------------ */

  const equipment = Object.entries(sessionPlan.equipment ?? {});
  const activities = sessionPlan.activities ?? [];

  const coachName =
    sessionPlan.coach?.fullname ||
    [sessionPlan.coach?.firstname, sessionPlan.coach?.lastname]
      .filter(Boolean)
      .join(" ") ||
    "—";

  return (
    <>
      <ResourceViewLayout
        title={sessionPlan.topic}
        subtitle={`${sessionPlan.group.name} · ${sessionPlan.group?.school?.name ?? "—"}`}
        backHref="/session-plans"
        onEdit={canManageSessionPlan ? handleEdit : undefined}
        onDelete={canManageSessionPlan ? handleDelete : undefined}
        onExport={handleExport}
      >
        {/* Overview */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-4">
          <ResourceViewSummaryCard
            label="Group"
            value={sessionPlan.group.name}
            icon={<Users className="size-5" />}
          />

          <ResourceViewSummaryCard
            label="School"
            value={sessionPlan.group?.school?.name ?? "—"}
            icon={<School className="size-5" />}
          />

          <ResourceViewSummaryCard
            label="Category"
            value={sessionPlan.category}
            icon={<CalendarDays className="size-5" />}
          />

          <ResourceViewSummaryCard
            label="Duration"
            value={formatDuration(sessionPlan.duration_minutes)}
            icon={<Clock3 className="size-5" />}
          />

          <ResourceViewSummaryCard
            label="Activities"
            value={activities.length}
            icon={<ClipboardList className="size-5" />}
          />

          <ResourceViewSummaryCard
            label="Equipment"
            value={equipment.length}
            icon={<Dumbbell className="size-5" />}
          />
        </div>
        {/* Session details */}
        <ResourceViewSection title="Session Details">
          <ResourceViewPanel>
            <div className="grid grid-cols-2 gap-x-4 gap-y-5 sm:grid-cols-4">
              <ViewDetail
                label="Date"
                value={formatDate(sessionPlan.session_date)}
              />

              <ViewDetail
                label="Start time"
                value={formatTime(sessionPlan.start_time)}
              />

              <ViewDetail
                label="End time"
                value={formatTime(sessionPlan.end_time)}
              />

              <ViewDetail
                label="Location"
                icon={<MapPin className="size-4" />}
                value={sessionPlan.location || "—"}
              />
            </div>

            {sessionPlan.objective && (
              <div className="mt-5 border-t border-border pt-4">
                <ViewDetail label="Objective" value={sessionPlan.objective} />
              </div>
            )}
          </ResourceViewPanel>
        </ResourceViewSection>
        {/* Coach and group */}
        {isAdmin && (
          <ResourceViewSection title="Coach and Group">
            <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
              <ResourceViewPanel>
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                  <UserRound className="size-4 text-primary" />
                  Coach
                </div>

                {sessionPlan.coach?.id ? (
                  <ResourceViewLinkCard
                    href={`/admin/coaches/${sessionPlan.coach.id}`}
                    title={coachName}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">{coachName}</p>
                )}
              </ResourceViewPanel>

              <ResourceViewPanel>
                <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
                  <UsersRound className="size-4 text-primary" />
                  Group
                </div>

                {sessionPlan.group?.id ? (
                  <ResourceViewLinkCard
                    href={`/admin/groups/${sessionPlan.group.id}`}
                    title={sessionPlan.group.name}
                    subtitle={sessionPlan.group.school?.name}
                  />
                ) : (
                  <p className="text-sm text-muted-foreground">—</p>
                )}
              </ResourceViewPanel>
            </div>
          </ResourceViewSection>
        )}
        {/* Equipment */}
        <ResourceViewSection title="Required Equipment">
          <ResourceViewPanel>
            {equipment.length > 0 ? (
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                {equipment.map(([name, quantity]) => (
                  <div
                    key={name}
                    className="rounded-lg border border-border bg-light p-3"
                  >
                    <p className="text-xs capitalize text-muted-foreground">
                      {name}
                    </p>
                    <p className="mt-1 text-lg font-semibold">{quantity}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No equipment specified.
              </p>
            )}
          </ResourceViewPanel>
        </ResourceViewSection>
        {/* Activities */}
        <ResourceViewSection title="Activities">
          <ResourceViewPanel>
            {activities.length > 0 ? (
              <div className="space-y-3">
                {activities.map((activity, index) => (
                  <div
                    key={`${activity.name}-${index}`}
                    className="rounded-lg border border-border bg-light p-4"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-sm font-semibold text-primary">
                          {index + 1}
                        </span>

                        <h3 className="truncate text-sm font-semibold">
                          {activity.name}
                        </h3>
                      </div>

                      <span className="shrink-0 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                        {activity.duration}
                      </span>
                    </div>

                    {activity.tasks?.length > 0 && (
                      <ul className="mt-4 space-y-2 border-t border-border pt-3">
                        {activity.tasks.map((task, taskIndex) => (
                          <li
                            key={`${task}-${taskIndex}`}
                            className="flex items-start gap-2 text-sm"
                          >
                            <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                            {task}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No activities added.
              </p>
            )}
          </ResourceViewPanel>
        </ResourceViewSection>
      </ResourceViewLayout>

      {/* Create / Edit / Delete modal */}
      {canManageSessionPlan && (
        <CrudFormModal
          crud={crud}
          schema={sessionPlanSchema}
          fields={fields}
          resourceName="Session Plan"
          canWrite={canManageSessionPlan}
        />
      )}
    </>
  );
}
