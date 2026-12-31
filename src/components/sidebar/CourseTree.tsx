import type { Level, Topic } from "@/data/course";

import clsx from "clsx";
import { Circle } from "@gravity-ui/icons";
import { Accordion, Disclosure } from "@heroui/react";
import { Layout } from "@amauryuh/ui";
import { NavLink } from "react-router-dom";

import DownloadButton from "@/components/sidebar/DownloadButton";
import { setOpen, useNavPath } from "@/hooks/useNavPath";
import { navKey, openKeys, type NavPath } from "@/utils/navPath";

/** Inside the level's Accordion it is part of its disclosure group, which decides when it's open. */
function TopicItem({ topic, path }: { topic: Topic; path: NavPath }) {
  return (
    <Disclosure
      id={navKey(path)}
      onExpandedChange={(open) => setOpen(path, open)}
    >
      <Disclosure.Heading>
        <Disclosure.Trigger className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm hover:bg-default max-md:py-3 max-md:text-base">
          <Disclosure.Indicator className="text-muted max-md:size-5" />
          <span className="min-w-0 flex-1 truncate font-medium">
            {topic.title}
          </span>
        </Disclosure.Trigger>
      </Disclosure.Heading>
      <Disclosure.Content>
        <ul className="ml-4 flex flex-col border-l border-separator py-1 pl-2">
          {topic.exercises.map((exercise) => (
            <li key={exercise.route} className="flex items-center gap-1">
              {/* A link's click reaches SidebarAction, which closes the sidebar on mobile */}
              <Layout.SidebarAction className="min-w-0 flex-1">
                <NavLink
                  className={({ isActive }) =>
                    clsx(
                      "flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm outline-none focus-visible:ring-2 focus-visible:ring-focus max-md:gap-3 max-md:py-3 max-md:text-base",
                      isActive
                        ? "bg-accent-soft font-medium text-accent-soft-foreground"
                        : "text-muted hover:bg-default hover:text-foreground",
                    )
                  }
                  to={`/task/${exercise.route}`}
                >
                  <Circle
                    aria-label="To do"
                    className="size-4 shrink-0 max-md:size-5"
                  />
                  <span className="truncate">{exercise.title}</span>
                </NavLink>
              </Layout.SidebarAction>
              <DownloadButton exercise={exercise} />
            </li>
          ))}
        </ul>
      </Disclosure.Content>
    </Disclosure>
  );
}

/**
 * Levels > topics > exercises. The Accordion's group also holds the topics nested in it,
 * so it expands every item on the nav path, and each item updates the path on click.
 */
export default function CourseTree({
  levels,
  path,
}: {
  levels: Level[];
  path: NavPath;
}) {
  return (
    <Accordion
      allowsMultipleExpanded
      hideSeparator
      expandedKeys={openKeys(useNavPath())}
    >
      {levels.map((l) => (
        <Accordion.Item
          key={l.id}
          id={navKey([...path, l.id])}
          onExpandedChange={(open) => setOpen([...path, l.id], open)}
        >
          <Accordion.Heading>
            <Accordion.Trigger className="gap-3 px-2 max-md:py-5">
              <span className="w-7 text-left font-semibold max-md:w-9 max-md:text-lg">
                {l.code ?? l.id.toUpperCase()}
              </span>
              <span className="flex-1 text-left text-sm text-muted max-md:text-base">
                {l.title}
              </span>
              <Accordion.Indicator className="max-md:size-5" />
            </Accordion.Trigger>
          </Accordion.Heading>
          <Accordion.Panel>
            <Accordion.Body className="flex flex-col gap-0.5 px-0 pt-0 pb-2">
              {l.topics.map((t) => (
                <TopicItem key={t.id} path={[...path, l.id, t.id]} topic={t} />
              ))}
            </Accordion.Body>
          </Accordion.Panel>
        </Accordion.Item>
      ))}
    </Accordion>
  );
}
