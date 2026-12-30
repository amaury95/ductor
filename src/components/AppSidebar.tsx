import { useLayoutEffect } from "react";
import clsx from "clsx";
import { ArrowDownToLine, Circle, Globe, TrashBin } from "@gravity-ui/icons";
import {
  Accordion,
  Button,
  Disclosure,
  Label,
  ListBox,
  Select,
  Spinner,
} from "@heroui/react";
import { useDownload } from "@amauryuh/data";
import { Layout, useScroller } from "@amauryuh/ui";
import { Link, NavLink, useLocation } from "react-router-dom";

import {
  navKey,
  openKeys,
  pagePath,
  setNavPath,
  setOpen,
  useNavPath,
  type NavPath,
} from "@/components/navPath";
import Logo from "@/components/Logo";
import StorageCard from "@/components/StorageCard";
import { contentUrl } from "@/content/storage";
import {
  courses,
  languages,
  type Exercise,
  type Level,
  type Topic,
} from "@/data/course";

function LanguageSelect({
  value,
  onChange,
}: {
  value: string;
  onChange: (language: string) => void;
}) {
  return (
    <Select
      fullWidth
      value={value}
      onChange={(key) => typeof key === "string" && onChange(key)}
    >
      <Label className="sr-only">Language</Label>
      {/* Card surface + border so it stands out from the tinted sidebar */}
      <Select.Trigger className="min-h-11 items-center max-md:min-h-12 gap-2.5 border-separator bg-surface shadow-[0_1px_2px_oklch(0.27_0.05_268/0.08)]">
        {/* The trigger doesn't center its row; items-center keeps the icon on the text line */}
        <Globe
          aria-hidden
          className="size-4.5 shrink-0 text-muted max-md:size-5"
        />
        <Select.Value className="font-word text-base" />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {languages.map((language) => (
            <ListBox.Item
              key={language.id}
              id={language.id}
              textValue={language.name}
            >
              <span className="font-word">{language.name}</span>
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}

/** Downloads the exercise's content for offline use, or removes it from the device. */
function DownloadButton({ exercise }: { exercise: Exercise }) {
  const { checked, downloaded, downloading, error, download, remove } =
    useDownload(contentUrl(exercise.route));
  // Phones get a full-size tap target
  const className =
    "size-7 min-w-7 shrink-0 text-muted max-md:size-11 max-md:min-w-11";

  // Same size while checking the cache, so the row doesn't shift
  if (!checked)
    return <span aria-hidden className="size-7 shrink-0 max-md:size-11" />;

  if (downloading)
    return (
      <span
        aria-label={`Downloading ${exercise.title}`}
        className="flex size-7 shrink-0 items-center justify-center max-md:size-11"
        role="status"
      >
        <Spinner color="current" size="sm" />
      </span>
    );

  // Outside SidebarAction: managing downloads keeps the sidebar open
  return downloaded ? (
    <Button
      isIconOnly
      aria-label={`Remove ${exercise.title} from this device`}
      className={className}
      size="sm"
      variant="ghost"
      onPress={remove}
    >
      <TrashBin className="size-3.5 max-md:size-4.5" />
    </Button>
  ) : (
    <Button
      isIconOnly
      aria-label={
        error
          ? `Download of ${exercise.title} failed. Try again`
          : `Download ${exercise.title}`
      }
      className={clsx(className, Boolean(error) && "text-danger")}
      size="sm"
      variant="ghost"
      onPress={download}
    >
      <ArrowDownToLine className="size-3.5 max-md:size-4.5" />
    </Button>
  );
}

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
function CourseTree({ levels, path }: { levels: Level[]; path: NavPath }) {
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

export default function AppSidebar() {
  const { wrapper, content } = useScroller<HTMLElement>();
  const { pathname } = useLocation();

  // Once, before the first paint: unfold the branch of the page that opened
  useLayoutEffect(() => setNavPath(pagePath(pathname)), []);

  // The language is the root of the nav path: an empty path shows the first one
  const language = useNavPath()[0] ?? languages[0].id;

  return (
    <Layout.Sidebar className="border-separator bg-sidebar md:w-80 md:border-r">
      <div className="flex h-full flex-col">
        <div className="shrink-0 px-4 pt-[max(1rem,env(safe-area-inset-top))] pb-3">
          <Layout.SidebarAction className="mb-3">
            <Link
              className="inline-flex rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-focus"
              to="/"
            >
              <Logo className="text-xl" />
            </Link>
          </Layout.SidebarAction>
          <LanguageSelect
            value={language}
            onChange={(id) => setOpen([id], true)}
          />
        </div>

        <nav
          ref={wrapper}
          aria-label="Course"
          className="min-h-0 flex-1 overflow-y-auto overscroll-none px-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        >
          <div ref={content} className="pb-4">
            <CourseTree levels={courses[language] ?? []} path={[language]} />
          </div>
        </nav>

        <div className="shrink-0 border-t border-separator px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <StorageCard />
        </div>
      </div>
    </Layout.Sidebar>
  );
}
