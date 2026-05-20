import { useState } from "react";
import { DataProvider } from "./contexts/DataContext";
import { ThemeProvider } from "./contexts/ThemeContext";
import { Dashboard } from "./components/Dashboard/Dashboard";
import { ExpensesManager } from "./components/Expenses/ExpensesManager";
import { Reports } from "./components/Reports/Reports";
import { MembersManager } from "./components/Members/MembersManager";
import { AgentLinksManager } from "./components/Agents/AgentLinksManager";
import { AgentRegistrationPage } from "./components/Agents/AgentRegistrationPage";
import { Sidebar } from "./components/Layout/Sidebar";
import { Topbar } from "./components/Layout/Topbar";
import styles from "./App.module.css";

function App() {
  const [currentView, setCurrentView] = useState("dashboard");
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const agentToken = window.location.pathname.match(/^\/agent\/([^/]+)$/)?.[1];

  if (agentToken) {
    return (
      <ThemeProvider>
        <AgentRegistrationPage token={agentToken} />
      </ThemeProvider>
    );
  }

  const renderContent = () => {
    if (currentView === "dashboard") return <Dashboard />;
    if (currentView === "expenses") return <ExpensesManager />;
    if (currentView === "reports") return <Reports />;
    if (currentView === "members") return <MembersManager />;
    if (currentView === "agents") return <AgentLinksManager />;

    return <Dashboard />;
  };

  return (
    <ThemeProvider>
      <DataProvider>
        <div className={styles.app}>
          <Sidebar
            currentView={currentView}
            onNavigate={setCurrentView}
            isOpen={isSidebarOpen}
            onClose={() => setIsSidebarOpen(false)}
          />
          <div
            className={`${styles.overlay} ${isSidebarOpen ? styles.open : ""}`}
            onClick={() => setIsSidebarOpen(false)}
          />
          <main className={styles.main}>
            <Topbar
              currentView={currentView}
              onMenuClick={() => setIsSidebarOpen(true)}
              onNavigate={setCurrentView}
            />
            <div className={styles.content}>{renderContent()}</div>
          </main>
        </div>
      </DataProvider>
    </ThemeProvider>
  );
}

export default App;
