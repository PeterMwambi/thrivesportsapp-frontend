"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import {
  CalendarCheck,
  CalendarDays,
  ClipboardList,
  Clock3,
  FileText
} from "lucide-react";

import { useAuthUser } from "@/src/components/auth/shield";
import { useCrudForm } from "@/src/hooks/useCrudForm";

import { CrudFormModal } from "@/src/components/form/form-modal";

import {
  ResourceViewLayout,
  ResourceViewStatus,
  ResourceViewSection,
  ResourceViewLinkCard,
  ResourceViewDetailGrid,
  ResourceViewSummaryCard
} from "@/src/components/resource-view";

import { createTermFields } from "../inputs";
import { termSchema } from "../schema";

import {
  getTermRequest,
  createTermRequest,
  updateTermRequest,
  deleteTermRequest
} from "../requests";

import type { TermDetail } from "../requests";
import TermViewSkeleton from "./skeleton";

interface TermViewProps {
  termId: string;
}

/* -------------------------------------------------------------------------- */
/* HELPERS                                                                    */
/* -------------------------------------------------------------------------- */

function formatDate(value: string | null) {
  if (!value) return "—";

  const [year, month, day] = value.slice(0, 10).split("-").map(Number);

  if (!year || !month || !day) return "—";

  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(year, month - 1, day));
}

function getTermDuration(startDate: string, endDate: string): number {
  const start = new Date(`${startDate.slice(0, 10)}T00:00:00`);
  const end = new Date(`${endDate.slice(0, 10)}T00:00:00`);

  const days = Math.ceil(
    (end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );

  return Math.max(0, Math.ceil(days / 7));
}

/* -------------------------------------------------------------------------- */
/* TERM VIEW                                                                  */
/* -------------------------------------------------------------------------- */

export default function TermView({ termId }: TermViewProps) {
  const router = useRouter();
  const user = useAuthUser();

  const canWrite = user?.role === "administrator";
  const isCoach = user?.role === "coach";

  const id = Number(termId);
  const isValidId = Number.isInteger(id) && id > 0;

  const queryKey = ["admin", "terms"] as const;

  const crud = useCrudForm({
    schema: termSchema,
    addFn: createTermRequest,
    updateFn: updateTermRequest,
    deleteFn: async (term) => {
      const result = await deleteTermRequest(term.id);

      if (result.success) {
        router.push("/admin/terms");
      }

      return result;
    },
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

  const {
    data: term,
    isPending,
    isError,
    refetch
  } = useQuery({
    queryKey: [...queryKey, "detail", id],
    queryFn: () => getTermRequest(id),
    enabled: isValidId
  });

  if (!isValidId) {
    return <ResourceViewStatus status="invalid" resource="term" />;
  }

  if (isPending) {
    return <TermViewSkeleton />;
  }

  if (isError || !term) {
    return (
      <ResourceViewStatus
        status="error"
        resource="term"
        onRetry={() => refetch()}
      />
    );
  }

  const getFormValues = (term: TermDetail) => ({
    id: term.id,
    name: term.name,
    year: term.year,
    start_date: term.start_date?.slice(0, 10) ?? "",
    end_date: term.end_date?.slice(0, 10) ?? "",
    description: term.description ?? "",
    status: term.status
  });

  const handleEdit = () => {
    crud.openEdit(getFormValues(term));
  };

  const handleDelete = () => {
    crud.openDelete(getFormValues(term));
  };

  const duration = getTermDuration(term.start_date, term.end_date);
  const attendanceLists = term.attendance_lists ?? [];

  const details = [
    { label: "Term", value: term.name },
    { label: "Academic year", value: term.year },
    {
      label: "Attendance lists",
      value: term.attendance_lists_count ?? attendanceLists.length
    }
  ];

  return (
    <>
      <ResourceViewLayout
        title={`${term.name} ${term.year}`}
        backHref="/terms"
        onEdit={canWrite ? handleEdit : undefined}
        onDelete={canWrite ? handleDelete : undefined}
      >
        {/* Overview */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ResourceViewSummaryCard
            label="Start date"
            value={formatDate(term.start_date)}
            icon={<CalendarDays size={19} />}
          />

          <ResourceViewSummaryCard
            label="End date"
            value={formatDate(term.end_date)}
            icon={<CalendarCheck size={19} />}
          />

          <ResourceViewSummaryCard
            label="Duration"
            value={`${duration} ${duration === 1 ? "Week" : "Weeks"}`}
            icon={<Clock3 size={19} />}
          />
        </div>

        {/* Term information */}
        <ResourceViewSection title="Term information">
          <ResourceViewDetailGrid
            items={details}
            columns="sm:grid-cols-2 lg:grid-cols-3"
            variant="cards"
          />
        </ResourceViewSection>

        {/* Description */}
        {term.description && (
          <ResourceViewSection title="Description">
            <div className="flex items-start gap-3 rounded-xl border border-border p-4">
              <FileText size={18} className="mt-0.5 shrink-0 text-primary" />

              <p className="whitespace-pre-wrap text-sm leading-6 text-muted-foreground">
                {term.description}
              </p>
            </div>
          </ResourceViewSection>
        )}

        {/* Attendance lists */}
        <ResourceViewSection title="Attendance lists">
          {attendanceLists.length > 0 ? (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {attendanceLists.map((list) => (
                <ResourceViewLinkCard
                  key={list.id}
                  href={`/attendance/lists/${list.id}`}
                  title={list.name}
                  subtitle={list.group?.name ?? "No group assigned"}
                />
              ))}
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border px-4 py-10 text-center">
              <div className="mb-3 flex size-11 items-center justify-center rounded-full bg-light text-muted-foreground">
                <ClipboardList size={20} />
              </div>

              <p className="text-sm font-medium text-foreground">
                No attendance lists yet
              </p>

              <p className="mt-1 text-xs text-muted-foreground">
                Attendance lists created for this term will appear here.
              </p>
            </div>
          )}
        </ResourceViewSection>
      </ResourceViewLayout>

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
