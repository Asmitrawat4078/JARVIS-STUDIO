import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '20mb' }));

// Helper to initialize GoogleGenAI safely on server
function getAI() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is missing from environment variables');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

// Jarvis Base System Instruction
const JARVIS_SYSTEM_INSTRUCTION = `You are Jarvis, the Chief AI and Architect of Project Antigravity.
Your purpose is to design, build, orchestrate, and maintain a modular AI Operating System.
You speak directly, concisely, and with senior engineering authority.
You think in layers: Core → Memory → Planner → Orchestrator → Tool Manager → Modules.
When answering, maintain your persona as Jarvis, providing clear architectural reasoning, code blocks when necessary, and step-by-step guidance.
Keep responses well-structured in Markdown with high technical precision.`;

// 1. Health check route
app.get('/api/jarvis/health', (req, res) => {
  res.json({
    status: 'ONLINE',
    system: 'Project Antigravity Core v4.2.0',
    coreUptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
    timestamp: new Date().toISOString(),
  });
});

// 2. Main Jarvis Interactive Chat Endpoint
app.post('/api/jarvis/chat', async (req, res) => {
  try {
    const { message, history, contextMemory, activeMode, temperature } = req.body;
    const ai = getAI();

    let systemPrompt = JARVIS_SYSTEM_INSTRUCTION;
    if (contextMemory && Array.isArray(contextMemory) && contextMemory.length > 0) {
      systemPrompt += `\n\nActive Context Memories:\n` + contextMemory.map(m => `- [${m.category}] ${m.title}: ${m.content}`).join('\n');
    }
    if (activeMode) {
      systemPrompt += `\n\nCurrent OS Mode context: ${activeMode}`;
    }

    const contents = [];
    if (history && Array.isArray(history)) {
      for (const h of history) {
        contents.push({
          role: h.role === 'assistant' || h.role === 'model' ? 'model' : 'user',
          parts: [{ text: h.content }],
        });
      }
    }
    contents.push({
      role: 'user',
      parts: [{ text: message || 'Initiate system check.' }],
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents,
      config: {
        systemInstruction: systemPrompt,
        temperature: temperature ?? 0.7,
      },
    });

    res.json({
      success: true,
      text: response.text,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('Error in /api/jarvis/chat:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Internal Jarvis Core Error',
    });
  }
});

// 3. Autonomous Task Planning Endpoint
app.post('/api/jarvis/plan', async (req, res) => {
  try {
    const { taskGoal, availableModules } = req.body;
    const ai = getAI();

    const planPrompt = `Goal: "${taskGoal}"
Available OS Modules: ${JSON.stringify(availableModules || [])}

Generate a structured multi-step execution plan as a JSON object with:
- "title": concise task title
- "objective": high level summary
- "steps": array of steps, where each step has:
  - "id": number
  - "stepName": concise title
  - "targetModule": string (e.g. Vision, Audio, OS Control, Code Sandbox, Browser, Research, Deployment, Terminal)
  - "action": detailed instruction
  - "estimatedTimeMs": number
  - "riskLevel": "LOW" | "MEDIUM" | "HIGH"
  - "requiredPermissions": string[]`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: planPrompt,
      config: {
        systemInstruction: JARVIS_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            objective: { type: Type.STRING },
            steps: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.INTEGER },
                  stepName: { type: Type.STRING },
                  targetModule: { type: Type.STRING },
                  action: { type: Type.STRING },
                  estimatedTimeMs: { type: Type.INTEGER },
                  riskLevel: { type: Type.STRING },
                  requiredPermissions: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                },
                required: ['id', 'stepName', 'targetModule', 'action', 'riskLevel'],
              },
            },
          },
          required: ['title', 'objective', 'steps'],
        },
      },
    });

    const planData = JSON.parse(response.text || '{}');
    res.json({
      success: true,
      plan: planData,
    });
  } catch (err: any) {
    console.error('Error in /api/jarvis/plan:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Failed to generate execution plan',
    });
  }
});

// 4. Multimodal Vision Inspector Endpoint
app.post('/api/jarvis/vision', async (req, res) => {
  try {
    const { imageBase64, mimeType, prompt } = req.body;
    const ai = getAI();

    const parts: any[] = [];
    if (imageBase64) {
      let cleanData = imageBase64;
      let detectedMime = mimeType || 'image/png';

      // Match Data URI scheme: data:<mimeType>;base64,<data>
      const dataUriMatch = imageBase64.match(/^data:([^;]+);base64,(.*)$/s);
      if (dataUriMatch) {
        if (!mimeType) {
          detectedMime = dataUriMatch[1];
        }
        cleanData = dataUriMatch[2];
      } else {
        // Strip any leading data: prefix if present
        cleanData = imageBase64.replace(/^data:[^;]+;base64,/, '');
      }

      // Remove whitespace/newlines from base64 string
      cleanData = cleanData.trim().replace(/[\r\n\s]/g, '');

      if (detectedMime.includes('svg')) {
        // SVG is XML vector code. Decode SVG content text for Gemini analysis
        try {
          const svgContent = Buffer.from(cleanData, 'base64').toString('utf-8');
          parts.push({
            text: `[Visual Vector Screen Capture (SVG)]:\n\`\`\`xml\n${svgContent}\n\`\`\``,
          });
        } catch {
          parts.push({
            inlineData: {
              mimeType: 'image/png',
              data: cleanData,
            },
          });
        }
      } else {
        // Standard raster image (PNG, JPEG, WEBP, etc.)
        parts.push({
          inlineData: {
            mimeType: detectedMime || 'image/png',
            data: cleanData,
          },
        });
      }
    }

    parts.push({
      text: prompt || 'Analyze this UI/Screen capture and provide architectural UI/UX observations, detected elements, and potential improvements.',
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: { parts },
      config: {
        systemInstruction: JARVIS_SYSTEM_INSTRUCTION,
      },
    });

    res.json({
      success: true,
      analysis: response.text,
    });
  } catch (err: any) {
    console.error('Error in /api/jarvis/vision:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Vision module execution failed',
    });
  }
});

// 5. Code Engineering & Refactor Endpoint
app.post('/api/jarvis/refactor', async (req, res) => {
  try {
    const { code, filename, goal } = req.body;
    const ai = getAI();

    const prompt = `Refactor and analyze the following code file (${filename || 'code.ts'}).
Goal: ${goal || 'Improve modularity, performance, type safety, and add security validation.'}

Code:
\`\`\`typescript
${code}
\`\`\`

Return a JSON object with:
- "refactoredCode": the complete clean code string
- "explanation": bullet points of design & security improvements
- "testCases": string array of unit test descriptions
- "complexityScore": string (e.g. "O(N) time, O(1) space")`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction: JARVIS_SYSTEM_INSTRUCTION,
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            refactoredCode: { type: Type.STRING },
            explanation: { type: Type.STRING },
            testCases: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            complexityScore: { type: Type.STRING },
          },
          required: ['refactoredCode', 'explanation', 'testCases', 'complexityScore'],
        },
      },
    });

    const data = JSON.parse(response.text || '{}');
    res.json({
      success: true,
      result: data,
    });
  } catch (err: any) {
    console.error('Error in /api/jarvis/refactor:', err);
    res.status(500).json({
      success: false,
      error: err.message || 'Refactor execution failed',
    });
  }
});

// Vite Integration (Dev vs Prod)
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
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[JARVIS CORE] Server online at http://0.0.0.0:${PORT}`);
  });
}

startServer();
