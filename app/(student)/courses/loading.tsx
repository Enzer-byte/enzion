import { SkeletonCard } from "@/components/ui/Skeleton";

export default function CoursesLoading() {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
      <SkeletonCard />
    </div>
  );
}
