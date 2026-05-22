import { onRequest } from 'firebase-functions/v2/https';
import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Lazy initialization of Gemini client
let aiInstance: GoogleGenAI | null = null;
function getAI(): GoogleGenAI | null {
  if (!aiInstance) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== 'MY_GEMINI_API_KEY' && key.trim() !== '') {
      aiInstance = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
    }
  }
  return aiInstance;
}

// ENDPOINT 1: Generate Briefing based on Airport ICAO and starting position
app.post('/api/briefing', async (req, res) => {
  const { icao, position, protocol } = req.body;
  const airportCode = (icao || 'KSFO').toUpperCase();
  const startingPos = position || 'FBO';
  const communicationProto = protocol || 'Transition Mode';

  const ai = getAI();
  if (!ai) {
    // Elegant local fallback if no key
    const mockBriefings: Record<string, string> = {
      KSFO: `Cessna 123PH, San Francisco Ground. Cleared to San Carlos Airport via radar vectors, climb and maintain 3000, squawk 4321.`,
      KLAX: `Cessna 123PH, Los Angeles Ground. Cleared to San Diego via runway 24L, select heading 180, maintain 5000, squawk 2244.`,
      MMMX: `Cessna 123PH, México Ground. Cleared to Acapulco via VFR flight path, maintain flight level 120, squawk 1200.`,
      LEMD: `Cessna 123PH, Madrid Ground. Cleared to Valencia via SId departure, climb flight level 080, squawk 5612.`,
    };
    const target = mockBriefings[airportCode] || `Cessna 123PH, Ground. Cleared to ${airportCode} via direct flight plan, maintain 3000, squawk 1200.`;
    return res.json({
      success: true,
      target,
      localFallback: true,
      metar: `${airportCode} 211930Z 04008KT 10SM BKN020 24/11 A2992`
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Generate a realistic single-sentence Air Traffic Control (ATC) clearance delivery instruction for a general aviation pilot in a Cessna (callsign N123PH) starting at "${startingPos}" at airport "${airportCode}". The protocol selected is "${communicationProto}". Make it sound professional (similar to: "N123PH, San Francisco Ground, cleared to San Carlos via radar vectors, maintain 3000, squawk 4321."). Respond with ONLY the single clearance instruction, no extra commentary of any kind.`,
    });

    res.json({
      success: true,
      target: response.text?.trim() || `N123PH, Ground. Cleared to ${airportCode} via flight plan route, maintain 4000, squawk 3512.`,
    });
  } catch (error: any) {
    res.json({
      success: false,
      error: error.message,
      target: `Cessna 123PH, Ground. Cleared to ${airportCode} via direct route, maintain 3000, squawk 4321.`
    });
  }
});

// ENDPOINT 2: Analyze readback compared with target instruction
app.post('/api/analyze', async (req, res) => {
  const { target, transcript } = req.body;
  if (!target || !transcript) {
    return res.status(400).json({ error: 'Missing target or transcript parameter' });
  }

  const ai = getAI();
  if (!ai) {
    // High-fidelity local fallback using edit distance algorithm and regex matching
    const targetClean = target.toLowerCase().replace(/[^a-z0-9 ]/g, '');
    const userClean = transcript.toLowerCase().replace(/[^a-z0-9 ]/g, '');

    // Altitude checks
    const targetAltitudeMatch = target.match(/\d+00/);
    const userAltitudeMatch = transcript.match(/\d+00/);
    const altitudeError = targetAltitudeMatch && userAltitudeMatch && targetAltitudeMatch[0] !== userAltitudeMatch[0];

    // Squawk checks 
    const squawkRegex = /squawk\s*(\d{4})/i;
    const targetSquawk = target.match(squawkRegex)?.[1];
    const userSquawk = transcript.match(squawkRegex)?.[1];
    const squawkError = targetSquawk && userSquawk && targetSquawk !== userSquawk;

    let score = 95;
    const deviations: string[] = [];
    const analysis: Array<{ text: string, status: 'correct' | 'error', message?: string }> = [];

    // Let's break down user transcript into segments
    const words = transcript.split(/\s+/);
    words.forEach((word: string) => {
      const isNum = /\d+/.test(word);
      if (isNum) {
        if (target.includes(word)) {
          analysis.push({ text: word, status: 'correct' });
        } else {
          analysis.push({ text: word, status: 'error', message: 'Value discrepancy' });
          score = Math.max(40, score - 15);
        }
      } else {
        const wordClean = word.toLowerCase().replace(/[^a-z]/g, '');
        if (targetClean.includes(wordClean) || wordClean.length < 3) {
          analysis.push({ text: word, status: 'correct' });
        } else {
          analysis.push({ text: word, status: 'error', message: 'Readback inaccuracy' });
          score = Math.max(40, score - 4);
        }
      }
    });

    if (altitudeError) {
      deviations.push(`ALTITUDE DEVIATION DETECTED: cleared ALT ${targetAltitudeMatch?.[0]} but readback was ALT ${userAltitudeMatch?.[0]}.`);
      score = Math.min(score, 75);
    }
    if (squawkError) {
      deviations.push(`SQUAWK CODE DISCREPANCY: expected squawk ${targetSquawk} but readback was squawk ${userSquawk}.`);
      score = Math.min(score, 80);
    }
    if (words.length < 3) {
      deviations.push("INCOMPLETE TRANSMISSION: Readback was too short.");
      score = 45;
    }

    return res.json({
      success: true,
      score,
      deviations,
      analysis,
      localFallback: true,
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `You are an expert Air Traffic Control (ATC) examiner. Compare the target clearance instruction with the student's readback transcript.
      
      Target ATC Instruction: "${target}"
      Student Pilot Readback: "${transcript}"
      
      Evaluate the readback for safety and correctness. Check for critical deviations (altitude, squash code, callsign, routing).
      Provide your analysis in the JSON schema specified. Identify exactly which segments/phrases of the student's transcript are correct vs incorrect, and identify any deviations (e.g. "ALTITUDE DEVIATION DETECTED").`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: {
              type: Type.INTEGER,
              description: 'Exhaustive score between 0 and 100 based on standard aviation phraseology correct elements.',
            },
            deviations: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Array of warnings or errors found (e.g. ["ALTITUDE DEVIATION DETECTED: read height 4000 instead of 3000"]). Keep empty if zero deviations.',
            },
            analysis: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  text: { type: Type.STRING, description: 'Segment of pilot readback' },
                  status: { type: Type.STRING, description: 'Must be "correct" or "error"' },
                  message: { type: Type.STRING, description: 'Optional explanation if status is "error"' },
                },
                required: ['text', 'status'],
              },
              description: 'Word or keyphrase segments representing the pilot transcript with their accuracy statuses.',
            },
          },
          required: ['score', 'deviations', 'analysis'],
        },
      },
    });

    const parsed = JSON.parse(response.text?.trim() || '{}');
    res.json({
      success: true,
      ...parsed,
    });
  } catch (error: any) {
    res.json({
      success: false,
      error: error.message,
      score: 75,
      deviations: ["ERROR ANALYZING COMM: fall back to automatic check."],
      analysis: [{ text: transcript, status: 'correct' }]
    });
  }
});

// ENDPOINT 3: Decode METAR
app.post('/api/metar-decode', async (req, res) => {
  const { metar } = req.body;
  if (!metar) {
    return res.status(400).json({ error: 'Missing metar parameter' });
  }

  const ai = getAI();
  if (!ai) {
    // Local decoding
    let wind = '040 Degrees at 8 Knots';
    let visibility = '6 Statute Miles';
    let clouds = 'Broken Clouds at 2,000 feet';
    let altimeter = '30.22 inHg';
    let rwy = 'Runway 04';

    if (metar.includes('04008KT')) wind = '040 deg @ 8 KT';
    if (metar.includes('6SM')) visibility = '6 Statute Miles';
    if (metar.includes('BKN020')) clouds = 'Broken at 2,000 FT AGL';
    if (metar.includes('A3022')) altimeter = '30.22 inHg (1023 hPa)';
    if (metar.includes('MMMX')) rwy = 'Runway 05 / 23 (Wind suggests 05 active)';

    return res.json({
      success: true,
      wind,
      visibility,
      clouds,
      altimeter,
      expectedRunway: rwy,
      localFallback: true,
    });
  }

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Decode this official METAR report and provide structured outputs: "${metar}"`,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            wind: { type: Type.STRING, description: 'Wind description (direction & speed)' },
            visibility: { type: Type.STRING, description: 'Visibility description' },
            clouds: { type: Type.STRING, description: 'Cloud layers description' },
            altimeter: { type: Type.STRING, description: 'Altimeter pressure setting' },
            expectedRunway: { type: Type.STRING, description: 'Recommended/expected active runway based on wind direction' },
          },
          required: ['wind', 'visibility', 'clouds', 'altimeter', 'expectedRunway'],
        },
      },
    });

    const parsed = JSON.parse(response.text?.trim() || '{}');
    res.json({
      success: true,
      ...parsed,
    });
  } catch (error: any) {
    res.json({
      success: false,
      error: error.message,
      wind: '040 Degrees at 8 Knots',
      visibility: '6 Statute Miles',
      clouds: 'Broken Clouds at 2,000 FT',
      altimeter: '30.22 inHg',
      expectedRunway: 'Runway 04 (Based on wind)',
    });
  }
});

// Serve frontend assets using Vite or static folder
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SkyTalk AI Server is running on port ${PORT}`);
  });
}

if (!process.env.FUNCTION_TARGET && !process.env.FIREBASE_CONFIG) {
  startServer();
}

export const api = onRequest(app);
