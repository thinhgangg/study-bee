import { ReadingTestPracticePage } from "@/components/reading/ReadingTestPracticePage";

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  return <ReadingTestPracticePage slug={slug} />;
}
