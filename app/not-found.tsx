import Link from "next/link";
import { FileQuestion } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Logo } from "@/components/common/Logo";

// 404 ERROR PAGE (shared system screen)
export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background px-margin-mobile text-center">
      <Logo className="mb-10" />
      <div className="h-16 w-16 rounded-full bg-primary-light flex items-center justify-center mb-5">
        <FileQuestion className="h-7 w-7 text-primary" />
      </div>
      <h1 className="text-headline-lg-mobile md:text-headline-lg text-heading-text mb-2">Page not found</h1>
      <p className="text-body-md text-muted-text max-w-sm mb-8">
        The page you&rsquo;re looking for doesn&rsquo;t exist or may have been moved.
      </p>
      <Link href="/dashboard">
        <Button size="lg">Back to dashboard</Button>
      </Link>
    </div>
  );
}
