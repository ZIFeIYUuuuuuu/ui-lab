"use client";
import dynamic from "next/dynamic";

const AppShell = dynamic(
  () => import("@/components/moyag/app-shell").then((m) => m.AppShell),
  { ssr: false }
);

export default function Page() {
  return <AppShell />;
}
