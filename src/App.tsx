import { lazy } from "react";
import { AccountsProvider } from "applesauce-react/providers";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";

import { ContestRoute } from "./app/ContestRoute";
import { currentContest, LEGACY_CONTEST_ID } from "./contests";
import { accounts } from "./nostr/client";
import { GalleryPage } from "./pages/GalleryPage";

const JudgesPage = lazy(() => import("./pages/JudgesPage").then((m) => ({ default: m.JudgesPage })));
const ResultsPage = lazy(() => import("./pages/ResultsPage").then((m) => ({ default: m.ResultsPage })));

export default function App() {
  return (
    <AccountsProvider manager={accounts}>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to={`/${currentContest().id}`} replace />} />
          <Route path="/judges" element={<Navigate to={`/${LEGACY_CONTEST_ID}/judges`} replace />} />
          <Route path="/results" element={<Navigate to={`/${LEGACY_CONTEST_ID}/results`} replace />} />
          <Route path="/:contestId" element={<ContestRoute />}>
            <Route index element={<GalleryPage />} />
            <Route path="judges" element={<JudgesPage />} />
            <Route path="results" element={<ResultsPage />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AccountsProvider>
  );
}
