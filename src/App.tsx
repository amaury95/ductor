import { Content, Data } from "@amauryuh/data";
import { Layout } from "@amauryuh/ui";
import { useMemo } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import AppPassword from "@/components/AppPassword";
import AppSidebar from "@/components/AppSidebar";
import { contentBackend } from "@/content/storage";
import { dataBackend } from "@/data/storage";
import HomePage from "@/pages/home";
import { PrivacyPage, TermsPage } from "@/pages/legal";
import TaskPage from "@/pages/task";

function Courses({ contentKey }: { contentKey: CryptoKey }) {
  // Stable: a new object would make Content start over
  const encryption = useMemo(() => ({ key: contentKey }), [contentKey]);

  return (
    <Content persist backend={contentBackend} encryption={encryption}>
      <Data backend={dataBackend}>
        <Layout className="bg-background text-foreground">
          <AppSidebar />
          <Layout.Container>
            <Routes>
              <Route element={<HomePage />} path="/" />
              <Route element={<TaskPage />} path="/task/*" />
              <Route element={<PrivacyPage />} path="/privacy" />
              <Route element={<TermsPage />} path="/terms" />
              <Route element={<Navigate replace to="/" />} path="*" />
            </Routes>
            <Layout.ScrollToTop className="bg-surface text-foreground" />
          </Layout.Container>
        </Layout>
      </Data>
    </Content>
  );
}

function App() {
  return (
    <AppPassword>
      {(contentKey) => <Courses contentKey={contentKey} />}
    </AppPassword>
  );
}

export default App;
