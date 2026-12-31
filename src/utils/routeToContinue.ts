import type { JsonValue } from "@bufbuild/protobuf";
import type { ExerciseFile } from "@/content/types";

import { latestCourse } from "@/utils/course";
import { isFinished, readProgress } from "@/utils/progress";
import { contentUrl } from "@/utils/urls";
import { contentBackend } from "@/content/storage";
import { dataBackend } from "@/data/storage";

/** Whether the learner's last attempt at an exercise on this device is finished. */
async function finished(route: string) {
  // An exercise that was opened here is stored here. If its download was removed, its key is most
  // likely the route with dots.
  const file = (await contentBackend.get(contentUrl(route))) as
    ExerciseFile | undefined;
  const key = file?.key ?? route.replace(/\//g, ".");
  const saved = (await dataBackend.get(`${key}.v1`)) as JsonValue | undefined;
  const attempt = saved && readProgress(saved).attempts.at(-1);

  return Boolean(attempt && isFinished(attempt));
}

/**
 * The route to go on with in the latest course: the first exercise that isn't finished, after the
 * last one that is. What comes before it can look unfinished too, as it may have been done on
 * another device. Once everything is finished, it's the last exercise.
 */
export async function routeToContinue() {
  const routes = latestCourse().map(({ route }) => route);

  try {
    const done = await Promise.all(routes.map(finished));

    return routes[done.lastIndexOf(true) + 1] ?? routes.at(-1);
  } catch {
    // Storage blocked: nothing is known about the learner's work
    return routes[0];
  }
}
