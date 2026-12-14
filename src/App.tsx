import React from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import { HrmsProvider } from './store/HrmsStore';
import { AppShell } from './components/layout/AppShell';
import { OverviewScreen } from './screens/OverviewScreen';
import { PrototypeCloneScreen } from './screens/PrototypeCloneScreen';
import { LoginScreen } from './screens/LoginScreen';
import { AuditScreen } from './screens/AuditScreen';
import { ChecklistScreen } from './screens/ChecklistScreen';
import { PlatformSecurityScreen } from './screens/platform/PlatformSecurityScreen';
import { WorkflowAnalyticsScreen } from './screens/platform/WorkflowAnalyticsScreen';
import { HiringScreen } from './screens/hiring/HiringScreen';
import { OnboardingScreen } from './screens/phase6/OnboardingScreen';
import { LifecycleScreen } from './screens/phase6/LifecycleScreen';
import { AssetsScreen } from './screens/phase6/AssetsScreen';
import { OffboardingScreen } from './screens/phase6/OffboardingScreen';
import { PerformanceScreen } from './screens/phase7/PerformanceScreen';
import { EngagementScreen } from './screens/phase7/EngagementScreen';
import { SkillsScreen } from './screens/phase7/SkillsScreen';
import { AttendanceScreen } from './screens/phase7/AttendanceScreen';
import { ProjectsScreen } from './screens/phase7/ProjectsScreen';
import { HelpdeskScreen } from './screens/phase7/HelpdeskScreen';
import { CompPayrollExpensesScreen } from './screens/finance/CompPayrollExpensesScreen';
import { AiIntelligenceScreen } from './screens/ai/AiIntelligenceScreen';
import { MobilePartnerScreen } from './screens/ecosystem/MobilePartnerScreen';

export const App: React.FC = () => {
  return (
    <HrmsProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<PrototypeCloneScreen />} />
          <Route path="/login" element={<LoginScreen />} />
          <Route
            path="*"
            element={
              <AppShell>
                <Routes>
                  <Route path="/overview" element={<OverviewScreen />} />
            <Route path="/checklist" element={<ChecklistScreen />} />
            <Route path="/audit" element={<AuditScreen />} />
            <Route path="/platform/security" element={<PlatformSecurityScreen />} />
            <Route path="/platform/workflows" element={<WorkflowAnalyticsScreen />} />
            <Route path="/hiring" element={<HiringScreen />} />
            <Route path="/phase6/onboarding" element={<OnboardingScreen />} />
            <Route path="/phase6/lifecycle" element={<LifecycleScreen />} />
            <Route path="/phase6/assets" element={<AssetsScreen />} />
            <Route path="/phase6/offboarding" element={<OffboardingScreen />} />
            <Route path="/phase7/performance" element={<PerformanceScreen />} />
            <Route path="/phase7/engagement" element={<EngagementScreen />} />
            <Route path="/phase7/skills" element={<SkillsScreen />} />
            <Route path="/phase7/attendance" element={<AttendanceScreen />} />
            <Route path="/phase7/projects" element={<ProjectsScreen />} />
            <Route path="/phase7/helpdesk" element={<HelpdeskScreen />} />
            <Route path="/finance" element={<CompPayrollExpensesScreen />} />
            <Route path="/ai" element={<AiIntelligenceScreen />} />
                  <Route path="/ecosystem" element={<MobilePartnerScreen />} />
                </Routes>
              </AppShell>
            }
          />
        </Routes>
      </HashRouter>
    </HrmsProvider>
  );
};

export default App;
