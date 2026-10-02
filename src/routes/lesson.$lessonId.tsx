import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { LessonPlayer } from "#/components/learn/LessonPlayer";
import { COURSE } from "#/data/course";

export const Route = createFileRoute("/lesson/$lessonId")({ component: LessonPage });

function LessonPage() {
	const { lessonId } = Route.useParams();
	const navigate = useNavigate();
	const lesson = COURSE.find((l) => l.id === lessonId);
	if (!lesson) {
		void navigate({ to: "/" });
		return null;
	}
	return <LessonPlayer key={lesson.id} lesson={lesson} onExit={() => void navigate({ to: "/learn/$module", params: { module: lesson.module } })} />;
}
