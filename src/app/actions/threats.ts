"use server";

import { summarizeThreatLog, type SummarizeThreatLogInput } from '@/ai/flows/summarize-threat-logs';
import { ThreatLog } from '@/types';

export async function getThreatSummary(threat: ThreatLog) {
    const input: SummarizeThreatLogInput = {
        type: threat.type,
        message: threat.message,
        severity: threat.severity,
        time: threat.time.toDate().toISOString(),
    };

    try {
        const result = await summarizeThreatLog(input);
        return { success: true, data: result };
    } catch (error) {
        console.error('Error getting threat summary:', error);
        return { success: false, error: 'Failed to get summary from AI. Please check server logs.' };
    }
}
