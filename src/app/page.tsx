'use client';

import { useEffect, useState, useCallback } from 'react';
import MetricForm from '@/components/MetricForm';
import DashboardCharts from '@/components/DashboardCharts';
import styles from './page.module.css';
import { Activity } from 'lucide-react';

export default function Home() {
  const [metrics, setMetrics] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchMetrics = useCallback(async () => {
    try {
      const res = await fetch('/api/metrics');
      const data = await res.json();
      setMetrics(data);
    } catch (error) {
      console.error('Error fetching metrics:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.titleWrapper}>
          <div className={styles.logo}>
            <Activity size={28} strokeWidth={2.5} />
          </div>
          <div>
            <h1 className={styles.title}>Zepp-Life</h1>
            <p className={styles.subtitle}>Tracker de Composición Corporal</p>
          </div>
        </div>
      </header>

      <main className={styles.main}>
        <section>
          <MetricForm onSuccess={fetchMetrics} />
        </section>
        
        <section>
          {loading ? (
            <div className={styles.loading}>Cargando tus datos...</div>
          ) : (
            <DashboardCharts data={metrics} />
          )}
        </section>
      </main>
    </div>
  );
}
