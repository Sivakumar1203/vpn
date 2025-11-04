"use client";

import { useState } from 'react';
import { useFirestoreSubscription } from '@/hooks/use-firestore-subscription';
import { ThreatLog } from '@/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { formatDistanceToNow } from 'date-fns';
import { Button } from '@/components/ui/button';
import { Wand2 } from 'lucide-react';
import { ThreatExplainerDialog } from './threat-explainer-dialog';

export function ThreatMonitor() {
  const { data: threats, loading } = useFirestoreSubscription<ThreatLog>('threat_logs', { orderByField: 'time', limit: 100 });
  const [selectedThreat, setSelectedThreat] = useState<ThreatLog | null>(null);

  const getSeverityVariant = (severity: number): "default" | "secondary" | "destructive" => {
    if (severity > 7) return 'destructive';
    if (severity > 4) return 'secondary';
    return 'default';
  };
  
  const getSeverityColorClass = (severity: number) => {
    if (severity > 7) return 'bg-red-500 text-white';
    if (severity > 4) return 'bg-yellow-500 text-black';
    return 'bg-gray-500 text-white';
  };

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle>Threat Monitor</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-96 overflow-auto">
            <Table>
              <TableHeader className="sticky top-0 bg-card">
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Severity</TableHead>
                  <TableHead>Time</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loading ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <TableRow key={i}>
                      <TableCell><Skeleton className="h-4 w-32" /></TableCell>
                      <TableCell><Skeleton className="h-6 w-16 rounded-full" /></TableCell>
                      <TableCell><Skeleton className="h-4 w-24" /></TableCell>
                      <TableCell className="text-right"><Skeleton className="h-8 w-8 rounded-full ml-auto" /></TableCell>
                    </TableRow>
                  ))
                ) : threats.length > 0 ? (
                  threats.map((threat) => (
                    <TableRow key={threat.id}>
                      <TableCell>{threat.type}</TableCell>
                      <TableCell>
                        <Badge className={getSeverityColorClass(threat.severity)}>
                          {threat.severity}
                        </Badge>
                      </TableCell>
                      <TableCell>{formatDistanceToNow(threat.time.toDate(), { addSuffix: true })}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={() => setSelectedThreat(threat)}>
                          <Wand2 className="h-4 w-4 text-accent" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center">No threats detected.</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
      {selectedThreat && (
        <ThreatExplainerDialog
          threat={selectedThreat}
          open={!!selectedThreat}
          onOpenChange={(isOpen) => !isOpen && setSelectedThreat(null)}
        />
      )}
    </>
  );
}
