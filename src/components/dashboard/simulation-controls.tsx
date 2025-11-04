"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Play, Database, AlertCircle, RefreshCcw } from 'lucide-react';
import { seedInitialData, generateRandomThreat, triggerSessionUpdate } from '@/app/actions/simulation';

async function handleTriggerUpdate() {
    return await triggerSessionUpdate();
}

export function SimulationControls() {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState<Record<string, boolean>>({});

  const handleAction = async (action: () => Promise<{success: boolean; message: string}>, actionName: string) => {
    setIsLoading(prev => ({...prev, [actionName]: true}));
    const result = await action();
    if(result.success) {
        toast({ title: 'Simulation Success', description: result.message });
    } else {
        toast({ title: 'Simulation Error', description: result.message, variant: 'destructive' });
    }
    setIsLoading(prev => ({...prev, [actionName]: false}));
  }

  return (
    <Card className="bg-card/50 border-dashed">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
            <Play className="text-accent"/>
            Admin Simulation Controls
        </CardTitle>
      </CardHeader>
      <CardContent className="flex flex-wrap gap-4">
        <Button onClick={() => handleAction(seedInitialData, 'seed')} disabled={isLoading['seed']}>
          <Database className="mr-2 h-4 w-4" />
          {isLoading['seed'] ? 'Seeding...' : 'Seed Initial Data'}
        </Button>
        <Button onClick={() => handleAction(generateRandomThreat, 'threat')} disabled={isLoading['threat']}>
          <AlertCircle className="mr-2 h-4 w-4" />
          {isLoading['threat'] ? 'Generating...' : 'Generate Random Threat'}
        </Button>
        <Button onClick={() => handleAction(handleTriggerUpdate, 'update')} disabled={isLoading['update']}>
          <RefreshCcw className="mr-2 h-4 w-4" />
          {isLoading['update'] ? 'Updating...' : 'Trigger Session Update'}
        </Button>
      </CardContent>
    </Card>
  );
}
