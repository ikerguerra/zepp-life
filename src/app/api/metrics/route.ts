import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/supabase';
import { promises as fs } from 'fs';
import path from 'path';

// Interface para el dato que llega del frontend
interface MetricInput {
  date: string;
  weight: number; // kg
  muscle: number; // kg (Zepp da esto en kg, no en porcentaje)
  bmi: number;
  bodyFatPercentage: number; // %
  waterPercentage: number; // %
  proteinPercentage: number; // %
}

// Interface para la base de datos (snake_case)
interface SupabaseMetricRow {
  id: string;
  date: string;
  weight: number;
  bmi: number;
  muscle: number;
  body_fat: number;
  water: number;
  protein: number;
  muscle_percentage: number;
  body_fat_percentage: number;
  water_percentage: number;
  protein_percentage: number;
}

// Interface para el frontend (camelCase)
interface MetricStored {
  id: string;
  date: string;
  weight: number;
  muscle: number;
  bmi: number;
  bodyFat: number;
  water: number;
  protein: number;
  musclePercentage: number;
  bodyFatPercentage: number;
  waterPercentage: number;
  proteinPercentage: number;
}

// Mapear de formato Supabase DB a Frontend camelCase
function mapFromSupabase(row: SupabaseMetricRow): MetricStored {
  return {
    id: row.id,
    date: row.date,
    weight: Number(row.weight),
    bmi: Number(row.bmi),
    muscle: Number(row.muscle),
    bodyFat: Number(row.body_fat),
    water: Number(row.water),
    protein: Number(row.protein),
    musclePercentage: Number(row.muscle_percentage),
    bodyFatPercentage: Number(row.body_fat_percentage),
    waterPercentage: Number(row.water_percentage),
    proteinPercentage: Number(row.protein_percentage),
  };
}

export async function GET() {
  try {
    const supabase = getSupabaseClient();
    const { data, error } = await supabase
      .from('metrics')
      .select('*')
      .order('date', { ascending: true });


    if (error) {
      console.error('Error fetching metrics from Supabase:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    const formattedData = (data as SupabaseMetricRow[]).map(mapFromSupabase);
    return NextResponse.json(formattedData);
  } catch (error) {
    console.error('Error reading metrics:', error);
    return NextResponse.json({ error: 'Failed to read data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const supabase = getSupabaseClient();
    const body: MetricInput = await request.json();


    // Validar datos básicos
    if (!body.date || !body.weight) {
      return NextResponse.json({ error: 'Date and weight are required' }, { status: 400 });
    }

    // Calcular absolutos basados en peso
    const calculateKg = (percentage: number) => Number(((percentage / 100) * body.weight).toFixed(2)) || 0;

    const rowToUpsert = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
      date: body.date,
      weight: body.weight,
      bmi: body.bmi || 0,
      muscle: body.muscle || 0,
      body_fat: calculateKg(body.bodyFatPercentage),
      water: calculateKg(body.waterPercentage),
      protein: calculateKg(body.proteinPercentage),
      muscle_percentage: 0,
      body_fat_percentage: body.bodyFatPercentage || 0,
      water_percentage: body.waterPercentage || 0,
      protein_percentage: body.proteinPercentage || 0,
    };

    // Consultar si ya existe un registro con esa fecha para mantener el ID si aplica
    const { data: existing } = await supabase
      .from('metrics')
      .select('id')
      .eq('date', body.date)
      .single();

    if (existing) {
      rowToUpsert.id = existing.id;
    }

    const { data, error } = await supabase
      .from('metrics')
      .upsert(rowToUpsert, { onConflict: 'date' })
      .select()
      .single();

    if (error) {
      console.error('Error saving metric to Supabase:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(mapFromSupabase(data as SupabaseMetricRow), { status: 201 });
  } catch (error) {
    console.error('Error writing metrics:', error);
    return NextResponse.json({ error: 'Failed to save data' }, { status: 500 });
  }
}

