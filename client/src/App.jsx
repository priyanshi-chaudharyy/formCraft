import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import LandingPage from "./pages/LandingPage";
import Dashboard from "./pages/Dashboard";
import MyForms from "./pages/MyForms";
import FormBuilder from "./pages/FormBuilder";
import PublicForm from "./pages/PublicForm";
import Responses from "./pages/Responses";
import Analytics from "./pages/Analytics";
import AnalyticsOverview from "./pages/AnalyticsOverview";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Settings from "./pages/Settings";

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/forms" element={<MyForms />} />
        <Route path="/forms/:formId/edit" element={<FormBuilder />} />
        <Route path="/f/:slug" element={<PublicForm />} />
        <Route path="/forms/:formId/responses" element={<Responses />} />
        <Route path="/forms/:formId/analytics" element={<Analytics />} />
        <Route path="/analytics" element={<AnalyticsOverview />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/settings" element={<Settings />} />
      </Routes>
    </Router>
  );
}

export default App;
