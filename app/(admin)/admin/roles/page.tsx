import { ShieldCheck } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { roles } from "@/lib/constants/admin-mock-data";

// A7. ROLES & PERMISSIONS SCREEN
export default function AdminRolesPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text">Roles & permissions</h1>
        <p className="text-body-md text-muted-text mt-1">What each role can do on Enzion.</p>
      </div>

      <div className="flex flex-col gap-4">
        {roles.map((r) => (
          <Card key={r.id}>
            <div className="flex items-start justify-between flex-wrap gap-3 mb-3">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-md bg-primary-light flex items-center justify-center">
                  <ShieldCheck className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <h3 className="text-headline-sm text-heading-text">{r.name}</h3>
                  <p className="text-body-sm text-muted-text">{r.userCount} user{r.userCount !== 1 ? "s" : ""}</p>
                </div>
              </div>
            </div>
            <p className="text-body-md text-body-text mb-4">{r.description}</p>
            <div className="flex flex-wrap gap-2">
              {r.permissions.map((p) => (
                <Badge key={p} tone="neutral">{p}</Badge>
              ))}
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
