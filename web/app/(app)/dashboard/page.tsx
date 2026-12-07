import Link from "next/link";

import { SurfaceFrame } from "@/components/ui/surface";
import { EmptyState, PageHeader, SectionHeader } from "@/components/page-header";
import { SessionTable } from "@/components/session-table";
import { Button } from "@/components/ui/button";
import { get } from "@/lib/api";
import type { ContextEntry, Feature, Me, Session } from "@/lib/types";

export default async function DashboardPage() {
  const [me, features, sessions, pending] = await Promise.all([
    get<Me>("/me"),
    get<Feature[]>("/features"),
    get<Session[]>("/sessions/mine"),
    get<ContextEntry[]>("/context/pending"),
  ]);

  const isAdmin = me.principal.role === "admin";
  const activeCount = sessions.filter((s) => s.status === "active").length;
  const subtitle = [me.organization.name, isAdmin ? "Admin" : "Developer", ...me.teams.map((t) => t.name)];
  const count = (n: number, noun: string) => `${n} ${noun}${n === 1 ? "" : "s"}`;

  return (
    <>
      <PageHeader title={`Hello, ${me.user.display_name.split(" ")[0]}`} description={subtitle.join(" · ")} />

      <p className="text-muted-foreground -mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm">
        <Link href="/features" className="hover:text-foreground hover:underline">
          {count(features.length, "feature")}
        </Link>
        <Link href="/sessions" className="hover:text-foreground hover:underline">
          {count(sessions.length, "session")}
          {activeCount > 0 && `, ${activeCount} active`}
        </Link>
        {pending.length > 0 && (
          <Link href="/review" className="text-foreground font-medium underline">
            {count(pending.length, "statement")} waiting for review
          </Link>
        )}
      </p>

      <section className="mt-8">
        <SectionHeader
          title="Recent sessions"
          actions={
            <Button variant="ghost" size="sm" nativeButton={false} render={<Link href="/sessions" />}>
              View all
            </Button>
          }
        />
        {sessions.length === 0 ? (
          <EmptyState
            title={features.length === 0 ? "Nothing here yet" : "No sessions yet"}
            body={
              features.length === 0
                ? isAdmin
                  ? "Load the demo data from the Admin page to see the access model in action."
                  : "You have no feature access yet. Ask an admin to assign you or add you to a team."
                : "Open a feature and start a session."
            }
            action={
              features.length === 0 && isAdmin ? (
                <Button nativeButton={false} render={<Link href="/admin" />}>Go to Admin</Button>
              ) : features.length > 0 ? (
                <Button variant="outline" nativeButton={false} render={<Link href="/features" />}>
                  Browse features
                </Button>
              ) : undefined
            }
          />
        ) : (
          <SurfaceFrame>
            <SessionTable sessions={sessions.slice(0, 8)} showFeature showVisibility={false} />
          </SurfaceFrame>
        )}
      </section>
    </>
  );
}
