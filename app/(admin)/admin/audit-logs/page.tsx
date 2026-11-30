"use client";

import { useState } from "react";
import { History, Search } from "lucide-react";
import { EmptyState } from "@/components/ui/EmptyState";
import { Table, THead, TH, TR, TD } from "@/components/tables/Table";
import { auditLogs } from "@/lib/constants/admin-mock-data";

// A8. AUDIT LOGS SCREEN
export default function AdminAuditLogsPage() {
  const [query, setQuery] = useState("");
  const filtered = auditLogs.filter(
    (l) => l.actor.toLowerCase().includes(query.toLowerCase()) || l.action.toLowerCase().includes(query.toLowerCase()) || l.target.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Audit logs</h1>
        <p className="text-body-md text-muted-text mt-1">A record of actions taken across the platform.</p>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-text" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search logs..."
          className="w-full rounded-input border border-border-subtle pl-9 pr-3 py-2.5 text-body-sm focus:outline-none focus:ring-2 focus:ring-primary-container/40 focus:border-primary-container"
        />
      </div>

      {filtered.length > 0 ? (
        <Table>
          <THead>
            <TH>Actor</TH>
            <TH>Action</TH>
            <TH>Target</TH>
            <TH>Time</TH>
          </THead>
          <tbody>
            {filtered.map((l) => (
              <TR key={l.id}>
                <TD className="text-heading-text font-medium">{l.actor}</TD>
                <TD>{l.action}</TD>
                <TD>{l.target}</TD>
                <TD className="text-muted-text">{l.time}</TD>
              </TR>
            ))}
          </tbody>
        </Table>
      ) : (
        <EmptyState icon={History} title="No logs found" description="Try a different search term." />
      )}
    </div>
  );
}
