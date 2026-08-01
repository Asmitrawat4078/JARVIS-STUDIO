import { TargetHighlight } from '../types';

export interface CommandParseResult {
  intent: 'GREETING' | 'POINT' | 'NAVIGATE' | 'STATUS' | 'HELP' | 'CONVERSATION';
  spokenResponse: string;
  targetHighlight: TargetHighlight | null;
  navTab?: string;
  chatMessage?: string;
}

export function parseJarvisCommand(
  rawInput: string,
  setActiveTab: (tab: string) => void
): CommandParseResult {
  const query = rawInput.trim();
  const lower = query.toLowerCase();

  // 1. Greetings
  if (
    /^(hello|hi|hey|greetings|good morning|good afternoon|good evening|yo|jarvis)\b/i.test(lower) ||
    lower === 'hello' ||
    lower === 'hi' ||
    lower === 'hey' ||
    lower === 'jarvis'
  ) {
    return {
      intent: 'GREETING',
      spokenResponse: 'Greetings! Jarvis 3D Blue AI Energy Core is online and operating at full capacity. How can I assist you, sir?',
      targetHighlight: null,
      chatMessage: '👋 **Jarvis**: Greetings! Jarvis 3D Blue AI Energy Core is online and ready for your commands.',
    };
  }

  // 2. Explicit Pointer / Laser Highlight Commands (MUST contain pointer verbs)
  const pointMatch = lower.match(/(?:point to|where is|locate|find|highlight|laser|search for)\s+(.+)/i);
  if (pointMatch) {
    const rawTarget = pointMatch[1].trim();

    // Auto switch tab if target points to a specific view
    let navTab: string | undefined;
    if (rawTarget.includes('memory') || rawTarget.includes('directive') || rawTarget.includes('persona')) {
      navTab = 'memory';
    } else if (rawTarget.includes('telemetry') || rawTarget.includes('cpu') || rawTarget.includes('bus')) {
      navTab = 'telemetry';
    } else if (rawTarget.includes('sandbox') || rawTarget.includes('file') || rawTarget.includes('server') || rawTarget.includes('code')) {
      navTab = 'sandbox';
    } else if (rawTarget.includes('architecture') || rawTarget.includes('layer') || rawTarget.includes('kernel')) {
      navTab = 'architecture';
    } else if (rawTarget.includes('module') || rawTarget.includes('plugin')) {
      navTab = 'modules';
    } else if (rawTarget.includes('terminal') || rawTarget.includes('log')) {
      navTab = 'terminal';
    } else if (rawTarget.includes('console') || rawTarget.includes('chat')) {
      navTab = 'console';
    }

    if (navTab) {
      setActiveTab(navTab);
    }

    return {
      intent: 'POINT',
      spokenResponse: `Laser vector tracer locked onto "${rawTarget}".`,
      targetHighlight: {
        targetQuery: rawTarget,
        title: `Target: "${rawTarget}"`,
        details: `Jarvis laser tracer locked onto target element matching "${rawTarget}".`,
        category: 'ACTION',
      },
      navTab,
      chatMessage: `🎯 **Jarvis Laser Pointer**: Locked onto element "${rawTarget}".`,
    };
  }

  // 3. Tab Navigation Commands (open, go to, switch to, show) WITHOUT explicit "point to"
  const navMatch = lower.match(/(?:open|go to|switch to|show|view|navigate to)\s+(.+)/i);
  if (navMatch) {
    const targetName = navMatch[1].trim();
    let targetTab: string | undefined;

    if (targetName.includes('console') || targetName.includes('chat')) targetTab = 'console';
    else if (targetName.includes('memory')) targetTab = 'memory';
    else if (targetName.includes('sandbox') || targetName.includes('file') || targetName.includes('editor')) targetTab = 'sandbox';
    else if (targetName.includes('telemetry') || targetName.includes('cpu')) targetTab = 'telemetry';
    else if (targetName.includes('architecture') || targetName.includes('kernel')) targetTab = 'architecture';
    else if (targetName.includes('module') || targetName.includes('plugin')) targetTab = 'modules';
    else if (targetName.includes('terminal') || targetName.includes('log')) targetTab = 'terminal';
    else if (targetName.includes('core') || targetName.includes('home')) targetTab = 'home';

    if (targetTab) {
      setActiveTab(targetTab);
      return {
        intent: 'NAVIGATE',
        spokenResponse: `Navigated to ${targetName}.`,
        targetHighlight: null,
        navTab: targetTab,
        chatMessage: `🚀 **Jarvis**: Navigated to **${targetName}**.`,
      };
    }
  }

  // Direct tab name check (e.g., user types "memory", "telemetry", "sandbox")
  const directTabNames = ['console', 'architecture', 'sandbox', 'memory', 'modules', 'terminal', 'telemetry', 'home'];
  if (directTabNames.includes(lower)) {
    setActiveTab(lower === 'home' ? 'home' : lower);
    return {
      intent: 'NAVIGATE',
      spokenResponse: `Switched perspective to ${lower}.`,
      targetHighlight: null,
      navTab: lower,
      chatMessage: `🚀 **Jarvis**: Switched view to **${lower}**.`,
    };
  }

  // 4. Status & System Health Queries
  if (
    lower.includes('status') ||
    lower.includes('health') ||
    lower.includes('diagnostics') ||
    lower.includes('cpu') ||
    lower.includes('how are you')
  ) {
    return {
      intent: 'STATUS',
      spokenResponse: 'All system parameters are nominal. The microkernel is online, CPU utilization is balanced, and security scores are green.',
      targetHighlight: null,
      chatMessage: '⚡ **Jarvis Status**: All microkernel modules operating at 100% efficiency.',
    };
  }

  // 5. Help / Capabilities Queries
  if (lower.includes('help') || lower.includes('what can you do') || lower.includes('capabilities') || lower.includes('features')) {
    return {
      intent: 'HELP',
      spokenResponse: 'I am Jarvis. Say "point to" followed by any UI element to lock my laser pointer, or ask me to open system tabs.',
      targetHighlight: null,
      chatMessage: '💡 **Jarvis Guide**: Try commands like `point to memory`, `open sandbox`, `system status`, or ask me anything!',
    };
  }

  // 6. Polite Conversational Expressions
  if (lower.includes('thank') || lower.includes('thanks')) {
    return {
      intent: 'CONVERSATION',
      spokenResponse: 'You are very welcome, sir. Always at your service.',
      targetHighlight: null,
      chatMessage: '💙 **Jarvis**: You are welcome, sir!',
    };
  }

  if (lower.includes('who are you') || lower.includes('your name')) {
    return {
      intent: 'CONVERSATION',
      spokenResponse: 'I am Jarvis, your intelligent 3D Blue AI Energy Core.',
      targetHighlight: null,
      chatMessage: '🤖 **Jarvis**: I am your AI assistant, powered by a living 3D blue energy core.',
    };
  }

  // 7. General Unmatched Query (Friendly AI conversational response, NOT laser pointing!)
  return {
    intent: 'CONVERSATION',
    spokenResponse: `I received your command: "${query}". I am ready to process inputs, switch tabs, or point to elements.`,
    targetHighlight: null,
    chatMessage: `💬 **Jarvis**: Received message "${query}". Say "point to [item]" if you would like me to lock a laser vector.`,
  };
}
