import Link from "next/link";

import { RoleBadge, StatusBadge } from "@/components/badges";
import { Surface, SurfaceFrame } from "@/components/ui/surface";
import { EmptyState, PageHeader, SectionHeader } from "@/components/page-header";
import { SessionTable } from "@/components/session-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { StatRow, StatTile } from "@/components/ui/stat-tile";
import { get } from "@/lib/api";
import type { Feature, Me, Session } from "@/lib/types";

export default async function DashboardPage() {
  const [me, features, sessions] = await Promise.all([
    get<Me>("/me"),
    get<Feature[]>("/features"),
    get<Session[]>("/sessions/mine"),
  ]);

  const isAdmin = me.principal.role === "admin";
  const active = sessions.filter((s) => s.status === "active");
  const withContext = sessions.filter((s) => s.context_version > 0);

  return (
    <>
      <PageHeader
        title={`Hello, ${me.user.display_name.split(" ")[0]}`}
        description={`${me.organization.name} · signed in through Clerk as ${me.principal.clerk_role || me.principal.role}.`}
      />

      <StatRow>
        <StatTile value={features.length} label="Features you can access" href="/features" />
        <StatTile value={sessions.length} label="Your sessions" href="/sessions" />
        <StatTile
          value={active.length}
          label="Active now"
          hint={`${withContext.length} of your sessions wrote context to the bank`}
        />
      </StatRow>

      <div className="mt-3 grid gap-3 lg:grid-cols-3">
        <Surface>
          <h2 className="text-sm font-medium">Your identity</h2>
          <div className="mt-3 flex items-center gap-2">
            <RoleBadge role={me.principal.role} />
            <span className="text-muted-foreground truncate font-mono text-[11px]">{me.principal.user_id}</span>
          </div>
          <div className="mt-3 flex flex-wrap gap-1">
            {me.teams.length === 0 && <span className="text-muted-foreground text-sm">Not on any team yet.</span>}
            {me.teams.map((t) => (
              <Badge key={t.id} variant="secondary">
                {t.name}
              </Badge>
            ))}
          </div>
          {features.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {features.slice(0, 6).map((f) => (
                <Link key={f.id} href={`/features/${f.id}`}>
                  <Badge variant="outline" className="font-mono hover:bg-muted">
                    {f.key}
                  </Badge>
                </Link>
              ))}
              {features.length > 6 && (
                <span className="text-muted-foreground text-xs">+{features.length - 6} more</span>
              )}
            </div>
          )}
        </Surface>

        <Surface className="lg:col-span-2">
          <h2 className="text-sm font-medium">How access works here</h2>
          <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
            <div>
              <dt className="font-medium">Feature access</dt>
              <dd className="text-muted-foreground mt-0.5">
                You are assigned to it, or a team you belong to owns it. Admins see all.
              </dd>
            </div>
            <div>
              <dt className="font-medium">Session visibility</dt>
              <dd className="text-muted-foreground mt-0.5">
                Your own, plus sessions by people on a feature-owning team you share.
              </dd>
            </div>
            <div>
              <dt className="font-medium">Context</dt>
              <dd className="text-muted-foreground mt-0.5">
                Follows feature access. Every entry is versioned with provenance to its session.
              </dd>
            </div>
          </dl>
        </Surface>
      </div>

      <section className="mt-10">
        <SectionHeader
          title="Recent sessions"
          description="What happened. Durable knowledge lives in each feature's Context Bank."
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
            <SessionTable sessions={sessions.slice(0, 8)} showFeature />
          </SurfaceFrame>
        )}
      </section>

      {active.length > 0 && (
        <p className="text-muted-foreground mt-4 text-xs">
          Active now:{" "}
          {active.map((s) => (
            <Link key={s.id} href={`/sessions/${s.id}`} className="mr-2 inline-flex items-center gap-1 hover:underline">
              <StatusBadge status="active" /> {s.goal ?? s.id.slice(0, 8)}
            </Link>
          ))}
        </p>
      )}
    </>
  );
}
