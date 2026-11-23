import { PageHeading } from "@/components/workspace/page-content";
import { Connection } from "./connection";

export const metadata = { title: "本地代理" };

export default function ConnectionPage() {
  return (
    <>
      <PageHeading title="本地代理" description="将当前浏览器与这台电脑上的本地代理配对。" />
      <Connection />
    </>
  );
}
