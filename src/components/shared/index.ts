import api from "@/src/lib/api";
import type { FieldOption } from "@/src/types/form";

/* -------------------------------------------------------------------------- */
/* SCHOOL SELECT OPTIONS                                                      */
/* -------------------------------------------------------------------------- */

export async function loadSchoolOptions(
  search: string
): Promise<FieldOption[]> {
  const response = await api.get("/api/v1/schools/options");

  return (
    response.data as Array<{
      id: number;
      name: string;
    }>
  )
    .filter((school) =>
      school.name.toLowerCase().includes(search.trim().toLowerCase())
    )
    .map((school) => ({
      label: school.name,
      value: Number(school.id)
    }));
}

/* -------------------------------------------------------------------------- */
/* GROUP SELECT OPTIONS                                                       */
/* -------------------------------------------------------------------------- */

export async function loadGroupOptions(
  search: string,
  schoolId: number
): Promise<FieldOption[]> {
  if (!schoolId) return [];

  const response = await api.get("/api/v1/groups", {
    params: {
      "filter[school_id]": schoolId,
      "filter[search]": search.trim() || undefined,
      per_page: 100
    }
  });

  const groups = response.data.data as Array<{
    id: number;
    name: string;
  }>;

  return groups.map((group) => ({
    label: group.name,
    value: Number(group.id)
  }));
}
