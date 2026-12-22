"use client";

import { useMemo, useState } from "react";

import { useAuthUser } from "@/src/components/auth/shield";
import { useAdmin } from "@/src/hooks/useAdmin";
import { useCrudForm } from "@/src/hooks/useCrudForm";

import { ResourcePage } from "@/src/components/resource-list/page";
import { ResourceCard } from "@/src/components/resource-list/card";
import { ResourceEmptyState } from "@/src/components/resource-list/empty-state";
import { CrudFormModal } from "@/src/components/form/form-modal";

import { createGroupFields } from "./inputs";
import { groupSchema } from "./schema";

import {
  createGroupRequest,
  deleteGroupRequest,
  getGroupsRequest,
  loadGroupCoaches,
  loadGroupSchools,
  updateGroupRequest
} from "./requests";

import type { Group, GroupPagination } from "./requests";
import { ResourceGroupHeading } from "@/src/components/resource-list/group-heading";

function GroupsContent() {
  const user = useAuthUser();

  const canWrite = user?.role === "administrator";
  const isCoach = user?.role === "coach";

  const [search, setSearch] = useState("");

  const queryKey = ["admin", "groups"] as const;

  const fields = useMemo(
    () =>
      createGroupFields({
        loadSchools: loadGroupSchools,
        loadCoaches: loadGroupCoaches
      }),
    []
  );

  const {
    data: groupsResponse,
    pagination,
    setPagination
  } = useAdmin<{ search: string }, GroupPagination>({
    queryKey,
    search,
    defaultFilters: {
      search: ""
    },
    fetchFn: ({ page, per_page, filters }) =>
      getGroupsRequest({
        page,
        per_page,
        search: filters.search
      })
  });

  const crud = useCrudForm({
    schema: groupSchema,
    addFn: createGroupRequest,
    updateFn: updateGroupRequest,
    deleteFn: (group) => deleteGroupRequest(group.id),
    queryKey,
    defaultValues: {
      school_id: 0,
      name: "",
      description: "",
      coach_ids: []
    }
  });

  const handleEdit = (group: Group) => {
    crud.openEdit({
      id: group.id,
      school_id: group.school?.id ?? 0,
      name: group.name,
      description: group.description ?? "",
      coach_ids: group.coaches.map((coach) => coach.id)
    });
  };

  const handleDelete = (group: Group) => {
    crud.openDelete({
      id: group.id,
      school_id: group.school?.id ?? 0,
      name: group.name,
      description: group.description ?? "",
      coach_ids: group.coaches.map((coach) => coach.id)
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

  const groups = groupsResponse.data ?? [];

  const groupedGroups = useMemo(() => {
    const schoolGroups = new Map<
      string,
      {
        schoolId: number | null;
        schoolName: string;
        groups: Group[];
      }
    >();

    groups.forEach((group) => {
      const schoolId = group.school?.id ?? null;
      const schoolName = group.school?.name ?? "Unassigned School";
      const key = schoolId === null ? "unassigned" : String(schoolId);

      if (!schoolGroups.has(key)) {
        schoolGroups.set(key, {
          schoolId,
          schoolName,
          groups: []
        });
      }

      schoolGroups.get(key)!.groups.push(group);
    });

    return Array.from(schoolGroups.values()).sort((a, b) =>
      a.schoolName.localeCompare(b.schoolName)
    );
  }, [groups]);

  const currentPage = groupsResponse.current_page ?? 1;
  const lastPage = groupsResponse.last_page ?? 1;
  const total = groupsResponse.total ?? 0;

  const basePath = "/groups";

  const pageTitle = isCoach ? "My Groups" : "Groups";

  return (
    <>
      <ResourcePage
        title={pageTitle}
        total={total}
        dashboardHref="/dashboard"
        addLabel="Add Group"
        onAdd={canWrite ? crud.openAdd : undefined}
        search={search}
        onSearchChange={handleSearch}
        searchPlaceholder="Search groups"
        currentPage={currentPage}
        lastPage={lastPage}
        onPageChange={handlePageChange}
      >
        {groups.length > 0 ? (
          <section aria-label="Groups" className="grid grid-cols-1 gap-4">
            {groupedGroups.map((school) => (
              <div key={school.schoolId ?? "unassigned"} className="grid gap-3">
                <ResourceGroupHeading
                  title={school.schoolName}
                  variant="centered"
                />
                <div className="grid grid-cols-1 gap-3">
                  {school.groups.map((group) => (
                    <ResourceCard
                      key={group.id}
                      item={group}
                      title={group.name}
                      href={`${basePath}/${group.id}`}
                      onEdit={canWrite ? handleEdit : undefined}
                      onDelete={canWrite ? handleDelete : undefined}
                    >
                      <span className="text-xs">
                        {group.students_count}{" "}
                        {group.students_count === 1 ? "Student" : "Students"}
                      </span>
                    </ResourceCard>
                  ))}
                </div>
              </div>
            ))}
          </section>
        ) : (
          <ResourceEmptyState
            title="No groups found"
            description="Groups matching your search will appear here."
          />
        )}
      </ResourcePage>

      {canWrite && (
        <CrudFormModal
          crud={crud}
          schema={groupSchema}
          fields={fields}
          resourceName="Group"
          canWrite={canWrite}
        />
      )}
    </>
  );
}

export default function Groups() {
  return <GroupsContent />;
}
