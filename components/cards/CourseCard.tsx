import Link from "next/link";
import { Clock, FileQuestion, User } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { ProgressBar } from "@/components/ui/ProgressBar";

export type Course = {
  id: string;
  code: string;
  title: string;
  tutor: string;
  questionCount: number;
  duration: number;
  enrolled: boolean;
  progress: number;
};

export function CourseCard({ course }: { course: Course }) {
  return (
    <Link href={`/courses/${course.id}`}>
      <Card hoverable className="h-full flex flex-col">
        <div className="flex items-start justify-between mb-3">
          <Badge tone="primary">{course.code}</Badge>
          {course.enrolled && <Badge tone="success">Enrolled</Badge>}
        </div>
        <h3 className="text-headline-sm text-heading-text mb-1">📚 {course.title}</h3>
        <p className="text-body-sm text-muted-text flex items-center gap-1.5 mb-4">
          <User className="h-3.5 w-3.5" /> {course.tutor}
        </p>
        <div className="flex items-center gap-4 text-body-sm text-muted-text mb-4">
          <span className="flex items-center gap-1.5">
            <FileQuestion className="h-3.5 w-3.5" /> {course.questionCount} questions
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="h-3.5 w-3.5" /> {course.duration} min
          </span>
        </div>
        {course.enrolled ? (
          <ProgressBar value={course.progress ?? 0} label="Progress" className="mt-auto" />
        ) : (
          <span className="text-label-md text-primary mt-auto">View course →</span>
        )}
      </Card>
    </Link>
  );
}
