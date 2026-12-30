import type { ExerciseFile } from "@/content/types";

import { useMemo } from "react";
import { Content } from "@amauryuh/data";
import { Button, Spinner } from "@heroui/react";
import { Layout } from "@amauryuh/ui";

import PageNavigation from "@/components/PageNavigation";
import { readAssignment } from "@/content/assignment";
import { contentUrl } from "@/content/storage";
import { findExercise, nextLink } from "@/data/course";
import Assignment from "@/exercises/Assignment";
import { TaskRouteProvider } from "@/providers/TaskRouteProvider";

/** The exercise whose content lives at `route` (downloaded if it isn't yet), with its top bar. */
export default function Task({ route }: { route: string }) {
  const found = findExercise(route);

  return (
    <TaskRouteProvider route={route}>
      <PageNavigation
        title={
          found && (
            <>
              {found.exercise.title}
              <span className="ml-2 font-normal text-muted">
                {found.topic.title}
              </span>
            </>
          )
        }
      />
      <Content.Data<ExerciseFile>
        fallback={
          <Layout.Body className="flex-col">
            <Spinner className="m-auto" />
          </Layout.Body>
        }
        from={contentUrl(route)}
        onError={(_, retry) => (
          <Layout.Body className="flex-col">
            <div className="m-auto flex max-w-sm flex-col items-center gap-4 px-4 text-center">
              <p className="text-muted">
                This exercise couldn’t be loaded. Check your connection, or
                download it while online to use it offline.
              </p>
              <Button variant="secondary" onPress={retry}>
                Try again
              </Button>
            </div>
          </Layout.Body>
        )}
      >
        {/* key: start fresh when moving to another exercise */}
        {(file) => (
          <FileAssignment key={file.key} file={file} next={nextLink(route)} />
        )}
      </Content.Data>
    </TaskRouteProvider>
  );
}

/** An exercise file, shown as the assignment it holds. */
function FileAssignment({
  file,
  next,
}: {
  file: ExerciseFile;
  next: string | null;
}) {
  // Read once per file: views remember work by the identity of their items
  const assignment = useMemo(() => readAssignment(file), [file]);

  return (
    <Assignment assignment={assignment} next={next} uuid={assignment.key} />
  );
}
