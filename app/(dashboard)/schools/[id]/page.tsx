import SchoolView from ".";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export const instant = false;

export default async function SchoolPage({ params }: PageProps) {
  const { id } = await params;

  return <SchoolView schoolId={id} />;
}
