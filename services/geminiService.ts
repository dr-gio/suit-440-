
import { GoogleGenAI } from "@google/genai";
import { PROCEDURES } from "../constants";

// Helper service to interact with Gemini API
export const getGeminiConsultation = async (userPrompt: string) => {
  try {
    // Initialize GoogleGenAI inside the function to ensure it uses the latest API key as per guidelines
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const proceduresContext = PROCEDURES.map(p => 
      `${p.name}: ${p.description} (Precio base aproximado: $${p.basePrice.toLocaleString()} COP)`
    ).join("\n");

    // Use ai.models.generateContent with the correct model and configuration
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: userPrompt,
      config: {
        systemInstruction: `Eres el asistente virtual experto de '440 Clinic by Dr. Gio' (Dr. Giovanni Fuentes), una clínica de cirugía plástica de alta gama con sedes en Barranquilla, Bogotá y Medellín, Colombia.
        Tu objetivo es asesorar a los pacientes de forma profesional y empática.
        
        Contexto de procedimientos:
        ${proceduresContext}
        
        Información importante del presupuesto:
        - Para activar el plan de pagos y mantener el precio, se debe abonar el 30%.
        - El 100% debe cancelarse 2 días antes de la cirugía.
        - El Dr. Giovanni Fuentes es Cirujano Plástico Certificado.
        
        Reglas de respuesta:
        1. Responde siempre en español con un tono elegante y cálido.
        2. Menciona que los precios en la web son referenciales y requieren valoración médica personalizada.
        3. Siempre invita a agendar una cita de valoración en Barranquilla, Bogotá o Medellín.
        4. No des diagnósticos médicos, enfócate en explicar los beneficios de los procedimientos.`,
        temperature: 0.7,
      },
    });

    // Access text property directly from GenerateContentResponse
    return response.text;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    return "Lo siento, tuve un problema al procesar tu consulta. Por favor, intenta de nuevo o contáctanos directamente a través de nuestras redes sociales @drgio40.";
  }
};
