// This is our most advanced agent yet! It's like having a real AI brain
// that can understand, translate, and even think about conversations.
// It's powered by Cloudflare's amazing AI models!
class AIIntegratedAgent {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.conversationHistory = [];
    // These are the AI models we can use - each one is like a different superpower!
    this.aiModels = {
      textGeneration: '@cf/meta/llama-2-7b-chat-int8',  // This one can write and think
      textEmbedding: '@cf/baai/bge-base-en-v1.5',       // This one understands meaning
      translation: '@cf/meta/m2m100-1.2b'               // This one speaks many languages
    };
  }

  // When our AI agent wakes up, it needs to remember all its conversations
  async initialize() {
    const savedState = await this.state.storage.get("agentState");
    if (savedState) {
      this.conversationHistory = savedState.conversationHistory || [];
      console.log(`🤖 AI Agent woke up! Remembered ${this.conversationHistory.length} conversations!`);
    }
  }

  // Save our memories so we don't forget them
  async setState(newState) {
    await this.state.storage.put("agentState", newState);
  }

  // This is where the magic happens - our agent actually thinks and responds!
  // It's like having a real conversation with an AI that understands context
  async generateAIResponse(message, context = {}) {
    try {
      // First, let's tell our AI who it is and how to behave
      const systemPrompt = `You are a helpful AI assistant running on Cloudflare's global network. 
      You can help users with various tasks, answer questions, and provide intelligent responses.
      Be helpful, accurate, and concise in your responses.`;

      // We want our AI to remember what we've been talking about
      const conversationContext = this.conversationHistory
        .slice(-5) // Just the last 5 messages to keep it focused
        .map(msg => `${msg.role}: ${msg.content}`)
        .join('\n');

      // Now let's ask our AI to think about this
      const response = await this.env.AI.run(this.aiModels.textGeneration, {
        messages: [
          {
            role: "system",
            content: systemPrompt
          },
          {
            role: "user", 
            content: `${conversationContext}\n\nUser: ${message}`
          }
        ],
        max_tokens: 500,
        temperature: 0.7  // This makes responses more creative (0.0 = very focused, 1.0 = very creative)
      });

      return response.response || "Oops, I'm having trouble thinking right now. Can you try again?";
    } catch (error) {
      console.error('AI generation error:', error);
      return "I'm experiencing some technical difficulties. Please try again! 😅";
    }
  }

  // Generate embeddings for semantic search
  async generateEmbedding(text) {
    try {
      const response = await this.env.AI.run(this.aiModels.textEmbedding, {
        text: text
      });
      return response.data[0];
    } catch (error) {
      console.error('Embedding generation error:', error);
      return null;
    }
  }

  // Translate text using AI
  async translateText(text, targetLanguage = 'en') {
    try {
      const response = await this.env.AI.run(this.aiModels.translation, {
        text: text,
        target_lang: targetLanguage,
        source_lang: 'auto'
      });
      return response.translated_text;
    } catch (error) {
      console.error('Translation error:', error);
      return text; // Return original text if translation fails
    }
  }

  // Process message with AI integration
  async processMessage(message, context = {}) {
    // Add user message to history
    this.conversationHistory.push({
      role: 'user',
      content: message,
      timestamp: Date.now(),
      context
    });

    // Generate AI response
    const aiResponse = await this.generateAIResponse(message, context);

    // Add AI response to history
    this.conversationHistory.push({
      role: 'assistant',
      content: aiResponse,
      timestamp: Date.now()
    });

    // Persist conversation history
    await this.setState({ conversationHistory: this.conversationHistory });

    return aiResponse;
  }

  // Semantic search in conversation history
  async searchConversation(query, limit = 5) {
    try {
      const queryEmbedding = await this.generateEmbedding(query);
      if (!queryEmbedding) return [];

      // In a real implementation, you would store embeddings and do vector similarity search
      // For now, we'll do a simple text search
      const results = this.conversationHistory
        .filter(msg => msg.role === 'user' && 
          msg.content.toLowerCase().includes(query.toLowerCase()))
        .slice(-limit)
        .map(msg => ({
          content: msg.content,
          timestamp: msg.timestamp,
          relevance: 0.8 // Placeholder relevance score
        }));

      return results;
    } catch (error) {
      console.error('Search error:', error);
      return [];
    }
  }

  // Get conversation insights using AI
  async getConversationInsights() {
    try {
      const recentMessages = this.conversationHistory.slice(-10);
      const conversationText = recentMessages
        .map(msg => `${msg.role}: ${msg.content}`)
        .join('\n');

      const insightsPrompt = `Analyze this conversation and provide insights about:
      1. Main topics discussed
      2. User's interests or concerns
      3. Suggested follow-up actions
      4. Overall conversation sentiment

      Conversation:
      ${conversationText}

      Provide a brief analysis:`;

      const response = await this.env.AI.run(this.aiModels.textGeneration, {
        messages: [
          {
            role: "system",
            content: "You are an AI analyst that provides insights about conversations. Be concise and helpful."
          },
          {
            role: "user",
            content: insightsPrompt
          }
        ],
        max_tokens: 300,
        temperature: 0.5
      });

      return response.response || "Unable to generate insights at this time.";
    } catch (error) {
      console.error('Insights generation error:', error);
      return "Error generating insights.";
    }
  }

  // Handle multilingual conversations
  async processMultilingualMessage(message, detectedLanguage = 'auto') {
    // Translate to English for processing
    const englishMessage = detectedLanguage !== 'en' ? 
      await this.translateText(message, 'en') : message;

    // Process with AI
    const response = await this.processMessage(englishMessage);

    // Translate response back to original language if needed
    const finalResponse = detectedLanguage !== 'en' ? 
      await this.translateText(response, detectedLanguage) : response;

    return finalResponse;
  }

  // WebSocket handler for real-time AI interactions
  async handleWebSocketMessage(data, websocket) {
    try {
      const parsedData = JSON.parse(data);
      
      switch (parsedData.type) {
        case 'message':
          const response = await this.processMessage(parsedData.message, parsedData.context);
          websocket.send(JSON.stringify({
            type: 'response',
            content: response,
            timestamp: Date.now(),
            model: this.aiModels.textGeneration
          }));
          break;
          
        case 'search':
          const searchResults = await this.searchConversation(parsedData.query, parsedData.limit);
          websocket.send(JSON.stringify({
            type: 'search_results',
            results: searchResults,
            timestamp: Date.now()
          }));
          break;
          
        case 'insights':
          const insights = await this.getConversationInsights();
          websocket.send(JSON.stringify({
            type: 'insights',
            content: insights,
            timestamp: Date.now()
          }));
          break;
          
        case 'translate':
          const translation = await this.translateText(
            parsedData.text, 
            parsedData.targetLanguage
          );
          websocket.send(JSON.stringify({
            type: 'translation',
            original: parsedData.text,
            translated: translation,
            targetLanguage: parsedData.targetLanguage,
            timestamp: Date.now()
          }));
          break;
          
        default:
          websocket.send(JSON.stringify({
            type: 'error',
            message: 'Unknown message type',
            timestamp: Date.now()
          }));
      }
    } catch (error) {
      console.error('WebSocket error:', error);
      websocket.send(JSON.stringify({
        type: 'error',
        message: 'Error processing request',
        timestamp: Date.now()
      }));
    }
  }

  // Get agent capabilities
  getCapabilities() {
    return {
      aiModels: Object.keys(this.aiModels),
      features: [
        'Natural language processing',
        'Conversation memory',
        'Semantic search',
        'Text translation',
        'Conversation insights',
        'Multilingual support',
        'Real-time responses'
      ],
      conversationLength: this.conversationHistory.length,
      lastActivity: this.conversationHistory.length > 0 ? 
        this.conversationHistory[this.conversationHistory.length - 1].timestamp : null
    };
  }
}

export { AIIntegratedAgent };
