import { MatchView } from "./view";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <MatchView id={(await params).id} />;
}
