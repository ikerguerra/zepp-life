'use client';

import { useState } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area,
  BarChart, Bar, Cell, ReferenceLine
} from 'recharts';
import { TrendingDown, Droplets, Dumbbell, ArrowDownRight, ArrowUpRight, Minus, Flame } from 'lucide-react';
import styles from './DashboardCharts.module.css';

interface Metric {
  id: string;
  date: string;
  weight: number;
  bodyFatPercentage: number;
  musclePercentage: number;
  waterPercentage: number;
  bodyFat: number;
  muscle: number;
  water: number;
}

interface DashboardChartsProps {
  data: Metric[];
}

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className={styles.customTooltip}>
        <div className={styles.tooltipDate}>{label}</div>
        {payload.map((entry: any, index: number) => (
          <div key={index} className={styles.tooltipRow} style={{ color: entry.color }}>
            <span className={styles.tooltipLabel}>{entry.name}</span>
            <span className={styles.tooltipValue}>
              {entry.value} {entry.dataKey.includes('Percentage') ? '%' : 'kg'}
            </span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

export default function DashboardCharts({ data }: DashboardChartsProps) {
  const [timeRange, setTimeRange] = useState<string>('7');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');

  if (!data || data.length === 0) {
    return (
      <div className={`${styles.chartsContainer} glass-panel`}>
        <div className={styles.emptyState}>
          <TrendingDown size={48} opacity={0.5} />
          <p>No hay datos registrados aún. Añade tu primer registro para ver tu progreso.</p>
        </div>
      </div>
    );
  }

  // Filtrar datos para el rango y promedios
  let inRangeData = data;
  if (timeRange === 'custom') {
    if (startDate) inRangeData = inRangeData.filter(d => d.date >= startDate);
    if (endDate) inRangeData = inRangeData.filter(d => d.date <= endDate);
  } else if (timeRange !== '0') {
    const rangeNum = Number(timeRange);
    const cutoff = new Date().getTime() - rangeNum * 24 * 60 * 60 * 1000;
    inRangeData = inRangeData.filter(d => new Date(d.date).getTime() >= cutoff);
  }

  // Cálculos de medias
  const len = inRangeData.length;
  const avgWeight = len ? (inRangeData.reduce((acc, d) => acc + d.weight, 0) / len).toFixed(1) : '0.0';
  const avgFat = len ? (inRangeData.reduce((acc, d) => acc + d.bodyFatPercentage, 0) / len).toFixed(1) : '0.0';
  const avgRealMuscle = len ? (inRangeData.reduce((acc, d) => acc + d.musclePercentage, 0) / len).toFixed(1) : '0.0';

  // Encontrar registros de comparación para la variación en este rango
  let comparisonRecord = null;
  let rangeLatest = inRangeData.length > 0 ? inRangeData[inRangeData.length - 1] : data[data.length - 1];
  let rangeLabel = 'vs anterior';
  
  if (inRangeData.length > 1) {
    comparisonRecord = inRangeData[0];
    rangeLatest = inRangeData[inRangeData.length - 1];
    
    if (timeRange === '7') rangeLabel = 'en última semana';
    else if (timeRange === '14') rangeLabel = 'en últimos 14 días';
    else if (timeRange === '30') rangeLabel = 'en último mes';
    else if (timeRange === '0') rangeLabel = 'en total';
    else if (timeRange === 'custom') rangeLabel = 'en rango selecc.';
  } else if (inRangeData.length === 1 && timeRange !== 'custom') {
    // Si solo hay uno, buscamos el inmediatamente anterior en todo el historial
    const idx = data.findIndex(d => d.id === rangeLatest.id);
    if (idx > 0) {
      comparisonRecord = data[idx - 1];
      rangeLabel = 'vs anterior';
    }
  }

  const renderTrend = (current: number, prev: number | null, unit: string = '%', reverseColors: boolean = false, label: string = '') => {
    if (!prev) return <div className={`${styles.trendContainer} ${styles.trendNeutral}`}><Minus size={16} /> Sin historial previo</div>;
    const diff = current - prev;
    const isReduction = diff < 0;
    const isIncrease = diff > 0;
    const formattedDiff = Math.abs(diff).toFixed(1);

    // Para Grasa Corporal bajar es bueno (verde), subir es malo (rojo)
    let trendClass = styles.trendNeutral;
    if (isReduction) trendClass = reverseColors ? styles.trendUp : styles.trendDown;
    if (isIncrease) trendClass = reverseColors ? styles.trendDown : styles.trendUp;

    return (
      <div className={styles.trendWrapper}>
        <div className={`${styles.trendContainer} ${trendClass}`}>
          {isReduction ? <ArrowDownRight size={16} /> : isIncrease ? <ArrowUpRight size={16} /> : <Minus size={16} />}
          {isReduction ? '-' : isIncrease ? '+' : ''}{formattedDiff}{unit}
        </div>
        {label && <span className={styles.trendLabel}>{label}</span>}
      </div>
    );
  };

  return (
    <div className={styles.chartsContainer}>
      
      <div className={styles.dashboardHeader}>
        <h2>Resumen de Progreso</h2>
        <div style={{display: 'flex', flexDirection: 'column', alignItems: 'flex-end'}}>
          <select 
            className={styles.timeSelect} 
            value={timeRange} 
            onChange={(e) => setTimeRange(e.target.value)}
          >
            <option value="7">Última Semana</option>
            <option value="14">Últimas 2 Semanas</option>
            <option value="30">Último Mes</option>
            <option value="0">Todo el Historial</option>
            <option value="custom">Rango Personalizado...</option>
          </select>
          {timeRange === 'custom' && (
            <div className={styles.dateFilterContainer}>
              <input type="date" className={styles.dateInput} value={startDate} onChange={e => setStartDate(e.target.value)} />
              <span style={{color: 'var(--text-muted)'}}> - </span>
              <input type="date" className={styles.dateInput} value={endDate} onChange={e => setEndDate(e.target.value)} />
            </div>
          )}
        </div>
      </div>

      {/* Promedios del periodo */}
      <div className={styles.averagesContainer}>
        <div className={styles.avgItem}>
          <span className={styles.avgTitle}>Media de Peso</span>
          <span className={styles.avgValue}>{avgWeight} kg</span>
        </div>
        <div className={styles.avgItem}>
          <span className={styles.avgTitle}>Media de Grasa</span>
          <span className={styles.avgValue}>{avgFat}%</span>
        </div>
        <div className={styles.avgItem}>
          <span className={styles.avgTitle}>Media Músculo Real</span>
          <span className={styles.avgValue}>{avgRealMuscle} kg</span>
        </div>
      </div>

      {/* Tarjetas de Resumen Rápido (Variaciones netas) */}
      <div className={styles.summaryCards}>
        <div className={`${styles.summaryCard} glass-panel`}>
          <div className={styles.summaryHeader}>
            <Flame size={20} color="#ff3366" />
            <span className={styles.summaryTitle}>Grasa Corporal Final</span>
          </div>
          <div className={styles.summaryValue}>{rangeLatest.bodyFatPercentage}%</div>
          {renderTrend(rangeLatest.bodyFatPercentage, comparisonRecord ? comparisonRecord.bodyFatPercentage : null, '%', false, rangeLabel)}
        </div>

        <div className={`${styles.summaryCard} glass-panel`}>
          <div className={styles.summaryHeader}>
            <TrendingDown size={20} color="#00ffcc" />
            <span className={styles.summaryTitle}>Peso Final</span>
          </div>
          <div className={styles.summaryValue}>{rangeLatest.weight} kg</div>
          {renderTrend(rangeLatest.weight, comparisonRecord ? comparisonRecord.weight : null, ' kg', false, rangeLabel)}
        </div>
      </div>

      {/* Gráfica de Peso y Grasa Corporal */}
      <div className={`${styles.chartCard} glass-panel`}>
        <div className={styles.chartHeader}>
          <TrendingDown className={styles.icon} size={24} />
          <h3>Evolución: Peso vs Grasa Corporal</h3>
        </div>
        <div className={styles.chartWrapper}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
              <XAxis dataKey="date" stroke="#a0aec0" tick={{fill: '#a0aec0', fontSize: 12}} tickMargin={10} />
              <YAxis yAxisId="left" stroke="#00ffcc" tick={{fill: '#00ffcc', fontSize: 12}} />
              <YAxis yAxisId="right" orientation="right" stroke="#ff3366" tick={{fill: '#ff3366', fontSize: 12}} />
              <Tooltip content={<CustomTooltip />} />
              <Line 
                yAxisId="left"
                type="monotone" 
                dataKey="weight" 
                name="Peso" 
                stroke="#00ffcc" 
                strokeWidth={3}
                dot={{ r: 4, fill: '#0b0f19', stroke: '#00ffcc', strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="bodyFatPercentage" 
                name="Grasa" 
                stroke="#ff3366" 
                strokeWidth={3}
                dot={{ r: 4, fill: '#0b0f19', stroke: '#ff3366', strokeWidth: 2 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Gráfica de Composición (Músculo Real y Agua en kg) */}
      <div className={`${styles.chartCard} glass-panel`}>
        <div className={styles.chartHeader}>
          <Dumbbell className={styles.icon} size={24} color="#3388ff" />
          <h3>Composición: Músculo Real (Proteína) y Agua (kg absolutos)</h3>
        </div>
        <div className={styles.chartWrapper}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorMuscle" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3388ff" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#3388ff" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorWater" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#00ffcc" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#00ffcc" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="colorZepp" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#9333ea" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#9333ea" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
              <XAxis dataKey="date" stroke="#a0aec0" tick={{fill: '#a0aec0', fontSize: 12}} tickMargin={10} />
              <YAxis stroke="#a0aec0" tick={{fill: '#a0aec0', fontSize: 12}} />
              <Tooltip content={<CustomTooltip />} />
              <Area 
                type="monotone" 
                dataKey="muscle" 
                name="Masa Magra Zepp" 
                stroke="#9333ea" 
                fillOpacity={0.5} 
                fill="url(#colorZepp)" 
              />
              <Area 
                type="monotone" 
                dataKey="protein" 
                name="Músculo Real (Proteína)" 
                stroke="#3388ff" 
                fillOpacity={1} 
                fill="url(#colorMuscle)" 
              />
              <Area 
                type="monotone" 
                dataKey="water" 
                name="Agua" 
                stroke="#00ffcc" 
                fillOpacity={1} 
                fill="url(#colorWater)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Gráfica de Variación de Grasa (Ganada o Perdida) */}
      {data.length > 1 && (
        <div className={`${styles.chartCard} glass-panel`}>
          <div className={styles.chartHeader}>
            <Flame className={styles.icon} size={24} color="#ffaa00" />
            <h3>Variación de Grasa Corporal (%)</h3>
          </div>
          <div className={styles.chartWrapper}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart 
                data={data.slice(1).map((entry, idx) => ({
                  ...entry,
                  fatDelta: Number((entry.bodyFatPercentage - data[idx].bodyFatPercentage).toFixed(2))
                }))} 
                margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.1)" vertical={false} />
                <XAxis dataKey="date" stroke="#a0aec0" tick={{fill: '#a0aec0', fontSize: 12}} tickMargin={10} />
                <YAxis stroke="#a0aec0" tick={{fill: '#a0aec0', fontSize: 12}} />
                <Tooltip 
                  cursor={{fill: 'rgba(255,255,255,0.05)'}}
                  content={({ active, payload, label }: any) => {
                    if (active && payload && payload.length) {
                      const val = payload[0].value;
                      const isReduction = val < 0;
                      return (
                        <div className={styles.customTooltip}>
                          <div className={styles.tooltipDate}>{label}</div>
                          <div className={styles.tooltipRow} style={{ color: isReduction ? '#10b981' : (val > 0 ? '#ef4444' : '#a0aec0') }}>
                            <span className={styles.tooltipLabel}>{val > 0 ? 'Grasa Ganada' : (val < 0 ? 'Grasa Perdida' : 'Sin cambios')}</span>
                            <span className={styles.tooltipValue}>
                              {val > 0 ? '+' : ''}{val}%
                            </span>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <ReferenceLine y={0} stroke="#a0aec0" />
                <Bar dataKey="fatDelta" radius={[4, 4, 4, 4]}>
                  {data.slice(1).map((entry, idx) => {
                    const val = Number((entry.bodyFatPercentage - data[idx].bodyFatPercentage).toFixed(2));
                    return <Cell key={`cell-${idx}`} fill={val > 0 ? '#ef4444' : '#10b981'} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

    </div>
  );
}
