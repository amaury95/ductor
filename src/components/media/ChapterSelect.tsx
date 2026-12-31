import type { flattenToc } from "@/utils/book";

import { Label, ListBox, Select } from "@heroui/react";

/** The contents as a menu that jumps to a chapter and shows the one being read. */
export default function ChapterSelect({
  chapters,
  current,
  onOpen,
}: {
  chapters: ReturnType<typeof flattenToc>;
  current?: string;
  onOpen: (href: string) => void;
}) {
  const selected = chapters.findIndex((chapter) => chapter.href === current);

  return (
    <Select
      className="min-w-0 flex-1"
      placeholder="Contents"
      value={selected < 0 ? null : String(selected)}
      onChange={(key) => {
        const chapter = chapters[Number(key)];

        if (typeof key === "string" && chapter) onOpen(chapter.href);
      }}
    >
      <Label className="sr-only">Chapter</Label>
      <Select.Trigger>
        <Select.Value />
        <Select.Indicator />
      </Select.Trigger>
      <Select.Popover>
        <ListBox>
          {chapters.map((chapter, i) => (
            <ListBox.Item key={i} id={String(i)} textValue={chapter.label}>
              <span style={{ paddingLeft: `${chapter.depth}rem` }}>
                {chapter.label}
              </span>
              <ListBox.ItemIndicator />
            </ListBox.Item>
          ))}
        </ListBox>
      </Select.Popover>
    </Select>
  );
}
