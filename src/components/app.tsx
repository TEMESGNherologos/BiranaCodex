import { useEffect } from "react";
import { Toaster } from "sonner";
import { Rail, MobileNav } from "@/components/rail";
import { Dashboard } from "@/components/dashboard";
import { LibraryView } from "@/components/library-view";
import { SearchView } from "@/components/search-view";
import { Workspace } from "@/components/workspace";
import { AssistantView } from "@/components/assistant-view";
import { GuidedView } from "@/components/guided-view";
import { NotesView } from "@/components/notes-view";
import { useStudy } from "@/lib/study-store";

export function App() {
  const section = useStudy((s) => s.section);
  const hydrate = useStudy((s) => s.hydrate);
  useEffect(() => {
    hydrate();
  }, [hydrate]);

  return (
    <div className="app-shell">
      <a className="skip" href="#workspace">
        Skip to workspace
      </a>
      <Rail />
      <div className="main-col">
        <main id="workspace" className="flex min-h-0 flex-1 flex-col">
          {section === "dashboard" && <Dashboard />}
          {section === "library" && <LibraryView />}
          {section === "search" && <SearchView />}
          {section === "workspace" && <Workspace />}
          {section === "assistant" && <AssistantView />}
          {section === "guided" && <GuidedView />}
          {section === "notes" && <NotesView />}
        </main>
        <MobileNav />
      </div>
      <Toaster position="bottom-center" />
    </div>
  );
}
