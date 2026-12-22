import GroupView from "./index";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export const instant = false;

export default async function GroupPage({ params }: PageProps) {
  const { id } = await params;

  return <GroupView groupId={id} />;
}
