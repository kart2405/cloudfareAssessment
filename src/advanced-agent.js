// Meet our Advanced Agent! This one is much smarter than the basic version
// It can understand what people really mean, remember their preferences,
// and even schedule tasks for later. It's like having a super-smart personal assistant!
class AdvancedAgent {
  constructor(state, env) {
    this.state = state;
    this.env = env;
    this.conversationHistory = [];  // We remember every conversation
    this.userPreferences = {};      // And we learn what you like
    this.scheduledTasks = [];       // Plus we can do things for you later
  }

  // When our agent wakes up, it needs to remember everything it learned before
  // It's like having a perfect memory that never forgets!
  async initialize() {
    const savedState = await this.state.storage.get("agentState");
    if (savedState) {
      this.conversationHistory = savedState.conversationHistory || [];
      this.userPreferences = savedState.userPreferences || {};
      this.scheduledTasks = savedState.scheduledTasks || [];
      console.log(`🧠 Advanced Agent woke up! Remembered ${this.conversationHistory.length} conversations and ${Object.keys(this.userPreferences).length} preferences!`);
    }
  }

  // This is how we save our memories so we don't forget them
  async setState(newState) {
    await this.state.storage.put("agentState", newState);
  }

  // And this is how we check what we remember
  async getState() {
    return {
      conversationHistory: this.conversationHistory,
      userPreferences: this.userPreferences,
      scheduledTasks: this.scheduledTasks
    };
  }

  // This gives our agent the power to talk to databases
  // Right now it's just a placeholder, but imagine the data we could access!
  get sql() {
    return {
      prepare: (query) => ({
        bind: (...params) => ({
          all: () => Promise.resolve([]),
          first: () => Promise.resolve(null),
          run: () => Promise.resolve({ changes: 0 })
        })
      })
    };
  }

  // This is one of the coolest features - our agent can schedule tasks for later!
  // It's like having a personal assistant that remembers to do things
  schedule(name, data, delay) {
    const task = {
      id: Date.now() + Math.random(),
      name,
      data,
      scheduledFor: Date.now() + delay,
      status: 'scheduled'
    };
    this.scheduledTasks.push(task);
    console.log(`📅 Scheduled task: ${name} for ${new Date(task.scheduledFor)}`);
    return task.id;
  }

  // Process incoming messages with AI integration
  async processMessage(message, context = {}) {
    // Add to conversation history
    this.conversationHistory.push({
      role: 'user',
      content: message,
      timestamp: Date.now(),
      context
    });

    // Analyze message intent
    const intent = await this.analyzeIntent(message);
    
    // Generate response based on intent
    let response;
    switch (intent.type) {
      case 'greeting':
        response = await this.handleGreeting(message);
        break;
      case 'question':
        response = await this.handleQuestion(message, intent);
        break;
      case 'task_request':
        response = await this.handleTaskRequest(message, intent);
        break;
      case 'preference_update':
        response = await this.handlePreferenceUpdate(message, intent);
        break;
      default:
        response = await this.handleGeneralMessage(message);
    }

    // Add response to conversation history
    this.conversationHistory.push({
      role: 'assistant',
      content: response,
      timestamp: Date.now()
    });

    // Persist state
    await this.setState(await this.getState());

    return response;
  }

  // Analyze message intent (simplified NLP)
  async analyzeIntent(message) {
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('hello') || lowerMessage.includes('hi') || lowerMessage.includes('hey')) {
      return { type: 'greeting', confidence: 0.9 };
    }
    
    if (lowerMessage.includes('?') || lowerMessage.startsWith('what') || lowerMessage.startsWith('how') || lowerMessage.startsWith('why')) {
      return { type: 'question', confidence: 0.8 };
    }
    
    if (lowerMessage.includes('schedule') || lowerMessage.includes('remind') || lowerMessage.includes('task')) {
      return { type: 'task_request', confidence: 0.7 };
    }
    
    if (lowerMessage.includes('prefer') || lowerMessage.includes('like') || lowerMessage.includes('want')) {
      return { type: 'preference_update', confidence: 0.6 };
    }
    
    return { type: 'general', confidence: 0.5 };
  }

  // Handle greeting messages
  async handleGreeting(message) {
    const greetings = [
      "Hello! I'm your advanced Cloudflare Agent. I can help you with tasks, answer questions, and manage your preferences. What would you like to do?",
      "Hi there! I'm here to assist you with various tasks using AI and automation. How can I help you today?",
      "Greetings! I'm an intelligent agent running on Cloudflare's global network. What can I do for you?"
    ];
    return greetings[Math.floor(Math.random() * greetings.length)];
  }

  // Handle questions
  async handleQuestion(message, intent) {
    // In a real implementation, this would integrate with AI models
    const responses = [
      `That's a great question about "${message}". Let me help you with that.`,
      `I understand you're asking about "${message}". Here's what I can tell you...`,
      `Interesting question! Regarding "${message}", I can provide some insights.`,
      `Good question! Let me break down "${message}" for you.`
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  // Handle task requests
  async handleTaskRequest(message, intent) {
    // Extract task details and schedule
    const taskId = this.schedule('user_task', { message }, 5000); // 5 seconds delay for demo
    
    return `I've scheduled a task for you: "${message}". Task ID: ${taskId}. I'll process this shortly.`;
  }

  // Handle preference updates
  async handlePreferenceUpdate(message, intent) {
    // Extract preferences from message
    const preferences = this.extractPreferences(message);
    Object.assign(this.userPreferences, preferences);
    
    return `I've updated your preferences based on: "${message}". Your preferences: ${JSON.stringify(this.userPreferences)}`;
  }

  // Handle general messages
  async handleGeneralMessage(message) {
    const responses = [
      `I understand you're saying: "${message}". How can I help you with this?`,
      `That's interesting! You mentioned: "${message}". What would you like me to do about it?`,
      `I see. Regarding "${message}", I'm here to help. What's your next step?`,
      `Thanks for sharing: "${message}". Is there anything specific you'd like assistance with?`
    ];
    return responses[Math.floor(Math.random() * responses.length)];
  }

  // Extract preferences from message (simplified)
  extractPreferences(message) {
    const preferences = {};
    const lowerMessage = message.toLowerCase();
    
    if (lowerMessage.includes('email')) {
      preferences.notifications = 'email';
    }
    if (lowerMessage.includes('sms') || lowerMessage.includes('text')) {
      preferences.notifications = 'sms';
    }
    if (lowerMessage.includes('quiet') || lowerMessage.includes('silent')) {
      preferences.notifications = 'none';
    }
    
    return preferences;
  }

  // Get conversation summary
  async getConversationSummary() {
    const recentMessages = this.conversationHistory.slice(-10);
    return {
      totalMessages: this.conversationHistory.length,
      recentMessages,
      userPreferences: this.userPreferences,
      activeTasks: this.scheduledTasks.filter(task => task.status === 'scheduled').length
    };
  }

  // WebSocket message handler
  async handleWebSocketMessage(data, websocket) {
    try {
      const parsedData = JSON.parse(data);
      
      switch (parsedData.type) {
        case 'message':
          const response = await this.processMessage(parsedData.message, parsedData.context);
          websocket.send(JSON.stringify({
            type: 'response',
            content: response,
            timestamp: Date.now()
          }));
          break;
          
        case 'get_summary':
          const summary = await this.getConversationSummary();
          websocket.send(JSON.stringify({
            type: 'summary',
            data: summary,
            timestamp: Date.now()
          }));
          break;
          
        case 'get_preferences':
          websocket.send(JSON.stringify({
            type: 'preferences',
            data: this.userPreferences,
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
      console.error('Error handling WebSocket message:', error);
      websocket.send(JSON.stringify({
        type: 'error',
        message: 'Error processing message',
        timestamp: Date.now()
      }));
    }
  }
}

export { AdvancedAgent };
