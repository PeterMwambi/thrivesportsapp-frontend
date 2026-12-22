import SessionPlanView from ".";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export const instant = false;

export default async function SessionPlanPage({ params }: PageProps) {
  const { id } = await params;

  return <SessionPlanView sessionPlanId={id} />;
}
