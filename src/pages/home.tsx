import { Button } from "@heroui/react";
import { Layout, useLayout } from "@amauryuh/ui";
import { Link } from "react-router-dom";

import PageNavigation from "@/components/PageNavigation";
import Task from "@/components/Task";
import { latestExercises } from "@/data/course";

// The course data is static, so the latest exercise is found once. If several share the
// latest date, the first in course order is shown.
const [latest] = latestExercises();

/** The task with the latest date, or a welcome while there are no tasks. */
export default function HomePage() {
  return latest ? <Task route={latest.exercise.route} /> : <Welcome />;
}

function Welcome() {
  const { setSidebarOpen } = useLayout();

  return (
    <>
      <PageNavigation />
      <Layout.Body className="flex-col">
        <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center gap-4 px-4 pb-16 sm:px-8">
          <h1 className="font-word text-4xl font-semibold tracking-tight sm:text-5xl">
            Willkommen
          </h1>
          <p className="max-w-md text-lg text-muted">
            Pick a level and a topic to start an exercise.
          </p>
          <Button
            className="mt-2 self-start md:hidden"
            size="lg"
            onPress={() => setSidebarOpen(true)}
          >
            Browse the course
          </Button>
          <div className="mt-6 max-w-md text-sm text-muted">
            <p>
              Ductor is an agentic learning platform. It’s free, and works
              online or offline. Your progress stays on this device.
            </p>
            <p className="mt-2 flex gap-4">
              <Link className="underline underline-offset-2" to="/privacy">
                Privacy Policy
              </Link>
              <Link className="underline underline-offset-2" to="/terms">
                Terms of Service
              </Link>
            </p>
          </div>
        </div>
      </Layout.Body>
    </>
  );
}
