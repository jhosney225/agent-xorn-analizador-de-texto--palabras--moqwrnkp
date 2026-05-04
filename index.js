import Anthropic from "@anthropic-ai/sdk";
import * as readline from "readline";

const client = new Anthropic();

interface ConversationMessage {
  role: "user" | "assistant";
  content: string;
}

const conversationHistory: ConversationMessage[] = [];

async function analyzeText(userMessage: string): Promise<string> {
  conversationHistory.push({
    role: "user",
    content: userMessage,
  });

  const response = await client.messages.create({
    model: "claude-3-5-sonnet-20241022",
    max_tokens: 8096,
    system: `You are an advanced text analyzer. When a user provides text, you should:
1. Count total words, unique words, and average word length
2. Identify the longest and shortest words
3. Count sentences and paragraphs
4. Analyze word frequency (top 10 most common words)
5. Calculate reading time estimates (assuming 200 words per minute)
6. Detect text language and provide linguistic insights
7. Identify key phrases and concepts
8. Provide sentiment analysis (positive, negative, neutral)
9. Suggest improvements for clarity and readability

Present results in a clear, structured format with sections. If the user asks follow-up questions about the analysis, provide more detailed insights. Maintain conversation context to provide better analysis in follow-up queries.`,
    messages: conversationHistory.map((msg) => ({
      role: msg.role,
      content: msg.content,
    })),
  });

  const assistantMessage =
    response.content[0].type === "text" ? response.content[0].text : "";

  conversationHistory.push({
    role: "assistant",
    content: assistantMessage,
  });

  return assistantMessage;
}

async function main(): Promise<void> {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  console.log("=== Text Analyzer ===");
  console.log(
    "Paste your text or ask questions about text analysis. Type 'exit' to quit.\n"
  );

  const askQuestion = (): void => {
    rl.question("You: ", async (input: string) => {
      const userInput = input.trim();

      if (userInput.toLowerCase() === "exit") {
        console.log("Goodbye!");
        rl.close();
        return;
      }

      if (!userInput) {
        askQuestion();
        return;
      }

      try {
        console.log("\nAnalyzing...\n");
        const response = await analyzeText(userInput);
        console.log(`Assistant: ${response}\n`);
      } catch (error) {
        console.error("Error:", error);
      }

      askQuestion();
    });
  };

  // Start with an example analysis
  try {
    console.log(
      "Processing initial text analysis request...\n"
    );
    const exampleText = `Artificial Intelligence is transforming the world. Machine learning algorithms enable computers to learn from data without explicit programming. 
Natural language processing helps machines understand human language. Deep learning models have revolutionized computer vision and speech recognition. 
AI applications range from healthcare diagnostics to autonomous vehicles. However, ethical considerations and data privacy remain crucial challenges in AI development.`;

    const initialResponse = await analyzeText(
      `Please analyze this text: "${exampleText}"`
    );
    console.log(`Initial Analysis:\n${initialResponse}\n`);
    console.log("---\n");
  } catch (error) {
    console.error("Error in initial analysis:", error);
  }

  askQuestion();
}

main();