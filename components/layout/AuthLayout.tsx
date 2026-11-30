import { Logo } from "@/components/common/Logo";

export function AuthLayout({
  children,
  title,
  subtitle,
}: {
  children: React.ReactNode;
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="min-h-screen grid md:grid-cols-2">
      {/* Form column */}
      <div className="flex flex-col justify-center px-margin-mobile md:px-16 py-12">
        <div className="w-full max-w-sm mx-auto">
          <Logo className="mb-10" />
          <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text mb-2">{title}</h1>
          {subtitle && <p className="text-body-md text-muted-text mb-8">{subtitle}</p>}
          {children}
        </div>
      </div>

      {/* Brand panel */}
      <div className="hidden md:flex flex-col justify-between bg-primary p-12 text-white relative overflow-hidden">
        <div className="absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-container/30 blur-3xl" />
        <div className="absolute -left-16 bottom-0 h-72 w-72 rounded-full bg-primary-hover/30 blur-3xl" />
        <div className="relative z-10">
          <p className="text-label-md uppercase tracking-wide text-white/70">Enzion Fellowship CBT</p>
        </div>
        <div className="relative z-10 max-w-md">
          <p className="text-headline-md mb-3">
            &ldquo;Practice with purpose. Walk into every exam prepared, not anxious.&rdquo;
          </p>
          <p className="text-body-sm text-white/70">
            Built for the Enzion Christian Fellowship, for every new and returning student.
          </p>
        </div>
      </div>
    </div>
  );
}
