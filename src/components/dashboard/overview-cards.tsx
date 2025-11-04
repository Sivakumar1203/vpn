"use client";

import { useFirestoreSubscription } from '@/hooks/use-firestore-subscription';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Users, AlertTriangle, GitBranch, RefreshCw } from 'lucide-react';
import type { VpnSession, ThreatLog, ProtocolSwitchLog } from '@/types';

export function OverviewCards() {
  const { data: sessions, loading: sessionsLoading } = useFirestoreSubscription<VpnSession>('vpn_sessions');
  const { data: threats, loading: threatsLoading } = useFirestoreSubscription<ThreatLog>('threat_logs');
  const { data: switches, loading: switchesLoading } = useFirestoreSubscription<ProtocolSwitchLog>('protocol_switch_log');

  const loading = sessionsLoading || threatsLoading || switchesLoading;

  const stats = [
    {
      title: 'Active Sessions',
      value: sessions.length,
      icon: Users,
    },
    {
      title: 'Threats Detected',
      value: threats.length,
      icon: AlertTriangle,
    },
    {
      title: 'Protocol Switches',
      value: switches.length,
      icon: RefreshCw,
    },
    {
      title: 'Avg. Threat Score',
      value: sessions.length > 0 ? Math.round(sessions.reduce((acc, s) => acc + s.threat_score, 0) / sessions.length) : 0,
      icon: GitBranch,
    }
  ];

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
      {stats.map((stat, index) => (
        <Card key={index} className="transition-all hover:shadow-lg hover:shadow-accent/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
            <stat.icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {loading ? (
              <Skeleton className="h-8 w-1/2" />
            ) : (
              <div className="text-3xl font-bold text-accent">{stat.value}</div>
            )}
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
