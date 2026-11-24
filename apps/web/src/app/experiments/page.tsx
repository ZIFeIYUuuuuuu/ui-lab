import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { PageHeading } from "@/components/workspace/page-content";
import { showcaseCategories } from "../components/curation-types";
import { experiments } from "./catalog";

export const metadata = { title: "设计实验" };

export default function ExperimentsPage() {
  return <>
    <PageHeading title="设计实验" description="在同一任务里操作两种设计方案，观察它们怎样反馈、切换和恢复。" />
    <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
      {Object.entries(experiments).map(([id, item]) => <li key={id} className="min-w-0 rounded-xl border border-border bg-card p-4">
        <p className="mb-2 text-xs text-muted-foreground">{showcaseCategories[item.category]} · UI Lab 原创</p>
        <h2 className="text-lg font-semibold">
          <Link href={`/experiments/${id}`} className="flex items-center justify-between gap-2 underline-offset-4 hover:underline">
            {item.name}<ArrowUpRight size={16} aria-hidden="true" />
          </Link>
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{item.objective}</p>
      </li>)}
    </ul>
  </>;
}
