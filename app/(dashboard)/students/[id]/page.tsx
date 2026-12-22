import StudentView from "./index";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export const instant = false;

export default async function StudentPage({ params }: PageProps) {
  const { id } = await params;

  return <StudentView studentId={id} />;
}
