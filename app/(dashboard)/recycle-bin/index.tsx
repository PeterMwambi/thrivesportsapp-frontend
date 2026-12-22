"use client";

import { useState } from "react";
import { RotateCcw, Trash2 } from "lucide-react";

import { useAuthUser } from "@/src/components/auth/shield";
import { useAdmin } from "@/src/hooks/useAdmin";
import { useCrudForm } from "@/src/hooks/useCrudForm";

import { ResourcePage } from "@/src/components/resource-list/page";
import { ResourceCard } from "@/src/components/resource-list/card";
import { ResourceEmptyState } from "@/src/components/resource-list/empty-state";

import {
  emptyRecycleBinRequest,
  getRecycleBinRequest,
  permanentlyDeleteRecycleBinRequest,
  restoreRecycleBinRequest
} from "./requests";

import type { RecycleBinItem, RecycleBinPagination } from "./requests";

import { recycleBinTypeOptions } from "./inputs";
import { recycleBinSchema } from "./schema";

function formatDeletedDate(date: string | null): string {
  if (!date) return "Unknown date";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Unknown date";
  }

  return new Intl.DateTimeFormat("en-KE", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(parsedDate);
}

function RecycleBinContent() {
  const user = useAuthUser();

  const canWrite = user?.role === "administrator";

  const [search, setSearch] = useState("");
  const [type, setType] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const queryKey = ["admin", "recycle-bin", type] as const;

  const { executeAction, isActionPending } = useCrudForm({
    schema: recycleBinSchema,
    queryKey,
    canWrite
  });

  const {
    data: recycleBinResponse,
    pagination,
    setPagination
  } = useAdmin<{ search: string; type: string }, RecycleBinPagination>({
    queryKey,
    search,
    defaultFilters: {
      search: "",
      type: ""
    },
    fetchFn: ({ page, per_page, filters }) =>
      getRecycleBinRequest({
        page,
        per_page,
        search: filters.search,
        type
      })
  });

  const handleSearch = (value: string) => {
    setSearch(value);

    setPagination((current) => ({
      ...current,
      pageIndex: 0
    }));
  };

  const handleTypeChange = (value: string) => {
    setType(value);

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

  const handleRestore = async (item: RecycleBinItem) => {
    const confirmed = window.confirm(`Restore "${item.name}"?`);

    if (!confirmed) return;

    setActionMessage("");
    setActionError("");

    const result = await executeAction(() =>
      restoreRecycleBinRequest({
        id: item.id,
        type: item.type
      })
    );

    if (result.success) {
      setActionMessage(result.message || "Record restored successfully.");
      setActionError("");
    } else {
      setActionError(result.message || "Failed to restore the record.");
      setActionMessage("");
    }
  };

  const handlePermanentDelete = async (item: RecycleBinItem) => {
    const confirmed = window.confirm(
      `Permanently delete "${item.name}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    setActionMessage("");
    setActionError("");

    const result = await executeAction(() =>
      permanentlyDeleteRecycleBinRequest({
        id: item.id,
        type: item.type
      })
    );

    if (result.success) {
      setActionMessage(result.message || "Record permanently deleted.");
      setActionError("");
    } else {
      setActionError(result.message || "Failed to delete the record.");
      setActionMessage("");
    }
  };

  const handleEmptyRecycleBin = async () => {
    const confirmed = window.confirm(
      "Permanently delete every record in the Recycle Bin? This action cannot be undone."
    );

    if (!confirmed) return;

    setActionMessage("");
    setActionError("");

    const result = await executeAction(emptyRecycleBinRequest);

    if (result.success) {
      setActionMessage(result.message || "Recycle Bin emptied successfully.");
      setActionError("");

      setPagination((current) => ({
        ...current,
        pageIndex: 0
      }));
    } else {
      setActionError(result.message || "Failed to empty the Recycle Bin.");
      setActionMessage("");
    }
  };

  const records = recycleBinResponse.data ?? [];

  const currentPage = recycleBinResponse.current_page ?? 1;
  const lastPage = recycleBinResponse.last_page ?? 1;
  const total = recycleBinResponse.total ?? 0;

  if (!user) {
    return null;
  }

  if (!canWrite) {
    return (
      <ResourceEmptyState
        title="Access restricted"
        description="You do not have permission to access the Recycle Bin."
      />
    );
  }

  return (
    <ResourcePage
      title="Recycle Bin"
      total={total}
      dashboardHref="/dashboard"
      addLabel="Empty Recycle Bin"
      onAdd={total > 0 && !isActionPending ? handleEmptyRecycleBin : undefined}
      search={search}
      onSearchChange={handleSearch}
      searchPlaceholder="Search deleted records"
      currentPage={currentPage}
      lastPage={lastPage}
      onPageChange={handlePageChange}
    >
      <section className="grid gap-4">
        {/* Resource type filter */}
        <div className="flex justify-end">
          <select
            value={type}
            onChange={(event) => handleTypeChange(event.target.value)}
            aria-label="Filter by resource type"
            className="h-10 w-full max-w-56 rounded-xl border border-border bg-background px-3 text-sm text-foreground outline-none transition-colors focus:border-primary"
          >
            {recycleBinTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>

        {/* Feedback */}
        {actionMessage && (
          <p
            role="status"
            className="rounded-xl bg-primary/10 px-4 py-3 text-sm text-primary"
          >
            {actionMessage}
          </p>
        )}

        {actionError && (
          <p
            role="alert"
            className="rounded-xl bg-danger/10 px-4 py-3 text-sm text-danger"
          >
            {actionError}
          </p>
        )}

        {/* Deleted records */}
        {records.length > 0 ? (
          <div className="grid grid-cols-1 gap-3">
            {records.map((item) => (
              <ResourceCard
                key={`${item.type}-${item.id}`}
                item={item}
                title={item.name}
                showActions={false}
              >
                <div className="grid gap-3">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                    <span>{item.type_label}</span>
                    <span>·</span>
                    <span>Deleted {formatDeletedDate(item.deleted_at)}</span>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      disabled={isActionPending}
                      onClick={() => handleRestore(item)}
                      className="inline-flex h-9 items-center gap-2 rounded-lg border border-primary/30 px-3 text-xs font-medium text-primary transition-colors hover:bg-primary/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <RotateCcw className="size-3.5" />
                      Restore
                    </button>

                    <button
                      type="button"
                      disabled={isActionPending}
                      onClick={() => handlePermanentDelete(item)}
                      className="inline-flex h-9 items-center gap-2 rounded-lg border border-danger/30 px-3 text-xs font-medium text-danger transition-colors hover:bg-danger/10 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 className="size-3.5" />
                      Delete Permanently
                    </button>
                  </div>
                </div>
              </ResourceCard>
            ))}
          </div>
        ) : (
          <ResourceEmptyState
            title="Recycle Bin is empty"
            description="Deleted records will appear here."
          />
        )}
      </section>
    </ResourcePage>
  );
}

export default function RecycleBin() {
  return <RecycleBinContent />;
}
