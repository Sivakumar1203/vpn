"use server";

import { getFirestore, collection, addDoc, getDocs, writeBatch, serverTimestamp, doc, updateDoc, query, limit, Timestamp } from 'firebase-admin/firestore';
import { initAdminApp } from '@/lib/firebase-admin';
import type { VpnProtocol } from '@/types';

async function getDb() {
    await initAdminApp();
    return getFirestore();
}

const initialUsers = [
    { uid: 'user-001', name: 'Alice' },
    { uid: 'user-002', name: 'Bob' },
    { uid: 'user-003', name: 'Charlie' },
];

export async function seedInitialData() {
    try {
        const db = await getDb();
        const batch = writeBatch(db);

        // Clear existing data
        const collections = ['vpn_sessions', 'threat_logs', 'protocol_switch_log'];
        for (const coll of collections) {
            const snapshot = await db.collection(coll).get();
            snapshot.docs.forEach(d => batch.delete(d.ref));
        }

        // Add new sessions
        initialUsers.forEach(user => {
            const sessionsRef = doc(db, 'vpn_sessions', user.uid);
            batch.set(sessionsRef, {
                userId: user.uid,
                protocol: 'WireGuard',
                latency: Math.floor(Math.random() * 100) + 50,
                threat_score: Math.floor(Math.random() * 30),
                startTime: serverTimestamp(),
            });
        });

        await batch.commit();
        return { success: true, message: "Database seeded successfully." };
    } catch (e: any) {
        console.error("Seeding failed:", e);
        return { success: false, message: `Seeding failed: ${e.message}` };
    }
}

const threatTypes = [
    { type: "MITM Attack", message: "Abnormal packet interception detected.", severity: 8 },
    { type: "DNS Leak", message: "DNS queries detected outside of VPN tunnel.", severity: 6 },
    { type: "IP-based Tracking", message: "Correlated traffic patterns from a known malicious IP.", severity: 5 },
    { type: "Malware Signature", message: "Known malware signature detected in traffic.", severity: 9 },
];

export async function generateRandomThreat() {
    try {
        const db = await getDb();
        const randomThreat = threatTypes[Math.floor(Math.random() * threatTypes.length)];
        await addDoc(collection(db, 'threat_logs'), {
            ...randomThreat,
            time: serverTimestamp(),
        });
        return { success: true, message: `Generated threat: ${randomThreat.type}` };
    } catch (e: any) {
        console.error("Threat generation failed:", e);
        return { success: false, message: `Threat generation failed: ${e.message}` };
    }
}

async function updateRandomSession(): Promise<{ success: boolean, message: string }> {
     try {
        const db = await getDb();
        const sessionsSnapshot = await getDocs(query(collection(db, 'vpn_sessions'), limit(1)));
        if (sessionsSnapshot.empty) {
            return { success: false, message: "No active sessions to update. Please seed data first." };
        }

        const sessionDoc = sessionsSnapshot.docs[Math.floor(Math.random() * sessionsSnapshot.docs.length)];
        const sessionData = sessionDoc.data();
        
        const newLatency = Math.floor(Math.random() * 400);
        const newThreatScore = Math.floor(Math.random() * 100);

        let selectedProtocol: VpnProtocol = 'WireGuard';
        if (newThreatScore > 80) {
            selectedProtocol = 'OpenVPN'; // High-security
        } else if (newLatency > 300 && newThreatScore < 50) {
            selectedProtocol = 'IKEv2'; // Fast-mode
        }

        const batch = writeBatch(db);
        
        // Update session
        batch.update(sessionDoc.ref, {
            latency: newLatency,
            threat_score: newThreatScore,
            protocol: selectedProtocol,
        });

        // Log the switch if protocol changed
        if (sessionData.protocol !== selectedProtocol) {
            const logRef = doc(collection(db, 'protocol_switch_log'));
            batch.set(logRef, {
                sessionId: sessionDoc.id,
                selectedProtocol: selectedProtocol,
                reason: {
                    threat_score: newThreatScore,
                    latency: newLatency,
                },
                time: serverTimestamp(),
            });
        }
        
        await batch.commit();
        
        return { success: true, message: `Session ${sessionDoc.id.substring(0,6)} updated. New Protocol: ${selectedProtocol}` };

    } catch (e: any) {
        console.error("Session update failed:", e);
        return { success: false, message: `Session update failed: ${e.message}` };
    }
}

export { updateRandomSession as triggerSessionUpdate };
