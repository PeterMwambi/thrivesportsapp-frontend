"use client";

import { GraduationCap, UserRound } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { useAuthUser } from "@/src/components/auth/shield";
import { useCrudForm } from "@/src/hooks/useCrudForm";

import { CrudFormModal } from "@/src/components/form/form-modal";

import {
  ResourceViewLayout,
  ResourceViewStatus,
  ResourceViewSection,
  ResourceViewSummaryCard,
  ResourceViewLinkList
} from "@/src/components/resource-view";

import { createGroupFields } from "../inputs";
import { groupSchema } from "../schema";

import {
  createGroupRequest,
  deleteGroupRequest,
  getGroupRequest,
  loadGroupCoaches,
  loadGroupSchools,
  updateGroupRequest
} from "../requests";

import { getStudentAge } from "../../students";
import GroupViewSkeleton from "./skeleton";

interface GroupViewProps {
  groupId: string;
}

export default function GroupView({ groupId }: GroupViewProps) {
  const user = useAuthUser();
  const canWrite = user?.role === "administrator";
  const id = Number(groupId);
  const isValidId = Number.isInteger(id) && id > 0;

  const queryKey = ["admin", "groups"] as const;

  const fields = [
    ...createGroupFields({
      loadSchools: loadGroupSchools,
      loadCoaches: loadGroupCoaches
    })
  ];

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

  const {
    data: group,
    isPending,
    isError,
    refetch
  } = useQuery({
    queryKey: ["admin", "groups", "detail", id],
    queryFn: () => getGroupRequest(id),
    enabled: isValidId
  });

  const getFormValues = () => {
    if (!group) return null;

    return {
      id: group.id,
      school_id: group.school?.id ?? 0,
      name: group.name,
      description: group.description ?? "",
      coach_ids: group.coaches.map((coach) => coach.id)
    };
  };

  const handleEdit = () => {
    const values = getFormValues();

    if (values) {
      crud.openEdit(values);
    }
  };

  const handleDelete = () => {
    const values = getFormValues();

    if (values) {
      crud.openDelete(values);
    }
  };

  if (!isValidId) {
    return <ResourceViewStatus status="invalid" resource="group" />;
  }

  if (isPending) {
    return <GroupViewSkeleton />;
  }
  if (isError || !group) {
    return (
      <ResourceViewStatus
        status="error"
        resource="group"
        onRetry={() => refetch()}
      />
    );
  }

  return (
    <>
      <ResourceViewLayout
        title={group.name}
        subtitle={group.school?.name}
        backHref="/groups"
        onEdit={canWrite ? handleEdit : undefined}
        onDelete={canWrite ? handleDelete : undefined}
      >
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <ResourceViewSummaryCard
            label="Students"
            value={group.students_count}
            icon={<GraduationCap className="size-5" />}
          />

          <ResourceViewSummaryCard
            label={canWrite ? "Coaches" : "Coach"}
            value={canWrite ? group.coaches.length : "You"}
            icon={<UserRound className="size-5" />}
          />
        </div>

        {canWrite && (
          <ResourceViewSection title="Coaches">
            <ResourceViewLinkList
              items={group.coaches}
              getKey={(coach) => coach.id}
              getHref={(coach) => `/admin/coaches/${coach.id}`}
              getTitle={(coach) => `${coach.firstname} ${coach.lastname}`}
              emptyMessage="No coaches assigned."
            />
          </ResourceViewSection>
        )}

        <ResourceViewSection title="Students">
          <ResourceViewLinkList
            items={group.students}
            getKey={(student) => student.id}
            getHref={(student) => `/admin/students/${student.id}`}
            getTitle={(student) => `${student.first_name} ${student.last_name}`}
            getSubtitle={(student) => {
              const age = getStudentAge(student.date_of_birth);

              return (
                <>
                  {student.gender || "—"}
                  {age !== null && ` · ${age} ${age === 1 ? "year" : "years"}`}
                </>
              );
            }}
            emptyMessage="No students registered."
          />
        </ResourceViewSection>
      </ResourceViewLayout>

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
