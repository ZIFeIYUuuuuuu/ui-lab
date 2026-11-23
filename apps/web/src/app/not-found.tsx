import Link from "next/link";
import { Button } from "@ui-lab/ui/button";
import { PageHeading } from "@/components/workspace/page-content";

export default function NotFound() {
  return (
    <>
      <PageHeading title="找不到页面" description="此页面可能已移动或删除。" />
      <Button asChild><Link href="/">返回首页</Link></Button>
    </>
  );
}
