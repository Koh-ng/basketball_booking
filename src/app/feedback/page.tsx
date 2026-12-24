import { PageHeader } from "@/components/PageHeader";
import { getViewer } from "@/lib/cached";
import { FeedbackForm } from "./FeedbackForm";

export default async function FeedbackPage() {
  const me = await getViewer();

  return (
    <div>
      <PageHeader
        title="Góp ý, báo lỗi"
        text="Gặp lỗi hay muốn thêm tính năng? Để lại ở đây, tụi mình sẽ ghi nhận."
      />
      <FeedbackForm authorName={me?.name ?? null} />
    </div>
  );
}
