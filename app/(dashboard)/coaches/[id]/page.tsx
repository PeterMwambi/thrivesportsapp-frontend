import CoachView from "./index";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export const instant = false;

export default async function CoachPage({ params }: PageProps) {
  const { id } = await params;

  return <CoachView coachId={id} />;
}
