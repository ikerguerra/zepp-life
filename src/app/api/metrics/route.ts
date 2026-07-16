import { NextResponse } from 'next/server';
import { promises as fs } from 'fs';
import path from 'path';

const dataFilePath = path.join(process.cwd(), 'data', 'metrics.json');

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

// Interface para el dato guardado
interface MetricStored {
  id: string;
  date: string;
  weight: number; // kg
  muscle: number; // kg
  bmi: number;
  bodyFat: number; // kg
  water: number; // kg
  protein: number; // kg
  
  // Guardamos también los porcentajes por si queremos mostrarlos
  musclePercentage: number;
  bodyFatPercentage: number;
  waterPercentage: number;
  proteinPercentage: number;
}

// Helper to ensure the data file exists
async function ensureFileExists() {
  try {
    await fs.access(dataFilePath);
  } catch (error) {
    // Si no existe, creamos la carpeta si es necesario y el archivo con []
    try {
      await fs.mkdir(path.dirname(dataFilePath), { recursive: true });
      await fs.writeFile(dataFilePath, '[]');
    } catch (err) {
      console.error('Error creating data file:', err);
    }
  }
}

export async function GET() {
  await ensureFileExists();
  try {
    const fileContents = await fs.readFile(dataFilePath, 'utf8');
    const data: MetricStored[] = JSON.parse(fileContents);
    // Ordenar por fecha ascendente
    data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    return NextResponse.json(data);
  } catch (error) {
    console.error('Error reading metrics:', error);
    return NextResponse.json({ error: 'Failed to read data' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  await ensureFileExists();
  try {
    const body: MetricInput = await request.json();

    // Validar datos básicos
    if (!body.date || !body.weight) {
      return NextResponse.json({ error: 'Date and weight are required' }, { status: 400 });
    }

    // Calcular absolutos basados en peso
    const calculateKg = (percentage: number) => Number(((percentage / 100) * body.weight).toFixed(2)) || 0;

    const newMetric: MetricStored = {
      id: Date.now().toString() + Math.random().toString(36).substring(2, 9),
      date: body.date,
      weight: body.weight,
      bmi: body.bmi || 0,
      
      musclePercentage: 0, // Ya no lo usamos de entrada, Zepp da kg
      bodyFatPercentage: body.bodyFatPercentage || 0,
      waterPercentage: body.waterPercentage || 0,
      proteinPercentage: body.proteinPercentage || 0,

      muscle: body.muscle || 0, // Directamente en kg
      bodyFat: calculateKg(body.bodyFatPercentage),
      water: calculateKg(body.waterPercentage),
      protein: calculateKg(body.proteinPercentage),
    };

    // Leer los datos actuales
    const fileContents = await fs.readFile(dataFilePath, 'utf8');
    let data: MetricStored[] = [];
    try {
      data = JSON.parse(fileContents);
    } catch (e) {
      data = [];
    }

    // Comprobar si ya hay un registro para esa fecha y actualizar, o sino, añadir
    const existingIndex = data.findIndex(m => m.date === newMetric.date);
    if (existingIndex >= 0) {
      // Mantenemos el ID original
      newMetric.id = data[existingIndex].id;
      data[existingIndex] = newMetric;
    } else {
      data.push(newMetric);
    }

    // Guardar los datos
    await fs.writeFile(dataFilePath, JSON.stringify(data, null, 2));

    return NextResponse.json(newMetric, { status: 201 });
  } catch (error) {
    console.error('Error writing metrics:', error);
    return NextResponse.json({ error: 'Failed to save data' }, { status: 500 });
  }
}
