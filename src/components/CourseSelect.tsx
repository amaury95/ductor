import { Books, CircleCheckFill } from "@gravity-ui/icons";
import { Button, Modal } from "@heroui/react";
import clsx from "clsx";

import { courses, languages } from "@/data/course";

function exerciseCount(course: string) {
  const count = (courses[course] ?? [])
    .flatMap((level) => level.topics)
    .reduce((sum, topic) => sum + topic.exercises.length, 0);

  return `${count} ${count === 1 ? "exercise" : "exercises"}`;
}

/** An icon button that opens the courses as cards. Choosing one closes them. */
export default function CourseSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (course: string) => void;
}) {
  const name = languages.find(({ id }) => id === value)?.name;

  return (
    <Modal>
      <Button
        isIconOnly
        aria-label={`Course: ${name}`}
        className="-me-2.5 max-md:-me-3 max-md:size-12"
        variant="ghost"
      >
        <Books className="size-5 max-md:size-6" />
      </Button>
      <Modal.Backdrop>
        <Modal.Container size="lg">
          <Modal.Dialog className="sm:max-w-2xl">
            <Modal.CloseTrigger />
            <Modal.Header>
              <Modal.Heading className="text-lg font-semibold">
                Choose a course
              </Modal.Heading>
            </Modal.Header>
            <Modal.Body className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {languages.map((course) => {
                const current = course.id === value;

                return (
                  <Button
                    key={course.id}
                    fullWidth
                    aria-current={current || undefined}
                    className={clsx(
                      "h-auto min-h-28 flex-col items-start justify-between gap-3 rounded-2xl border p-4 text-left whitespace-normal",
                      current
                        ? "border-accent bg-accent-soft"
                        : "border-separator bg-surface hover:bg-surface-secondary",
                    )}
                    slot="close"
                    variant="ghost"
                    onPress={() => {
                      // Choosing the current course again keeps its open topic
                      if (!current) onChange(course.id);
                    }}
                  >
                    <span className="flex w-full items-start justify-between gap-2">
                      <span className="font-word text-lg leading-snug font-semibold text-foreground">
                        {course.name}
                      </span>
                      {current && (
                        <CircleCheckFill
                          aria-hidden
                          className="mt-1 size-4 shrink-0 text-accent"
                        />
                      )}
                    </span>
                    <span className="text-sm font-normal text-muted">
                      {exerciseCount(course.id)}
                    </span>
                  </Button>
                );
              })}
            </Modal.Body>
          </Modal.Dialog>
        </Modal.Container>
      </Modal.Backdrop>
    </Modal>
  );
}
