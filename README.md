# Cloudflare Agents Starter

A comprehensive starter project for building AI-powered agents using Cloudflare Workers and Durable Objects. This project demonstrates how to create intelligent agents that can communicate in real-time, maintain state, integrate with AI models, and scale globally.

## 🚀 Features

- **Real-time Communication**: WebSocket-based chat interface for instant responses
- **State Persistence**: Built-in state management with automatic synchronization
- **Durable Objects**: Scalable, stateful micro-servers that can run for extended periods
- **AI Integration**: Ready-to-use integration with Cloudflare Workers AI
- **Multiple Agent Types**: Basic, Advanced, and AI-integrated agent examples
- **Web Interface**: Interactive HTML interface for testing and demonstration
- **Global Deployment**: Deploy to Cloudflare's edge network for low latency

## 📁 Project Structure

```
agents-starter/
├── src/
│   ├── index.js              # Basic chat agent implementation
│   ├── advanced-agent.js     # Advanced agent with more features
│   └── ai-integrated-agent.js # AI-powered agent with Workers AI
├── demo.html                 # Interactive demo interface
├── package.json              # Dependencies and scripts
├── wrangler.toml            # Cloudflare Workers configuration
└── README.md                # This file
```

## 🚀 Getting Started

### Prerequisites

- **Node.js v16+** (required for Wrangler CLI)
- **Cloudflare account** (free tier available)
- **Wrangler CLI** (Cloudflare's development tool)

### Quick Start

1. **Clone and setup**:
```bash
git clone <your-repo-url>
cd agents-starter
npm install
```

2. **Install Wrangler globally**:
```bash
npm install -g wrangler
```

3. **Authenticate with Cloudflare**:
```bash
wrangler login
```

4. **Try the demo locally**:
```bash
# Open demo.html in your browser
open demo.html
```

### Development

Start the development server:
```bash
npm run dev
```

This will start a local development server where you can test your agent at `http://localhost:8787`.

### Deployment

Deploy to Cloudflare:
```bash
npm run deploy
```

Your agent will be available at `https://agents-starter.your-subdomain.workers.dev`

## 🤖 Agent Types

### 1. Basic ChatAgent (`src/index.js`)

A simple chat agent with WebSocket support and basic state management.

**Features:**
- Real-time WebSocket communication
- Message processing and response generation
- State persistence using Durable Objects storage
- HTTP API endpoints for RESTful access

**Key Methods:**
- `handleWebSocket(request)`: Manages WebSocket connections
- `processMessage(message)`: Processes incoming messages
- `setState(data)`: Persists agent state

### 2. Advanced Agent (`src/advanced-agent.js`)

An enhanced agent with intelligent message processing and task management.

**Features:**
- Intent analysis and classification
- Task scheduling and management
- User preference tracking
- Conversation summarization
- Multi-message type handling

**Key Methods:**
- `analyzeIntent(message)`: NLP-based intent recognition
- `schedule(name, data, delay)`: Task scheduling
- `getConversationSummary()`: Conversation insights
- `extractPreferences(message)`: User preference extraction

### 3. AI-Integrated Agent (`src/ai-integrated-agent.js`)

A powerful agent with full AI model integration using Cloudflare Workers AI.

**Features:**
- Cloudflare Workers AI integration
- Natural language generation
- Text embeddings for semantic search
- Multi-language translation
- Conversation insights and analysis
- Advanced context understanding

**Key Methods:**
- `generateAIResponse(message)`: AI-powered response generation
- `generateEmbedding(text)`: Vector embeddings for search
- `translateText(text, language)`: Multi-language support
- `getConversationInsights()`: AI-powered conversation analysis

## 💡 Usage Examples

### Basic Usage

1. **Deploy the agent**:
```bash
npm run deploy
```

2. **Access the chat interface**:
   - Visit the deployed URL
   - Open `demo.html` for local testing

3. **Start chatting**:
   - Type messages in real-time
   - Agent responds with intelligent replies
   - State is automatically persisted

### WebSocket Integration

Connect to the agent via WebSocket:

```javascript
const ws = new WebSocket('wss://your-agent.workers.dev/chat');

ws.onmessage = (event) => {
  const data = JSON.parse(event.data);
  console.log('Agent response:', data.content);
};

// Send a message
ws.send(JSON.stringify({
  type: 'message',
  message: 'Hello, agent!'
}));
```

### HTTP API Usage

Send messages via HTTP POST:

```javascript
const response = await fetch('https://your-agent.workers.dev/chat/message', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ message: 'Hello from HTTP!' })
});

const data = await response.json();
console.log('Agent response:', data.response);
```

## 🔧 Customization

### Adding AI Models

Integrate with Cloudflare Workers AI:

```javascript
async processMessage(message) {
  const response = await this.env.AI.run('@cf/meta/llama-2-7b-chat-int8', {
    messages: [{ role: 'user', content: message }],
    max_tokens: 200
  });
  return response.response;
}
```

### Adding Database Queries

Use the built-in SQL capabilities:

```javascript
async processMessage(message) {
  const results = await this.sql.prepare(
    "SELECT * FROM messages WHERE content LIKE ?"
  ).bind(`%${message}%`).all();
  
  return `Found ${results.length} related messages`;
}
```

### Adding Scheduled Tasks

Schedule background tasks:

```javascript
async processMessage(message) {
  // Schedule a task to run in 5 minutes
  this.schedule("processLater", { message }, 5 * 60 * 1000);
  return "I'll process this message later!";
}
```

### Adding Custom Methods

Extend the agent with custom functionality:

```javascript
export class MyCustomAgent extends Agent {
  async processMessage(message) {
    // Custom processing logic
    if (message.includes('weather')) {
      return await this.getWeather(message);
    }
    return await super.processMessage(message);
  }
  
  async getWeather(location) {
    // Custom weather API integration
    return `Weather for ${location}: Sunny, 72°F`;
  }
}
```

## 🚀 Next Steps

### Immediate Improvements
- **AI Model Integration**: Connect to OpenAI, Anthropic, or other AI providers
- **Database Integration**: Add Vectorize for semantic search and R2 for file storage
- **Authentication**: Implement user management and session handling
- **Advanced Features**: Add file upload, image processing, and voice support

### Production Considerations
- **Monitoring**: Add logging and analytics
- **Rate Limiting**: Implement request throttling
- **Error Handling**: Robust error recovery and fallbacks
- **Security**: Input validation and sanitization
- **Performance**: Optimize for low latency and high throughput

### Advanced Use Cases
- **Customer Support**: Build intelligent support agents
- **Content Generation**: Create AI-powered content tools
- **Data Analysis**: Build agents that process and analyze data
- **Workflow Automation**: Create agents that automate business processes
- **Multi-Agent Systems**: Build networks of collaborating agents

## 📚 Resources

### Documentation
- [Cloudflare Agents Documentation](https://developers.cloudflare.com/agents/)
- [Durable Objects Documentation](https://developers.cloudflare.com/durable-objects/)
- [Workers AI Documentation](https://developers.cloudflare.com/workers-ai/)
- [WebSocket API Reference](https://developers.cloudflare.com/workers/runtime-apis/websockets/)

### Examples and Tutorials
- [Building a Chat Agent](https://developers.cloudflare.com/agents/tutorials/chat-agent/)
- [AI Integration Guide](https://developers.cloudflare.com/workers-ai/tutorials/ai-chat/)
- [Durable Objects Patterns](https://developers.cloudflare.com/durable-objects/best-practices/)

### Community
- [Cloudflare Discord](https://discord.cloudflare.com/)
- [GitHub Discussions](https://github.com/cloudflare/workers/discussions)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/cloudflare-workers)

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- Cloudflare for providing the amazing Workers platform
- The open-source community for inspiration and contributions
- All contributors who help make this project better

---

**Happy Building! 🚀**

If you find this project helpful, please give it a ⭐ on GitHub!
