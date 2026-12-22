import TermView from "./index";

interface PageProps {
  params: Promise<{
    id: string;
  }>;
}

export const instant = false;

export default async function TermPage({ params }: PageProps) {
  const { id } = await params;

  return <TermView termId={id} />;
}
