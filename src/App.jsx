import React from 'react';
import { LoyaltyProvider, useLoyalty } from './context/LoyaltyContext';
import { ClientView } from './components/client/ClientView';
import { StaffView } from './components/staff/StaffView';
import { AdminView } from './components/admin/AdminView';
import { DemoRoleSwitcher } from './components/common/DemoRoleSwitcher';
import { Toast } from './components/common/Toast';

function RoleViewport() {
  const { activeRole } = useLoyalty();

  return (
    <div className="min-h-screen bg-brand-canvas text-brand-text">
      <Toast />

      {activeRole === 'client' && <ClientView />}
      {activeRole === 'staff' && <StaffView />}
      {activeRole === 'admin' && <AdminView />}

      <DemoRoleSwitcher />
    </div>
  );
}

export default function App() {
  return (
    <LoyaltyProvider>
      <RoleViewport />
    </LoyaltyProvider>
  );
}
