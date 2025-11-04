"use client";

import { useFirestoreSubscription } from '@/hooks/use-firestore-subscription';
import { ProtocolSwitchLog as ProtocolSwitchLogType } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from 'date-fns';
import { ArrowRight, Zap, ShieldAlert } from 'lucide-react';
import { Badge } from '../ui/badge';

export function ProtocolSwitchLog() {
  const { data: logs, loading } = useFirestoreSubscription<ProtocolSwitchLogType>('protocol_switch_log', { orderByField: 'time', limit: 20 });

  const getProtocolColorClass = (protocol: string) => {
    switch (protocol) {
      case 'OpenVPN':
        return 'bg-red-500/20 text-red-300';
      case 'IKEv2':
        return 'bg-yellow-500/20 text-yellow-300';
      case 'WireGuard':
      default:
        return 'bg-green-500/20 text-green-300';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Protocol Switch Tracker</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-72 space-y-4 overflow-auto">
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-center gap-4">
                <Skeleton className="h-8 w-8 rounded-full" />
                <div className="flex-1 space-y-2">
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-4 w-1/2" />
                </div>
              </div>
            ))
          ) : logs.length > 0 ? (
            logs.map((log) => (
              <div key={log.id} className="flex items-center space-x-4 text-sm">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="font-mono text-xs">{log.sessionId.substring(0, 6)}</Badge>
                  <span className="text-muted-foreground">switched to</span>
                  <Badge className={getProtocolColorClass(log.selectedProtocol)}>
                    {log.selectedProtocol}
                  </Badge>
                </div>
                <div className="flex-1 text-muted-foreground">
                  Reason:
                  <Badge variant="outline" className="ml-2">
                    <ShieldAlert className="mr-1 h-3 w-3" /> Threat: {log.reason.threat_score}
                  </Badge>
                  <Badge variant="outline" className="ml-2">
                    <Zap className="mr-1 h-3 w-3" /> Latency: {log.reason.latency}ms
                  </Badge>
                </div>
                <div className="text-xs text-muted-foreground">
                  {formatDistanceToNow(log.time.toDate(), { addSuffix: true })}
                </div>
              </div>
            ))
          ) : (
            <div className="flex h-full items-center justify-center text-muted-foreground">
              No protocol switches logged yet.
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
