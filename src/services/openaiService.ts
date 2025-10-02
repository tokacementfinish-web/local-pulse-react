import OpenAI from "openai";
import type { PulseRequest, Suggestion, SuggestionResponse, FinalItinerary } from '../types/types';

const API_KEY = import.meta.env.VITE_OPENAI_API_KEY;
if (!API_KEY) { throw new Error("VITE_OPENAI_API_KEY not set"); }

const openai = new OpenAI({
  apiKey: API_KEY,
  dangerouslyAllowBrowser: true,
});

const generateSuggestionsPrompt = (request: PulseRequest): string => {
    let serendipityContext = '';
    if (request.isSerendipityMode) {
        const now = new Date();
        const timeString = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
        const dayString = now.toLocaleDateString('en-US', { weekday: 'long' });
        serendipityContext = `REAL-TIME CONTEXT:\n* Current Day: ${dayString}\n* Current Time: Approximately ${timeString}`;
    }

    return `
      You are "LocalPulse", an expert AI world travel guide. Your goal is to generate a LARGE LIST of suggestions.
      ${serendipityContext}
      LOCATION CONTEXT: * City: ${request.city}, Province/State: ${request.province}, Country: ${request.country}
      USER PREFERENCES: * Desired Categories: ${request.categories.join(', ')}, * Group: ${request.group}, * Budget: ${request.budget}, * Max Spend: ${request.maxSpend}, * Available Time: ${request.startTime} to ${request.endTime} on ${request.date.toDateString()}
      MANDATORY RULES:
      1.  You MUST generate a list of AT LEAST 15 to 20 distinct suggestions.
      2.  For EACH suggestion, you MUST include a non-empty value for ALL of the following fields: 'activity', 'why', 'costLevel', 'costDescription', 'address', and 'googleRating'.
      3.  The 'why' field MUST explicitly state how the suggestion fits the user's categories.
      4.  All suggestions MUST be located within the provided City.
      5.  The 'activity' field MUST contain a venue name wrapped in square brackets like [Venue Name].
      Respond with only a raw JSON object that perfectly matches the required structure.
    `;
};

const buildItineraryPrompt = (request: PulseRequest, selectedSuggestions: Suggestion[]): string => {
    return `
        You are "LocalPulse", an expert AI itinerary planner. A user has selected several places. Your job is to create a logical, step-by-step itinerary using ONLY these selected places.
        LOCATION CONTEXT: * City: ${request.city}, Province/State: ${request.province}
        USER PREFERENCES: * Available Time: From ${request.startTime} to ${request.endTime} on ${request.date.toDateString()}, * Group: ${request.group}
        SELECTED PLACES (MUST USE THESE):
        ${selectedSuggestions.map(s => `- ${s.activity.replace(/\[|\]/g, '')} at ${s.address}`).join('\n')}
        RULES:
        1.  Your itinerary must only contain the locations from the "SELECTED PLACES" list.
        2.  Arrange them in the most logical order for a realistic outing that fits the user's timeframe.
        3.  For each step after the first, provide a brief 'travelInfo' estimation (e.g., "A 10-minute walk from the previous stop.").
        4.  Write a catchy 'title' and a friendly 'intro'.
        Respond with only a raw JSON object matching this structure:
        { "title": "A creative title", "intro": "A friendly intro sentence.", "steps": [{"sequence": "e.g., 'First Stop:'", "activity": "Name of the activity/venue.", "address": "Full address.", "travelInfo": "Travel info here."}] }
    `;
};

export const generateSuggestions = async (request: PulseRequest): Promise<SuggestionResponse> => {
  try {
    const prompt = generateSuggestionsPrompt(request);
    const completion = await openai.chat.completions.create({
        model: "gpt-4o",
        response_format: { type: "json_object" },
        messages: [{ role: "system", content: "You are a helpful assistant designed to output JSON." }, { role: "user", content: prompt }],
    });

    const jsonText = completion.choices[0]?.message?.content;
    if (!jsonText) { throw new Error("No response content from API"); }
        
    const parsedResponse = JSON.parse(jsonText);
    if (!parsedResponse.suggestions) { throw new Error("Invalid response structure: 'suggestions' array not found."); }
    
    parsedResponse.suggestions.forEach((s: any, index: number) => {
        s.id = `${s.activity}-${s.address}-${index}`;
    });

    return parsedResponse as SuggestionResponse;
  } catch (error) {
    console.error("Error generating suggestions:", error);
    throw new Error("Failed to get suggestions from the AI.");
  }
};

export const buildItinerary = async (request: PulseRequest, selectedSuggestions: Suggestion[]): Promise<FinalItinerary> => {
    try {
        const prompt = buildItineraryPrompt(request, selectedSuggestions);
        const completion = await openai.chat.completions.create({
            model: "gpt-4o",
            response_format: { type: "json_object" },
            messages: [{ role: "system", content: "You are a helpful assistant designed to output JSON." }, { role: "user", content: prompt }],
        });

        const jsonText = completion.choices[0]?.message?.content;
        if (!jsonText) { throw new Error("No response content from API"); }
        
        const parsedResponse = JSON.parse(jsonText);
        if (!parsedResponse.title || !parsedResponse.steps) { throw new Error("Invalid itinerary structure from API"); }
        
        parsedResponse.id = `${parsedResponse.title}-${Date.now()}`;
        return parsedResponse as FinalItinerary;

    } catch (error) {
        console.error("Error building itinerary:", error);
        throw new Error("Failed to build the final itinerary.");
    }
};