import { OverviewCards } from '@/components/dashboard/overview-cards';
import { ProtocolSwitchLog } from '@/components/dashboard/protocol-switch-log';
import { SessionManager } from '@/components/dashboard/session-manager';
import { SimulationControls } from '@/components/dashboard/simulation-controls';
import { ThreatMonitor } from '@/components/dashboard/threat-monitor';

export default function DashboardPage() {
  return (
    <div className="flex flex-col gap-6">
      <SimulationControls />
      <div className="grid grid-cols-1 gap-6">
        <OverviewCards />
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <SessionManager />
        <ThreatMonitor />
      </div>
      <div className="grid grid-cols-1 gap-6">
        <ProtocolSwitchLog />
      </div>
    </div>
  );
}
