import { NextResponse } from 'next/server';
import { getSupabaseClient } from '@/lib/supabase';
import { promises as fs } from 'fs';
import path from 'path';

export async function POST() {
  try {
    const supabase = getSupabaseClient();
    const dataFilePath = path.join(process.cwd(), 'data', 'metrics.json');

    const fileContents = await fs.readFile(dataFilePath, 'utf8');
    const localData = JSON.parse(fileContents);

    if (!Array.isArray(localData) || localData.length === 0) {
      return NextResponse.json({ message: 'No hay datos en data/metrics.json para migrar.' });
    }

    const rowsToUpsert = localData.map((item: any) => ({
      id: item.id || Date.now().toString() + Math.random().toString(36).substring(2, 9),
      date: item.date,
      weight: item.weight,
      bmi: item.bmi || 0,
      muscle: item.muscle || 0,
      body_fat: item.bodyFat || 0,
      water: item.water || 0,
      protein: item.protein || 0,
      muscle_percentage: item.musclePercentage || 0,
      body_fat_percentage: item.bodyFatPercentage || 0,
      water_percentage: item.waterPercentage || 0,
      protein_percentage: item.proteinPercentage || 0,
    }));

    const { data, error } = await supabase
      .from('metrics')
      .upsert(rowsToUpsert, { onConflict: 'date' })
      .select();

    if (error) {
      console.error('Error migrando datos a Supabase:', error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({
      message: `Migración completada con éxito. Registros insertados/actualizados: ${data?.length || 0}`,
      count: data?.length || 0
    });
  } catch (error) {
    console.error('Error durante la migración:', error);
    return NextResponse.json({ error: 'Error procesando la migración' }, { status: 500 });
  }
}
