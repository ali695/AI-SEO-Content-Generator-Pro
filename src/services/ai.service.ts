



import { Injectable, inject, signal, effect, Injector, runInInjectionContext } from '@angular/core';
import { GoogleGenAI, GenerateContentResponse, Content, Type, Chat } from "@google/genai";
import { LogService } from './log.service';
import { KeywordResult } from '../components/keyword-studio.component';
import { ImageService } from './image.service';
import { SettingsService } from './settings.service';
import { AgentContext } from './ai-agent.service';
import { ApiService } from './api.service';

export interface PageGenerationResult {
  preview: string;
  raw: string; // HTML content
  json: string; // Full JSON response from AI
  parsedJson: any; // Parsed JSON object
}

export interface ImageGenerationResult {
  id: string;
  url: string; // base64 data URL
  alt: string;
}

export interface BlogIdea {
  title: string;
  keywords: string;
}

export interface Message {
  author: 'user' | 'bot';
  text: string;
  action?: 'navigateToApiSettings';
}

const CHAT_HISTORY_STORAGE_KEY = 'ai-page-gen-pro-chat-history';


@Injectable({
  providedIn: 'root',
})
export class AiService {
  private logService = inject(LogService);
  private imageService = inject(ImageService);
  private settingsService = inject(SettingsService);
  private apiService = inject(ApiService);
  private injector = inject(Injector);

  private ai = signal<GoogleGenAI | null>(null);
  private chat = signal<Chat | null>(null);
  chatHistory = signal<Message[]>([]);

  // State for passing keywords from Studio to Generators
  sharedKeywords = signal<string[]>([]);

  constructor() {
     this.loadChatHistory();
    runInInjectionContext(this.injector, () => {
      effect(() => {
        const geminiConfig = this.apiService.apiConfigs()['gemini'];
        const userApiKey = geminiConfig?.key;

        // Use the user-provided key if it exists, otherwise fall back to the environment variable.
        const apiKey = userApiKey || (process.env.API_KEY as string | undefined);

        if (apiKey) {
          try {
            const geminiAi = new GoogleGenAI({apiKey});
            this.ai.set(geminiAi);
            
            const historyForSdk = this.chatHistory()
                .filter(m => (m.author === 'user') || (m.author === 'bot' && !m.action))
                .map(m => ({
                    role: m.author === 'user' ? 'user' : 'model',
                    parts: [{ text: m.text }]
                })) as Content[];

            const newChat = geminiAi.chats.create({
                model: 'gemini-2.5-flash',
                history: historyForSdk,
                config: {
                  systemInstruction: "You are a helpful AI assistant for a content generation SaaS application called AI Page Generator Pro. Be concise and helpful.",
                }
            });
            this.chat.set(newChat);
          } catch (e) {
            console.error("Failed to initialize GoogleGenAI:", e);
            this.ai.set(null);
            this.chat.set(null);
          }
        } else {
          this.ai.set(null);
          this.chat.set(null);
        }
      });
      
      effect(() => {
        this.saveChatHistory(this.chatHistory());
      });
    });
  }

  private loadChatHistory() {
    const stored = localStorage.getItem(CHAT_HISTORY_STORAGE_KEY);
    if (stored) {
      this.chatHistory.set(JSON.parse(stored));
    } else {
      this.chatHistory.set([
        { author: 'bot', text: "Hello! How can I help you today? I have context about the page you're on and can assist with your tasks." }
      ]);
    }
  }

  private saveChatHistory(messages: Message[]) {
    localStorage.setItem(CHAT_HISTORY_STORAGE_KEY, JSON.stringify(messages));
  }
  
  private getAiInstance(): GoogleGenAI {
    const aiInstance = this.ai();
    if (!aiInstance) {
      throw new Error('API_KEY_MISSING: Gemini API key is not configured in settings.');
    }
    return aiInstance;
  }


  private async resilientGeneration(prompt: string, useJson: boolean = true, retries: number = 2): Promise<any> {
    const ai = this.getAiInstance();
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          responseMimeType: useJson ? "application/json" : undefined,
        }
      });

      let textResponse = response.text.trim();
      if (useJson) {
        if (textResponse.startsWith('```json')) {
            textResponse = textResponse.slice(7, -3).trim();
        } else if (textResponse.startsWith('```')) {
            textResponse = textResponse.slice(3, -3).trim();
        }
        const parsed = JSON.parse(textResponse);
        if (typeof parsed !== 'object' || parsed === null) {
          throw new Error('Invalid JSON structure: not an object.');
        }
        return parsed;
      }
      return textResponse;
    } catch (e) {
      if (retries > 0) {
        console.warn(`Generation failed, retrying... (${retries} left)`);
        await new Promise(res => setTimeout(res, 500)); // wait before retrying
        return this.resilientGeneration(prompt, useJson, retries - 1);
      } else {
        console.error('Generation failed after multiple retries.', e);
        throw new Error('AI generation failed after multiple retries. Please check the console for details.');
      }
    }
  }

  async generatePage(settings: any): Promise<PageGenerationResult> {
    const {
      generationMode,
      services,
      cities,
      customKeywords,
      products,
      blogTopic,
      textLength,
      contentTone,
      promptOverride
    } = settings;

    const country = this.settingsService.country();
    const language = this.settingsService.language();
    const wordCount = 900 + Math.floor((textLength / 100) * 600);

    let topic = '';
    let schemaType = 'WebPage';

    switch (generationMode) {
        case 'city-service':
            topic = `${services} in ${cities}`;
            schemaType = 'LocalBusiness';
            break;
        case 'service-pages':
            topic = services;
            schemaType = 'Service';
            break;
        case 'keywords':
            topic = customKeywords?.split('\n')[0] || 'Keyword-based Article';
            schemaType = 'Article';
            break;
        case 'product':
            topic = products?.split(':')[0] || 'Product Page';
            schemaType = 'Product';
            break;
        case 'blog':
            topic = blogTopic;
            schemaType = 'BlogPosting';
            break;
        default:
            topic = 'General Content Page';
            schemaType = 'WebPage';
    }

    const slug = topic.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

    const prompt = promptOverride || `
      You are an expert SEO content writer. Your task is to generate a complete, high-quality, human-like page of at least ${wordCount} words.
      The output must be a single, valid JSON object with the keys: "content_html", "meta_title", "meta_description", "slug", and "schema_json". No markdown formatting.

      **Page Details:**
      - **Topic:** ${topic}
      - **Country for context and examples:** ${country.name}
      - **Language:** ${language}
      - **Tone:** ${contentTone}

      **Instructions for JSON values:**
      - **content_html**: Write at least ${wordCount} words. Structure with one <h1>, multiple <h2> and <h3> tags, paragraphs, and lists. The content must be natural, engaging, and undetectable as AI-written.
      - **meta_title**: A compelling, SEO-optimized title, 50-60 characters long.
      - **meta_description**: An enticing, SEO-optimized description, 120-155 characters long.
      - **slug**: The value must be exactly: "${slug}".
      - **schema_json**: A valid ${schemaType} JSON-LD schema object relevant to the topic.

      Generate the complete JSON object now.
    `;
    
    const startTime = Date.now();
    const fullResult = await this.resilientGeneration(prompt, true);
    const endTime = Date.now();
    
    this.logService.addLog({ provider: 'gemini', topic: topic, mode: generationMode, responseTime: `${endTime - startTime}ms` });

    const preview = `<div class="prose dark:prose-invert max-w-none">${fullResult.content_html}</div>`;

    return {
      preview: preview,
      raw: fullResult.content_html,
      json: JSON.stringify(fullResult, null, 2),
      parsedJson: fullResult,
    };
  }

  async generateProductDescription(productInfo: {name: string, features: string, tone: string}): Promise<string> {
    const prompt = `
      You are a world-class e-commerce copywriter specializing in conversion-driven product descriptions.
      Your task is to generate a compelling, SEO-optimized product description in HTML format.

      **Product Details:**
      - **Product Name:** ${productInfo.name}
      - **Key Features:** ${productInfo.features}
      - **Tone:** ${productInfo.tone}

      **Instructions:**
      - Start with a strong, attention-grabbing opening paragraph.
      - Create an H2 heading titled "Key Features".
      - Write the key features as an unordered list (<ul>) with each feature as a list item (<li>).
      - Add a concluding paragraph that encourages the user to purchase.
      - The total word count should be between 150 and 250 words.
      - The output should be only the raw HTML content, without any surrounding markdown or other text.
    `;
    return this.resilientGeneration(prompt, false);
  }

  async generateMetaFields(topic: string): Promise<{meta_title: string; meta_description: string}> {
    const prompt = `
        You are an SEO expert. Based on the topic "${topic}", generate a compelling meta title and meta description.
        The output must be a single, valid JSON object with the keys: "meta_title" and "meta_description".
        - **meta_title**: 50-60 characters long.
        - **meta_description**: 120-155 characters long.
    `;
    return this.resilientGeneration(prompt, true);
  }

  async analyzeKeywords(seedKeyword: string): Promise<KeywordResult[]> {
     const ai = this.getAiInstance();
     const country = this.settingsService.country();
     const language = this.settingsService.language();
     const prompt = `
      You are a world-class SEO keyword strategist. Your task is to analyze the Google SERP for a seed keyword in a specific country and generate a list of relevant keywords.
      The output must be a single JSON object containing a single key "keywords", which is an array of 30-50 keyword objects. Do not include markdown.

      **Analysis Details:**
      - **Seed Keyword:** "${seedKeyword}"
      - **Country for Search:** ${country.name} (${country.code})
      - **Language:** ${language}

      **Instructions:**
      1. Use your Google Search tool to analyze the top-ranking results for the seed keyword, targeting the specified country.
      2. Analyze the SERP to understand search intent, common themes, related queries, "People Also Ask" questions, and LSI terms.
      3. Generate a list of 30-50 relevant keywords based on your analysis, including variations, long-tail keywords, and questions.
      4. For each keyword, provide the following information in a JSON object:
         - **keyword**: The keyword phrase itself.
         - **volume**: An *estimated* monthly search volume based on SERP competition and topic popularity (provide a reasonable integer, e.g., 1600, 900, 750). Do not use ranges; provide a single number.
         - **difficulty**: A heuristic difficulty score from 0-100, representing how hard it is to rank for (e.g., 32, 28, 25).
         - **intent**: The likely search intent ('Informational', 'Commercial', 'Transactional', 'Navigational').
         - **language**: The language of the keyword ("${language}").
         - **cluster**: A semantic group this keyword belongs to (e.g., "Vegan Options", "Brunch Locations", "Cat Health Issues"). All keywords must be assigned to a cluster.

      Generate the JSON object now.
    `;

    const response = await ai.models.generateContent({
       model: "gemini-2.5-flash",
       contents: prompt,
       config: {
         tools: [{googleSearch: {}}],
       },
    });

    let jsonString = response.text.trim();
    if (jsonString.startsWith('```json')) {
      jsonString = jsonString.slice(7, -3).trim();
    } else if (jsonString.startsWith('```')) {
      jsonString = jsonString.slice(3, -3).trim();
    }

    const jsonResult = JSON.parse(jsonString);
    return jsonResult.keywords || [];
  }

  async generateKeywordStrategy(seedKeyword: string): Promise<any> {
    const country = this.settingsService.country();
    const prompt = `
      You are an expert content strategist. Create a content strategy plan based on the seed keyword "${seedKeyword}" for the country "${country.name}".
      The output must be a single JSON object. It should contain a key "clusters", which is an array of content cluster objects.
      Each cluster object should have:
      - "clusterName": The name of the semantic topic cluster.
      - "overallDifficulty": A score from 0-100.
      - "totalEstimatedVolume": A number.
      - "contentIdeas": An array of objects, where each object has:
        - "suggestedTitle": A compelling title for a piece of content.
        - "pageType": The suggested page type (e.g., "Blog Post", "Landing Page", "Product Page").
        - "primaryKeyword": The main keyword for this content piece.
      
      Generate at least 3-5 clusters, each with 3-5 content ideas.
    `;
    return this.resilientGeneration(prompt);
  }

  async generateLsiKeywords(seedKeyword: string): Promise<string[]> {
    const prompt = `Generate a list of 20 Latent Semantic Indexing (LSI) keywords related to "${seedKeyword}". Return a simple JSON array of strings.`;
    const result = await this.resilientGeneration(prompt);
    return result.keywords || result;
  }

  async generateLongTailKeywords(seedKeyword: string): Promise<string[]> {
      const prompt = `Generate a list of 20 long-tail keyword variations for "${seedKeyword}". Focus on questions, comparisons, and specific user needs. Return a simple JSON array of strings.`;
      const result = await this.resilientGeneration(prompt);
      return result.keywords || result;
  }

   async generateQaKeywords(seedKeyword: string): Promise<string[]> {
      const prompt = `Generate a list of 20 question-based keywords (who, what, when, where, why, how) for the topic "${seedKeyword}". Return a simple JSON array of strings.`;
      const result = await this.resilientGeneration(prompt);
      return result.questions || result;
  }

   async generateShortTailClusters(seedKeyword: string): Promise<string[]> {
      const prompt = `Generate a list of 10-15 short-tail (1-2 word) topic clusters related to the main topic "${seedKeyword}". Return a simple JSON array of strings.`;
      const result = await this.resilientGeneration(prompt);
      return result.clusters || result;
  }

  async generateImage(prompt: string, style: string, orientation: string): Promise<ImageGenerationResult[]> {
    const ai = this.getAiInstance();
    try {
        const fullPrompt = `${prompt}, ${style} style`;
        const aspectRatioMap: {[key: string]: "1:1" | "16:9" | "9:16"} = {
            square: '1:1',
            landscape: '16:9',
            portrait: '9:16'
        };
        
        const response = await ai.models.generateImages({
            model: 'imagen-4.0-generate-001',
            prompt: fullPrompt,
            config: {
              numberOfImages: 1,
              outputMimeType: 'image/jpeg',
              aspectRatio: aspectRatioMap[orientation] || '1:1',
            },
        });

        return response.generatedImages.map((img, i) => ({
            id: `ai_${Date.now()}_${i}`,
            url: `data:image/jpeg;base64,${img.image.imageBytes}`,
            alt: fullPrompt
        }));
    } catch (error) {
        console.error("AI Image generation failed, falling back to stock images.", error);
        const stockImages = await this.imageService.searchImages(prompt, 'unsplash');
        return stockImages.map(img => ({...img, url: img.url.replace('/500/500', '/800/800')})); // request larger images for fallback
    }
  }

  async generateBlogIdeas(mainTopic: string): Promise<BlogIdea[]> {
    const prompt = `Generate 5 unique and compelling blog post titles based on the topic: "${mainTopic}". For each title, provide a short list of relevant keywords. Return a JSON array of objects, where each object has "title" and "keywords" keys.`;
    const result = await this.resilientGeneration(prompt, true);
    return result.ideas || result;
  }

  async generateBlogOutline(idea: BlogIdea): Promise<string> {
    const prompt = `Create a detailed, SEO-optimized blog post outline in Markdown format for the title: "${idea.title}". Include a main heading (#), several subheadings (##), and nested points (###). The outline should structure a comprehensive article.`;
    return this.resilientGeneration(prompt, false);
  }

  async autofillSchema(topic: string, type: string): Promise<any> {
    const prompt = `
      Based on the topic "${topic}" and schema type "${type}", generate a JSON object with realistic, high-quality example values for the key fields of that schema. For example, for a LocalBusiness, provide a name, address, and phone. For a Product, provide a name, brand, sku, and price. Only return the JSON object with the field values.
    `;
    return this.resilientGeneration(prompt, true);
  }

  async getAgentResponse(context: AgentContext, message: string, agentType: string): Promise<void> {
    this.chatHistory.update(h => [...h, { author: 'user', text: message }]);
    
    const chatInstance = this.chat();
    if (!chatInstance) {
        const errorMsg: Message = { 
            author: 'bot', 
            text: "It seems the Gemini API key is missing or invalid. Please configure it in the API Settings.",
            action: 'navigateToApiSettings'
        };
        this.chatHistory.update(h => [...h, errorMsg]);
        return;
    }
    
    const augmentedMessage = `
My current context is: 
- Page: "${context.page}"
- Active Agent: "${agentType}"

My request is: "${message}"
    `;

    try {
      const response = await chatInstance.sendMessage({ message: augmentedMessage });
      const botMessage: Message = { author: 'bot', text: response.text };
      this.chatHistory.update(h => [...h, botMessage]);
    } catch (e) {
        console.error('Gemini chat error:', e);
        const errorMessage: Message = { author: 'bot', text: "Sorry, I encountered an error. Please try again." };
        this.chatHistory.update(h => [...h, errorMessage]);
    }
  }
}