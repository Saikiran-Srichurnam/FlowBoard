
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Layout from "./components/layout/Layout";
import Login from "./pages/authentication/Login";
import Register from "./pages/authentication/Register";
import ForgotPassword from "./pages/authentication/ForgotPassword";
import DashboardLayout from "./components/layout/DashboardLayout";
import {
  DashboardPage,
  ProjectPage,
  TaskPage,
  KanbanBoardPage,
  CalendarPage,
} from "./pages";
import { DashboardDateProvider } from "./context/DashboardDateContext";

export default function App() {
  return (
    <BrowserRouter>
      <DashboardDateProvider>
        <Routes>
          <Route path="/" element={<Layout />} />

          <Route path="/">
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
            <Route path="forgot-password" element={<ForgotPassword />} />
          </Route>

          {/* protected routes */}
          <Route path="/" element={<DashboardLayout />}>
            <Route path="dashboard" element={<DashboardPage />} />
            <Route path="projects" element={<ProjectPage />} />
            <Route path="tasks" element={<TaskPage />} />
            <Route path="kanban-Board" element={<KanbanBoardPage />} />
            <Route path="calendar" element={<CalendarPage />} />
          </Route>
        </Routes>
      </DashboardDateProvider>
    </BrowserRouter>
  );
}
