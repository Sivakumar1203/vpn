"use client";

import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { getThreatSummary } from '@/app/actions/threats';
import { ThreatLog } from '@/types';
import { Skeleton } from '@/components/ui/skeleton';
import { AlertTriangle, ShieldCheck } from 'lucide-react';

interface ThreatExplainerDialogProps {
  threat: ThreatLog;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

interface SummaryData {
  summary: string;
  recommendedAction: string;
}

export function ThreatExplainerDialog({ threat, open, onOpenChange }: ThreatExplainerDialogProps) {
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      const fetchSummary = async () => {
        setIsLoading(true);
        setError(null);
        setSummaryData(null);
        const result = await getThreatSummary(threat);
        if (result.success && result.data) {
          setSummaryData(result.data);
        } else {
          setError(result.error || 'An unknown error occurred.');
        }
        setIsLoading(false);
      };
      fetchSummary();
    }
  }, [threat, open]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <AlertTriangle className="text-accent" />
            AI Threat Analysis
          </DialogTitle>
          <DialogDescription>
            AI-powered summary for threat type: <strong>{threat.type}</strong>
          </DialogDescription>
        </DialogHeader>
        <div className="mt-4 space-y-6">
          {isLoading && (
            <div className="space-y-4">
              <Skeleton className="h-6 w-1/3" />
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-4 w-5/6" />
              <Skeleton className="h-6 w-1/3 mt-4" />
              <Skeleton className="h-4 w-full" />
            </div>
          )}
          {error && <p className="text-destructive">{error}</p>}
          {summaryData && (
            <>
              <div>
                <h3 className="font-semibold text-lg text-foreground mb-2">Summary</h3>
                <p className="text-muted-foreground">{summaryData.summary}</p>
              </div>
              <div>
                <h3 className="font-semibold text-lg text-foreground mb-2 flex items-center gap-2">
                  <ShieldCheck className="text-accent"/>
                  Recommended Action
                </h3>
                <p className="text-muted-foreground">{summaryData.recommendedAction}</p>
              </div>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
