import { ChatView } from "./view";
export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  return <ChatView id={(await params).id} />;
}
