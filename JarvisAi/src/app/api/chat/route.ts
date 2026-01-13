import { NextRequest, NextResponse } from "next/server";
import OpenAI from "openai";
import { generateText } from "ai";
import { openai } from "@ai-sdk/openai";  // Change to xai if using Grok

const openaiClient = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();
    const lastMessage = messages[messages.length - 1].content.toLowerCase();

    // Image Generation
    if (lastMessage.includes("image") || lastMessage.includes("picture") || lastMessage.includes("draw")) {
      const prompt = lastMessage.replace(/^(generate|create|make|draw).*?(image|picture|art)/i, "").trim();
      const imageResponse = await openaiClient.images.generate({
        model: "dall-e-3",
        prompt: prompt || "futuristic jarvis ai assistant",
        n: 1,
        size: "1024x1024",
        quality: "standard",
      });
      const imageUrl = imageResponse.data[0].url!;
      return NextResponse.json({ 
        response: `Image generated successfully! Prompt: "${prompt}"`, 
        imageUrl 
      });
    }

    // Chat / Code Generation
    const { text } = await generateText({
      model: openai("gpt-4o-mini"),  // Or openai("gpt-4o") for better quality
      messages: [
        {
          role: "system",
          content: "You are JARVIS, a helpful, witty AI assistant like Iron Man's. Be concise, creative, and prefix responses with 'Jarvis: '. Generate code in full, executable blocks. For images, respond briefly as backend handles it."
        },
        ...messages,
      ],
    });

    return NextResponse.json({ response: text });
  } catch (error) {
    console.error("API Error:", error);
    return NextResponse.json({ 
      response: "Jarvis: Apologies, an error occurred. Ensure your OpenAI key is set and try again.",
      error: true 
    }, { status: 500 });
  }
}
