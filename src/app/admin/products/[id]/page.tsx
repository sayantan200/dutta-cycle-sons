import { redirect } from "next/navigation";

export default function OldEditProductPage({ params }: { params: { id: string } }) {
  redirect(`/admin/cycles/${params.id}`);
}
