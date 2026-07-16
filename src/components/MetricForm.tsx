'use client';

import { useState } from 'react';
import { Activity, Plus, Calculator } from 'lucide-react';
import styles from './MetricForm.module.css';

interface MetricFormProps {
  onSuccess: () => void;
}

export default function MetricForm({ onSuccess }: MetricFormProps) {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);

  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    weight: '',
    muscle: '',
    bmi: '',
    bodyFatPercentage: '',
    waterPercentage: '',
    proteinPercentage: ''
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch('/api/metrics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date: formData.date,
          weight: parseFloat(formData.weight) || 0,
          muscle: parseFloat(formData.muscle) || 0,
          bmi: parseFloat(formData.bmi) || 0,
          bodyFatPercentage: parseFloat(formData.bodyFatPercentage) || 0,
          waterPercentage: parseFloat(formData.waterPercentage) || 0,
          proteinPercentage: parseFloat(formData.proteinPercentage) || 0
        })
      });

      if (res.ok) {
        setMessage({ type: 'success', text: 'Datos guardados correctamente' });
        onSuccess();
      } else {
        const error = await res.json();
        setMessage({ type: 'error', text: error.error || 'Error al guardar' });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Error de conexión' });
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 3000);
    }
  };

  return (
    <form className={`${styles.formCard} glass-panel`} onSubmit={handleSubmit}>
      <div className={styles.header}>
        <Activity className={styles.icon} size={28} />
        <h2>Nuevo Registro</h2>
      </div>

      <div className={styles.inputGroup}>
        <label htmlFor="date">Fecha</label>
        <div className={styles.inputWrapper}>
          <input
            type="date"
            id="date"
            name="date"
            className={styles.input}
            value={formData.date}
            onChange={handleChange}
            required
          />
        </div>
      </div>

      <div className={styles.inputGroup}>
        <label htmlFor="weight">Peso Corporal</label>
        <div className={styles.inputWrapper}>
          <input
            type="number"
            step="0.1"
            id="weight"
            name="weight"
            className={styles.input}
            placeholder="Ej. 75.5"
            value={formData.weight}
            onChange={handleChange}
            required
          />
          <span className={styles.unit}>kg</span>
        </div>
      </div>

      <div className={styles.grid}>
        <div className={styles.inputGroup}>
          <label htmlFor="bodyFatPercentage">Grasa Corporal</label>
          <div className={styles.inputWrapper}>
            <input
              type="number"
              step="0.1"
              id="bodyFatPercentage"
              name="bodyFatPercentage"
              className={styles.input}
              placeholder="0.0"
              value={formData.bodyFatPercentage}
              onChange={handleChange}
            />
            <span className={styles.unit}>%</span>
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="muscle">Músculo Zepp (kg)</label>
          <div className={styles.inputWrapper}>
            <input
              type="number"
              step="0.1"
              id="muscle"
              name="muscle"
              className={styles.input}
              placeholder="0.0"
              value={formData.muscle}
              onChange={handleChange}
            />
            <span className={styles.unit}>kg</span>
          </div>
        </div>
      </div>

      <div className={styles.grid}>
        <div className={styles.inputGroup}>
          <label htmlFor="waterPercentage">Agua</label>
          <div className={styles.inputWrapper}>
            <input
              type="number"
              step="0.1"
              id="waterPercentage"
              name="waterPercentage"
              className={styles.input}
              placeholder="0.0"
              value={formData.waterPercentage}
              onChange={handleChange}
            />
            <span className={styles.unit}>%</span>
          </div>
        </div>

        <div className={styles.inputGroup}>
          <label htmlFor="proteinPercentage">Proteína</label>
          <div className={styles.inputWrapper}>
            <input
              type="number"
              step="0.1"
              id="proteinPercentage"
              name="proteinPercentage"
              className={styles.input}
              placeholder="0.0"
              value={formData.proteinPercentage}
              onChange={handleChange}
            />
            <span className={styles.unit}>%</span>
          </div>
        </div>
      </div>

      <div className={styles.inputGroup}>
        <label htmlFor="bmi">IMC (Índice Masa Corporal)</label>
        <div className={styles.inputWrapper}>
          <input
            type="number"
            step="0.1"
            id="bmi"
            name="bmi"
            className={styles.input}
            placeholder="0.0"
            value={formData.bmi}
            onChange={handleChange}
          />
        </div>
      </div>

      <button type="submit" className={styles.submitBtn} disabled={loading}>
        {loading ? (
          <Calculator className="animate-spin" size={20} />
        ) : (
          <Plus size={20} />
        )}
        {loading ? 'Guardando...' : 'Añadir Registro'}
      </button>

      {message && (
        <div className={`${styles.message} ${styles[message.type]}`}>
          {message.text}
        </div>
      )}
    </form>
  );
}
