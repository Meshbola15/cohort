import { BrowserRouter, Route, Routes } from 'react-router'
import { AppShell } from './app/AppShell'
import { InboxProvider } from './app/InboxContext'
import { ThemeProvider } from './app/ThemeContext'
import { AuthProvider, RequireAuth } from './app/AuthContext'
import { LoginPage } from './pages/LoginPage'
import { DashboardPage } from './pages/DashboardPage'
import { ProjectsPage } from './pages/ProjectsPage'
import { ProjectPage } from './pages/ProjectPage'
import { EmployeesPage } from './pages/EmployeesPage'
import { SchedulePage } from './pages/SchedulePage'
import { ContactsPage } from './pages/ContactsPage'
import { InboxPage } from './pages/InboxPage'
import { HelpPage } from './pages/HelpPage'
import { SettingsPage } from './pages/SettingsPage'
import { NotFoundPage } from './pages/NotFoundPage'

export default function App() {
  return (
    <ThemeProvider>
    <AuthProvider>
    <InboxProvider>
      <BrowserRouter>
        <Routes>
          <Route path="login" element={<LoginPage />} />
          <Route element={<RequireAuth><AppShell /></RequireAuth>}>
            <Route index element={<DashboardPage />} />
            <Route path="projects" element={<ProjectsPage />} />
            <Route path="projects/:projectId" element={<ProjectPage />} />
            <Route path="employees" element={<EmployeesPage />} />
            <Route path="schedule" element={<SchedulePage />} />
            <Route path="contacts" element={<ContactsPage />} />
            <Route path="inbox" element={<InboxPage />} />
            <Route path="help" element={<HelpPage />} />
            <Route path="settings" element={<SettingsPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </InboxProvider>
    </AuthProvider>
    </ThemeProvider>
  )
}
