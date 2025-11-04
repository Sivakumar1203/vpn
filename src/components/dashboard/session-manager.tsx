"use client";

import { useFirestoreSubscription } from '@/hooks/use-firestore-subscription';
import { VpnSession } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';

export function SessionManager() {
  const { data: sessions, loading } = useFirestoreSubscription<VpnSession>('vpn_sessions', { orderByField: 'startTime' });

  const getProtocolVariant = (protocol: string) => {
    switch (protocol) {
      case 'OpenVPN':
        return 'destructive';
      case 'IKEv2':
        return 'secondary';
      case 'WireGuard':
      default:
        return 'default';
    }
  };
  
  const getProtocolColorClass = (protocol: string) => {
    switch (protocol) {
      case 'OpenVPN':
        return 'bg-red-500 text-white';
      case 'IKEv2':
        return 'bg-yellow-500 text-black';
      case 'WireGuard':
      default:
        return 'bg-green-500 text-white';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Session Manager</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-96 overflow-auto">
          <Table>
            <TableHeader className="sticky top-0 bg-card">
              <TableRow>
                <TableHead>User ID</TableHead>
                <TableHead>Protocol</TableHead>
                <TableHead className="text-right">Latency</TableHead>
                <TableHead className="text-right">Threat Score</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <TableRow key={i}>
                    <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                    <TableCell><Skeleton className="h-6 w-20 rounded-full" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-12 ml-auto" /></TableCell>
                    <TableCell><Skeleton className="h-4 w-12 ml-auto" /></TableCell>
                  </TableRow>
                ))
              ) : sessions.length > 0 ? (
                sessions.map((session) => (
                  <TableRow key={session.id}>
                    <TableCell className="font-mono text-xs">{session.userId.substring(0, 8)}...</TableCell>
                    <TableCell>
                      <Badge className={getProtocolColorClass(session.protocol)}>
                        {session.protocol}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">{session.latency}ms</TableCell>
                    <TableCell className="text-right">{session.threat_score}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={4} className="text-center">No active sessions.</TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
