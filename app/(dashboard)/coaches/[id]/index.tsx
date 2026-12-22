"use client";

import { useQuery } from "@tanstack/react-query";

import { useAuthUser } from "@/src/components/auth/shield";
import { useCrudForm } from "@/src/hooks/useCrudForm";
import Image from "next/image";
import { CrudFormModal } from "@/src/components/form/form-modal";

import {
  ResourceViewLayout,
  ResourceViewStatus,
  ResourceViewSection,
  ResourceViewDetailGrid,
  ResourceViewLinkList
} from "@/src/components/resource-view";

import { coachFields } from "../inputs";
import { coachSchema } from "../schema";

import {
  deleteCoachRequest,
  getCoachRequest,
  updateCoachRequest,
  createCoachRequest
} from "../requests";
import CoachViewSkeleton from "./skeleton";

interface CoachViewProps {
  coachId: string;
}

export default function CoachView({ coachId }: CoachViewProps) {
  const user = useAuthUser();
  const canWrite = user?.role === "administrator";

  const id = Number(coachId);
  const isValidId = Number.isInteger(id) && id > 0;

  const queryKey = ["admin", "coaches"] as const;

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

  const {
    data: coach,
    isPending,
    isError,
    refetch
  } = useQuery({
    queryKey: ["admin", "coaches", "detail", id],
    queryFn: () => getCoachRequest(id),
    enabled: isValidId
  });

  const normalizeGender = (gender: string | null) => {
    return gender === "Male" || gender === "Female" ? gender : "";
  };

  const getFormValues = () => {
    if (!coach) return null;

    return {
      id: coach.id,
      firstname: coach.firstname,
      lastname: coach.lastname,
      email: coach.email ?? "",
      phone_number: coach.phone_number ?? "",
      gender: normalizeGender(coach.gender)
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
    return <ResourceViewStatus status="invalid" resource="coach" />;
  }

  if (isPending) {
    return <CoachViewSkeleton />;
  }

  if (isError || !coach) {
    return (
      <ResourceViewStatus
        status="error"
        resource="coach"
        onRetry={() => refetch()}
      />
    );
  }

  const details = [
    { label: "First name", value: coach.firstname },
    { label: "Last name", value: coach.lastname },
    { label: "Gender", value: coach.gender || "—" },
    { label: "Phone number", value: coach.phone_number || "—" },
    { label: "Email", value: coach.email || "—" }
  ];

  return (
    <>
      <ResourceViewLayout
        title={coach.fullname}
        backHref="/coaches"
        onEdit={canWrite ? handleEdit : undefined}
        onDelete={canWrite ? handleDelete : undefined}
      >
        <ResourceViewSection title="Personal information">
          <div className="flex flex-col gap-5 md:flex-row md:items-start">
            {/* Profile image */}
            <div className="relative flex size-40 shrink-0 items-center justify-center self-center overflow-hidden rounded-full border border-border/60 bg-muted text-3xl font-semibold text-muted-foreground md:self-start">
              {coach.image_url ? (
                <Image
                  src={coach.image_url}
                  alt={`${coach.fullname} profile`}
                  fill
                  sizes="112px"
                  className="object-cover"
                />
              ) : (
                coach.fullname.trim().charAt(0).toUpperCase() || "?"
              )}
            </div>

            {/* Personal details */}
            <div className="min-w-0 flex-1">
              <ResourceViewDetailGrid
                items={details}
                columns="sm:grid-cols-2 lg:grid-cols-3"
                variant="cards"
              />
            </div>
          </div>
        </ResourceViewSection>

        <ResourceViewSection title="Groups">
          <ResourceViewLinkList
            items={coach.groups}
            getKey={(group) => group.id}
            getHref={(group) => `/groups/${group.id}`}
            getTitle={(group) => group.name}
            getSubtitle={(group) => group.school || undefined}
            emptyMessage="This coach is not assigned to any groups."
          />
        </ResourceViewSection>
      </ResourceViewLayout>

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
