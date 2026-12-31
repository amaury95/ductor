import { useLayoutEffect } from "react";
import { Layout, useScroller } from "@amauryuh/ui";
import { Link, useLocation } from "react-router-dom";

import Logo from "@/components/Logo";
import CourseSelect from "@/components/sidebar/CourseSelect";
import CourseTree from "@/components/sidebar/CourseTree";
import StorageCard from "@/components/sidebar/StorageCard";
import { courses, languages } from "@/data/course";
import { setNavPath, setOpen, useNavPath } from "@/hooks/useNavPath";
import { pagePath } from "@/utils/navPath";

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
          <div className="flex items-center justify-between gap-2">
            <Layout.SidebarAction>
              <Link
                className="inline-flex rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-focus"
                to="/"
              >
                <Logo className="text-xl" />
              </Link>
            </Layout.SidebarAction>
            <CourseSelect
              value={language}
              onChange={(id) => setOpen([id], true)}
            />
          </div>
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
