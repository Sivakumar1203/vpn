"use client";

import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, limit, Query } from 'firebase/firestore';
import { useFirebase } from '@/context/firebase-context';

export function useFirestoreSubscription<T>(collectionName: string, options: { orderByField?: string; limit?: number } = {}) {
  const { db } = useFirebase();
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!db) return;

    try {
      const collectionRef = collection(db, collectionName);
      let q: Query = collectionRef;

      if (options.orderByField) {
        q = query(q, orderBy(options.orderByField, 'desc'));
      }
      if (options.limit) {
        q = query(q, limit(options.limit));
      }

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const newData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as T[];
        setData(newData);
        setLoading(false);
      }, (err) => {
        console.error(`Error fetching ${collectionName}:`, err);
        setError(err);
        setLoading(false);
      });

      return () => unsubscribe();
    } catch (err) {
      console.error(err);
      setError(err as Error);
      setLoading(false);
    }
  }, [db, collectionName, options.orderByField, options.limit]);

  return { data, loading, error };
}
