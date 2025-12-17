import { GoogleGenAI } from "@google/genai";
import { FeatureGroup } from '../types';

let genAI: GoogleGenAI | null = null;

if (process.env.API_KEY) {
  genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
}

export const analyzeProjectStatus = async (features: FeatureGroup[]): Promise<string> => {
  if (!genAI) {
    return "API Key not configured. Unable to perform AI analysis.";
  }

  // Simplify structure for token efficiency
  const dataContext = features.map(f => ({
    feature: f.name,
    subfeatures: f.subfeatures.map(s => ({
        name: s.name,
        items: s.items.map(i => ({
            item: i.item,
            status: i.overallStatus,
            remarks: i.remarks
        }))
    }))
  }));

  const prompt = `
    You are a Senior Technical Project Manager. Analyze the following feature tracking data (organized by Feature > Subfeature > Items) and provide a concise Executive Summary.
    
    The summary should include:
    1. Overall Project Completion % (approximate).
    2. Breakdown by Feature (which features are lagging?).
    3. Key Risks & Blockers (highlight specific blocked items).
    4. Recommended Actions.

    Keep the tone professional and direct. Do not use markdown headers larger than H3.
    
    Data:
    ${JSON.stringify(dataContext)}
  `;

  try {
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
    const response = await model.generateContent({
      contents: [{ role: 'user', parts: [{ text: prompt }] }],
      config: {
        systemInstruction: "You are a helpful and precise project management assistant."
      }
    });
    
    return response.text || "No analysis generated.";
  } catch (error) {
    console.error("Gemini analysis failed:", error);
    return "Failed to generate analysis. Please try again later.";
  }
};

export const generateSampleData = async (): Promise<FeatureGroup[]> => {
    if (!genAI) {
      throw new Error("API Key missing");
    }

    const prompt = `
      Generate a JSON structure for a software project tracker.
      Return an ARRAY of Feature Group objects.
      
      Schema:
      [
        {
          "name": "Feature Name (e.g. Authentication)",
          "subfeatures": [
             {
               "name": "Subfeature Name (e.g. Login)",
               "items": [
                   {
                     "item": "Description of functionality",
                     "overallStatus": "Not Started",
                     "devStatus": "Not Started",
                     "testStatus": "Not Started",
                     "qaStatus": "Not Started",
                     "prodStatus": "Not Started",
                     "remarks": "short note"
                   }
               ]
             }
          ]
        }
      ]
      
      Generate 2 distinct high-level Features.
      Each Feature should have 2 Subfeatures.
      Each Subfeature should have 2 items.
      Context: E-commerce App.
      Only return the raw JSON.
    `;

    try {
      const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });
      const response = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        config: {
           responseMimeType: "application/json"
        }
      });
      
      // Sanitize the output to remove potential markdown code blocks
      let text = response.text || "[]";
      text = text.replace(/```json/g, '').replace(/```/g, '').trim();
      
      const rawData = JSON.parse(text);
      
      if (!Array.isArray(rawData)) return [];

      // Hydrate with IDs
      return rawData.map((f: any) => ({
        id: crypto.randomUUID(),
        name: f.name || "New Feature",
        subfeatures: (f.subfeatures || []).map((s: any) => ({
            id: crypto.randomUUID(),
            name: s.name || "New Subfeature",
            items: (s.items || []).map((i: any) => ({
                ...i,
                id: crypto.randomUUID()
            }))
        }))
      }));

    } catch (error) {
      console.error("Gemini generation failed:", error);
      return [];
    }
}