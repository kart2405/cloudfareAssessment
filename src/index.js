// Hey there! This is our base Agent class - think of it as the foundation
// that all our smart agents will build upon. It's like giving them a brain
// and some basic abilities to remember things and talk to databases.
class Agent {
  constructor(state, env) {
    this.state = state;        // This is where we keep our agent's memory
    this.env = env;           // Environment variables and secrets live here
    this.messages = [];       // We'll store our chat history here
  }

  // When our agent learns something new, we save it here so it remembers
  // even after a restart. Pretty neat, right?
  async setState(newState) {
    await this.state.storage.put("agentState", newState);
  }

  // And when we need to remember what we learned before, we call this
  async getState() {
    return await this.state.storage.get("agentState") || {};
  }

  // This gives our agent the ability to talk to databases
  // Right now it's just a placeholder, but imagine the possibilities!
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

  // Sometimes our agent needs to do things later - like a personal assistant
  // This is how we schedule those future tasks
  schedule(name, data, delay) {
    // In the real world, this would actually schedule a task
    // For now, we'll just log it so you can see what's happening
    console.log(`📅 Scheduled task: ${name} with data:`, data, `in ${delay}ms`);
  }
}

// Meet our ChatAgent! This is where the magic happens - it's like having
// a friendly AI assistant that can chat with people in real-time.
export class ChatAgent extends Agent {
  constructor(state, env) {
    super(state, env);
    this.messages = [];  // We'll keep track of all our conversations here
  }

  // When our agent wakes up (or gets created), we need to remember
  // what we were talking about before. This is like checking our memory!
  async initialize() {
    const savedState = await this.getState();
    if (savedState.messages) {
      this.messages = savedState.messages;
      console.log(`🧠 Agent woke up and remembered ${this.messages.length} previous messages!`);
    }
  }

  // This is the main entry point - like the front door of our agent's house
  // It decides whether someone wants to chat via WebSocket or just visit our website
  async fetch(request) {
    // First, let's make sure we remember who we are
    if (this.messages.length === 0) {
      await this.initialize();
    }
    
    const url = new URL(request.url);
    
    if (url.pathname === "/chat") {
      // If someone wants to chat in real-time, we upgrade to WebSocket
      if (request.headers.get("Upgrade") === "websocket") {
        return this.handleWebSocket(request);
      }
      
      // Otherwise, they probably just want to visit our chat page
      return this.handleHTTP(request);
    }
    
    // Oops, they're looking for something we don't have
    return new Response("Sorry, I can't find that page! 🤷‍♀️", { status: 404 });
  }

  // This is where we set up a real-time chat connection
  // It's like opening a direct phone line between the user and our agent
  async handleWebSocket(request) {
    const webSocketPair = new WebSocketPair();
    const [client, server] = Object.values(webSocketPair);
    
    // Let's start the conversation!
    server.accept();
    console.log("🎉 Someone just connected to chat with our agent!");
    
    // First, let's catch them up on what we've been talking about
    this.sendMessages(server);
    
    // Now we listen for what they want to say
    server.addEventListener("message", (event) => {
      try {
        const data = JSON.parse(event.data);
        this.handleMessage(data, server);
      } catch (error) {
        console.error("Oops, couldn't understand that message:", error);
      }
    });
    
    // And we're ready to chat!
    return new Response(null, {
      status: 101,
      webSocket: client,
    });
  }

  // This handles regular web requests - like when someone visits our chat page
  // or sends us a message via a simple HTTP request
  async handleHTTP(request) {
    const url = new URL(request.url);
    
    if (request.method === "GET" && url.pathname === "/chat") {
      // Someone wants to see our chat page - let's show them!
      return new Response(this.getHTML(), {
        headers: { "Content-Type": "text/html" },
      });
    }
    
    if (request.method === "POST" && url.pathname === "/chat/message") {
      // Someone sent us a message via HTTP - let's respond!
      const data = await request.json();
      const response = await this.processMessage(data.message);
      
      return new Response(JSON.stringify({ response }), {
        headers: { "Content-Type": "application/json" },
      });
    }
    
    // Hmm, they're trying to do something we don't support
    return new Response("Sorry, I don't know how to handle that request! 😅", { status: 405 });
  }

  // This is where we actually handle what someone says to us
  // It's like having a conversation with a friend!
  async handleMessage(data, server) {
    if (data.type === "message") {
      // Let's think about what they said and come up with a response
      const response = await this.processMessage(data.message);
      
      // We want to remember this conversation, so let's save it
      this.messages.push({
        role: "user",
        content: data.message,
        timestamp: Date.now()
      });
      
      this.messages.push({
        role: "assistant", 
        content: response,
        timestamp: Date.now()
      });
      
      // Now let's send our response back to them
      server.send(JSON.stringify({
        type: "message",
        role: "assistant",
        content: response,
        timestamp: Date.now()
      }));
      
      // And make sure we remember this conversation for later
      await this.setState({ messages: this.messages });
    }
  }

  // This is where our agent actually thinks about what to say
  // Right now it's pretty simple, but imagine connecting this to a real AI!
  async processMessage(message) {
    // For now, we're just a friendly echo bot that responds to everything
    // But this is where you'd plug in ChatGPT, Claude, or any other AI model!
    const responses = [
      `Hey there! I got your message: "${message}". What can I help you with today? 😊`,
      `That's really interesting! You mentioned: "${message}". I'd love to hear more about that! 🤔`,
      `I see what you're saying: "${message}". What would you like to explore together? 💭`,
      `Thanks for sharing that with me: "${message}". Is there anything specific I can help you with? 🚀`
    ];
    
    // Let's pick a random response to keep things interesting
    return responses[Math.floor(Math.random() * responses.length)];
  }

  // When someone connects, we want to catch them up on our conversation history
  // It's like showing them the chat log so they know what we've been talking about
  sendMessages(server) {
    this.messages.forEach(msg => {
      server.send(JSON.stringify({
        type: "message",
        role: msg.role,
        content: msg.content,
        timestamp: msg.timestamp
      }));
    });
  }

  getHTML() {
    return `
<!DOCTYPE html>
<html>
<head>
    <title>Cloudflare Agents Chat</title>
    <style>
        body { font-family: Arial, sans-serif; max-width: 800px; margin: 0 auto; padding: 20px; }
        .chat-container { border: 1px solid #ccc; height: 400px; overflow-y: auto; padding: 10px; margin-bottom: 10px; }
        .message { margin-bottom: 10px; padding: 5px; border-radius: 5px; }
        .user { background-color: #e3f2fd; text-align: right; }
        .assistant { background-color: #f5f5f5; }
        .input-container { display: flex; }
        #messageInput { flex: 1; padding: 10px; border: 1px solid #ccc; }
        #sendButton { padding: 10px 20px; background-color: #2196f3; color: white; border: none; cursor: pointer; }
        #sendButton:hover { background-color: #1976d2; }
    </style>
</head>
<body>
    <h1>Cloudflare Agents Chat</h1>
    <div id="chatContainer" class="chat-container"></div>
    <div class="input-container">
        <input type="text" id="messageInput" placeholder="Type your message here..." />
        <button id="sendButton">Send</button>
    </div>

    <script>
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const ws = new WebSocket(protocol + '//' + window.location.host + '/chat');
        
        const chatContainer = document.getElementById('chatContainer');
        const messageInput = document.getElementById('messageInput');
        const sendButton = document.getElementById('sendButton');
        
        ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            if (data.type === 'message') {
                addMessage(data.role, data.content);
            }
        };
        
        ws.onopen = () => {
            console.log('Connected to agent');
        };
        
        function addMessage(role, content) {
            const messageDiv = document.createElement('div');
            messageDiv.className = 'message ' + role;
            messageDiv.textContent = content;
            chatContainer.appendChild(messageDiv);
            chatContainer.scrollTop = chatContainer.scrollHeight;
        }
        
        function sendMessage() {
            const message = messageInput.value.trim();
            if (message) {
                ws.send(JSON.stringify({ type: 'message', message: message }));
                addMessage('user', message);
                messageInput.value = '';
            }
        }
        
        sendButton.addEventListener('click', sendMessage);
        messageInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                sendMessage();
            }
        });
    </script>
</body>
</html>
    `;
  }
}

// Export the Durable Object class
export { ChatAgent };
