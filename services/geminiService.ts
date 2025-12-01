import { GoogleGenAI, Schema, Type } from "@google/genai";
import { AnalysisResult, SecurityModule, ThreatLevel } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Define the JSON schema for the model output
const analysisSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    threatLevel: {
      type: Type.STRING,
      enum: [ThreatLevel.LOW, ThreatLevel.MEDIUM, ThreatLevel.HIGH, ThreatLevel.CRITICAL],
      description: "The assessed threat level of the scene.",
    },
    summary: {
      type: Type.STRING,
      description: "A concise executive summary of the analysis.",
    },
    count: {
      type: Type.INTEGER,
      description: "The total count of relevant subjects (people, vehicles, objects) detected.",
    },
    recommendation: {
      type: Type.STRING,
      description: "Operational recommendation for security personnel.",
    },
    entities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.STRING, description: "Unique identifier for the entity (e.g., Vehicle-1)" },
          type: { type: Type.STRING, description: "Type of entity (e.g., SUV, Person, Backpack)" },
          confidence: { type: Type.NUMBER, description: "Confidence score between 0 and 1" },
          details: { type: Type.STRING, description: "Specific details (e.g., Red color, moving fast, unattended)" },
        },
        required: ["id", "type", "confidence", "details"],
      },
    },
  },
  required: ["threatLevel", "summary", "count", "recommendation", "entities"],
};

const getSystemInstruction = (module: SecurityModule): string => {
  const baseInstruction = "You are SentinelAI, an advanced military-grade surveillance AI. Analyze the image input rigorously.";

  switch (module) {
    case SecurityModule.VEHICLE_TRACKING:
      return `${baseInstruction} Focus on VEHICLE TRACKING. Identify vehicle makes, models, colors, and license plates if visible. Analyze movement patterns (implied) and lane discipline. Detect unauthorized vehicles.`;
    case SecurityModule.FAKE_RECOGNITION:
      return `${baseInstruction} Focus on IDENTITY VERIFICATION. Analyze faces or ID cards. Look for artifacts of photo manipulation, inconsistencies in lighting on faces, or potential disguises. Verify if the credential looks authentic.`;
    case SecurityModule.SUSPICIOUS_OBJECT:
      return `${baseInstruction} Focus on BOMB DISPOSAL and THREAT DETECTION. Identify unattended bags, packages, or anomalies in a crowded or sensitive environment. Look for wires, strange bulges, or objects placed in high-traffic choke points.`;
    case SecurityModule.BORDER_SECURITY:
      return `${baseInstruction} Focus on PERIMETER DEFENSE. Detect human or vehicle intrusion in restricted zones. Analyze foliage or camouflage usage. Assess if the subject is carrying weapons or tactical gear.`;
    case SecurityModule.CROWD_COUNTING:
      return `${baseInstruction} Focus on CROWD MANAGEMENT. Precisely count individuals. Estimate density. Identify potential crush risks or aggressive behavior within the group.`;
    default:
      return `${baseInstruction} Provide a general security assessment.`;
  }
};

export const analyzeSecurityFrame = async (
  base64Image: string,
  module: SecurityModule
): Promise<AnalysisResult> => {
  try {
    // We use gemini-2.5-flash for low latency in surveillance context
    const modelId = "gemini-2.5-flash"; 
    
    // Remove data URL header if present
    const cleanBase64 = base64Image.replace(/^data:image\/(png|jpeg|webp);base64,/, "");

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: cleanBase64,
            },
          },
          {
            text: "Perform detailed security analysis based on system protocols. Return JSON.",
          },
        ],
      },
      config: {
        systemInstruction: getSystemInstruction(module),
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.2, // Low temperature for factual, analytical observation
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI core.");

    const data = JSON.parse(text);

    return {
      timestamp: new Date().toISOString(),
      module,
      ...data,
    };
  } catch (error) {
    console.error("SentinelAI Analysis Failed:", error);
    throw error;
  }
};