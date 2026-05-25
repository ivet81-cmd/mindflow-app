import { BrowserRouter, Routes, Route } from "react-router-dom";

import Layout from "./Layout";
import "./App.css";
import OverviewPage from "./pages/OverviewPage";
import HabitsPage from "./pages/HabitsPage";
import MoodEntriesPage from "./pages/MoodEntriesPage";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<OverviewPage />} />
          <Route path="/habits" element={<HabitsPage />} />
          <Route path="/moodEntries" element={<MoodEntriesPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;