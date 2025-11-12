import { GoogleGenAI, Type } from "@google/genai";
import type { Contractor } from "../types";

// The API key is injected by Vite. Using import.meta.env for Vite environment variables.
const API_KEY = import.meta.env.VITE_API_KEY as string;

if (!API_KEY) {
    throw new Error("VITE_API_KEY is not defined in environment variables");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const responseSchema = {
    type: Type.OBJECT,
    properties: {
        companyName: {
            type: Type.STRING,
            description: "The name of the contractor company."
        },
        naicsCodes: {
            type: Type.ARRAY,
            items: {
                type: Type.STRING,
                description: "A 6-digit NAICS code."
            },
            description: "A list of all 6-digit NAICS codes mentioned."
        },
        certifications: {
            type: Type.ARRAY,
            items: {
                type: Type.STRING,
                description: "A business certification like '8(a)', 'SDVOSB', 'WOSB', etc."
            },
            description: "A list of all business certifications found."
        },
        clearanceLevel: {
            type: Type.STRING,
            enum: ['None', 'Public Trust', 'Secret', 'Top Secret'],
            description: "The highest security clearance level mentioned. Should be one of: None, Public Trust, Secret, Top Secret."
        },
        keywords: {
            type: Type.ARRAY,
            items: {
                type: Type.STRING,
                description: "A technical keyword."
            },
            description: "A list of up to 20 key technical terms, services, and technologies like 'cloud', 'cybersecurity', 'agile', 'devops', 'data analytics'."
        },
        coreCapabilities: {
            type: Type.STRING,
            description: "A concise 2-4 sentence summary of the company's core capabilities and expertise based on the provided text."
        },
    },
    required: ["companyName", "naicsCodes", "certifications", "clearanceLevel", "keywords", "coreCapabilities"],
};


export const extractContractorData = async (images: string[], text: string): Promise<Contractor> => {
    const prompt = `
        You are an expert at analyzing government contractor capability statements.
        Analyze the following images of a contractor's capability statement document and extract the requested information in a structured JSON format.
        The document may contain text, logos, and complex layouts. Use the images as the primary source of truth.

        **Extraction Rules**:
        - **companyName**: Find the main company name, usually prominent in the header or footer.
        - **naicsCodes**: Locate all distinct 6-digit NAICS codes.
        - **certifications**: Identify all business certifications like "8(a)", "SDVOSB", "WOSB", "HUBZone".
        - **clearanceLevel**: Determine the highest security clearance mentioned. If "TS/SCI" is present, use "Top Secret". If "Secret" is mentioned, use "Secret". If "Public Trust" is found, use that. If none are specified, default to "None".
        - **keywords**: Extract up to 20 of the most important technical keywords, services, and technologies.
        - **coreCapabilities**: Write a concise 2-4 sentence summary of the company's primary services.

        If any information is missing, use reasonable defaults (e.g., empty arrays, "None").

        A preliminary OCR text extract is provided below for your reference.
        --- OCR TEXT REFERENCE ---
        ${text.substring(0, 20000)}
        ---
    `;

    const requestParts = [
        { text: prompt },
        ...images.map(imgData => ({
            inlineData: {
                mimeType: 'image/jpeg',
                data: imgData,
            }
        }))
    ];


    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { parts: requestParts },
            config: {
                responseMimeType: "application/json",
                responseSchema: responseSchema,
            },
        });

        let jsonText = response.text.trim();

        // The model can sometimes wrap the JSON in markdown. This strips it.
        const startIndex = jsonText.indexOf('{');
        const endIndex = jsonText.lastIndexOf('}');
        if (startIndex === -1 || endIndex === -1 || endIndex < startIndex) {
            throw new Error("Invalid JSON response: no valid object found.");
        }
        jsonText = jsonText.substring(startIndex, endIndex + 1);

        const parsedData = JSON.parse(jsonText);

        // Ensure data conforms to the Contractor type
        const validatedData: Contractor = {
            companyName: parsedData.companyName || 'Unknown',
            naicsCodes: parsedData.naicsCodes || [],
            certifications: parsedData.certifications || [],
            clearanceLevel: parsedData.clearanceLevel || 'None',
            keywords: parsedData.keywords || [],
            coreCapabilities: parsedData.coreCapabilities || 'Not available'
        };
        return validatedData;

    } catch (error) {
        console.error("Error calling Gemini API or parsing response:", error);
        throw new Error("Failed to extract data using Gemini. The API may be unavailable or the response was invalid.");
    }
};

/**
 * Generate a concise 50-character title from a description
 */
export const generateShortTitle = async (description: string): Promise<string> => {
    if (!description || description.trim().length === 0) {
        return "No description available";
    }

    const prompt = `
You are an expert at creating concise, clear titles for government procurement opportunities.

Given the following procurement description, create a SHORT title that captures the essence of what's being procured.

STRICT REQUIREMENTS:
- Maximum 50 characters (including spaces)
- Focus on the WHAT (what is being procured/purchased/rented)
- Use clear, professional language
- No special characters or formatting
- Return ONLY the title text, nothing else

DESCRIPTION:
${description.substring(0, 2000)}

Generate a 50-character max title:`;

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: { parts: [{ text: prompt }] },
        });

        let title = response.text.trim();

        // Remove any markdown or quotes
        title = title.replace(/^["']|["']$/g, '');
        title = title.replace(/^\*\*|\*\*$/g, '');

        // Ensure it's max 50 chars
        if (title.length > 50) {
            title = title.substring(0, 47) + '...';
        }

        return title || "Procurement Opportunity";

    } catch (error) {
        console.error("Error generating title:", error);
        // Fallback: create simple title from first words
        const words = description.trim().split(/\s+/);
        let fallback = words.slice(0, 8).join(' ');
        if (fallback.length > 50) {
            fallback = fallback.substring(0, 47) + '...';
        }
        return fallback || "Procurement Opportunity";
    }
};
