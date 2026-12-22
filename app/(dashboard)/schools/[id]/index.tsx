"use client";

import { useQuery } from "@tanstack/react-query";
import {
  CalendarDays,
  GraduationCap,
  Mail,
  Phone,
  UserRound,
  Users
} from "lucide-react";

import { useAuthUser } from "@/src/components/auth/shield";
import { useCrudForm } from "@/src/hooks/useCrudForm";

import { CrudFormModal } from "@/src/components/form/form-modal";

import {
  ResourceViewLayout,
  ResourceViewStatus,
  ResourceViewSection,
  ResourceViewPanel,
  ResourceViewSummaryCard,
  ResourceViewDetailGrid,
  ResourceViewLinkList
} from "@/src/components/resource-view";

import { schoolFields } from "../inputs";
import { schoolSchema } from "../schema";

import {
  createSchoolRequest,
  deleteSchoolRequest,
  getSchoolRequest,
  updateSchoolRequest
} from "../requests";
import SchoolViewSkeleton from "./skeleton";

interface SchoolViewProps {
  schoolId: string;
}

function formatDate(value: string | null | undefined): string {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-KE", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(date);
}

export default function SchoolView({ schoolId }: SchoolViewProps) {
  const user = useAuthUser();
  const canWrite = user?.role === "administrator";

  const id = Number(schoolId);
  const isValidId = Number.isInteger(id) && id > 0;

  const queryKey = ["admin", "schools"] as const;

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

  const {
    data: school,
    isPending,
    isError,
    refetch
  } = useQuery({
    queryKey: ["admin", "schools", "detail", id],
    queryFn: () => getSchoolRequest(id),
    enabled: isValidId
  });

  const getFormValues = () => {
    if (!school) return null;

    return {
      id: school.id,
      name: school.name,
      email: school.email ?? "",
      phone: school.phone ?? ""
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
    return <ResourceViewStatus status="invalid" resource="school" />;
  }

  if (isPending) {
    return <SchoolViewSkeleton />;
  }

  if (isError || !school) {
    return (
      <ResourceViewStatus
        status="error"
        resource="school"
        onRetry={() => refetch()}
      />
    );
  }

  const schoolDetails = [
    {
      label: "Email",
      value: school.email || "—",
      icon: <Mail className="size-4" />
    },
    {
      label: "Phone number",
      value: school.phone || "—",
      icon: <Phone className="size-4" />
    },
    {
      label: "Date created",
      value: formatDate(school.date_created),
      icon: <CalendarDays className="size-4" />
    }
  ];

  return (
    <>
      <ResourceViewLayout
        title={school.name}
        backHref="/schools"
        onEdit={canWrite ? handleEdit : undefined}
        onDelete={canWrite ? handleDelete : undefined}
      >
        {/* Overview */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <ResourceViewSummaryCard
            label="Groups"
            value={school.groups_count}
            icon={<Users className="size-5" />}
          />

          <ResourceViewSummaryCard
            label="Students"
            value={school.students_count}
            icon={<GraduationCap className="size-5" />}
          />

          <ResourceViewSummaryCard
            label="Coaches"
            value={school.coaches_count}
            icon={<UserRound className="size-5" />}
          />
        </div>

        {/* School information */}
        <ResourceViewSection title="School Information">
          <ResourceViewPanel>
            <ResourceViewDetailGrid
              items={schoolDetails}
              columns="grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            />
          </ResourceViewPanel>
        </ResourceViewSection>

        {/* Groups */}
        <ResourceViewSection title="Groups">
          <ResourceViewLinkList
            items={school.groups}
            getKey={(group) => group.id}
            getHref={(group) => `/admin/groups/${group.id}`}
            getTitle={(group) => group.name}
            getSubtitle={(group) =>
              `${group.students_count} ${
                group.students_count === 1 ? "student" : "students"
              }`
            }
            emptyMessage="No groups assigned."
          />
        </ResourceViewSection>

        {/* Coaches */}
        <ResourceViewSection title="Coaches">
          <ResourceViewLinkList
            items={school.coaches}
            getKey={(coach) => coach.id}
            getHref={(coach) => `/admin/coaches/${coach.id}`}
            getTitle={(coach) => `${coach.firstname} ${coach.lastname}`}
            getSubtitle={(coach) => coach.phone_number || "No phone number"}
            emptyMessage="No coaches assigned."
          />
        </ResourceViewSection>
      </ResourceViewLayout>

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
