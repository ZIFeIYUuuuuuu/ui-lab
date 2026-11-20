import { PageHeading } from "@/components/workspace/page-content";
import { Connection } from "./connection";

export const metadata = { title: "Local Agent" };

export default function ConnectionPage() {
  return (
    <>
      <PageHeading title="Local Agent" description="Pair this browser with the Agent running on this computer." />
      <Connection />
    </>
  );
}
