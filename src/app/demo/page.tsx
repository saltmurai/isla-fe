"use client";
import React from "react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputActionAddAttachments,
  PromptInputActionMenu,
  PromptInputActionMenuContent,
  PromptInputActionMenuTrigger,
  PromptInputAttachment,
  PromptInputAttachments,
  PromptInputBody,
  PromptInputButton,
  PromptInputFooter,
  PromptInputHeader,
  type PromptInputMessage,
  PromptInputSubmit,
  PromptInputTextarea,
  PromptInputTools,
} from "@/components/ai-elements/prompt-input";
import {
  ModelSelector,
  ModelSelectorContent,
  ModelSelectorEmpty,
  ModelSelectorGroup,
  ModelSelectorInput,
  ModelSelectorItem,
  ModelSelectorList,
  ModelSelectorLogo,
  ModelSelectorLogoGroup,
  ModelSelectorName,
  ModelSelectorTrigger,
} from "@/components/ai-elements/model-selector";
import { MessageResponse } from "@/components/ai-elements/message";
import { CheckIcon, MicIcon } from "lucide-react";
import { useState, useMemo, useCallback } from "react";
import { useCompletion } from "@ai-sdk/react";
import { Suggestion, Suggestions } from "@/components/ai-elements/suggestion";

const models = [
  {
    id: "gpt-4o",
    name: "GPT-4o",
    chef: "OpenAI",
    chefSlug: "openai",
    providers: ["openai", "azure"],
  },
  {
    id: "gpt-4o-mini",
    name: "GPT-4o Mini",
    chef: "OpenAI",
    chefSlug: "openai",
    providers: ["openai", "azure"],
  },
  {
    id: "claude-opus-4-20250514",
    name: "Claude 4 Opus",
    chef: "Anthropic",
    chefSlug: "anthropic",
    providers: ["anthropic", "azure", "google", "amazon-bedrock"],
  },
  {
    id: "claude-sonnet-4-20250514",
    name: "Claude 4 Sonnet",
    chef: "Anthropic",
    chefSlug: "anthropic",
    providers: ["anthropic", "azure", "google", "amazon-bedrock"],
  },
  {
    id: "gemini-2.0-flash-exp",
    name: "Gemini 2.0 Flash",
    chef: "Google",
    chefSlug: "google",
    providers: ["google"],
  },
] as const;

const suggestions = [
  "How is my day going to be?",
  "Should I pick this or that?",
  "How will the next 3 months gonna be?",
  "Does my career path look promising?",
  "Is my lover cheating on me?",
] as const;

type MessageType = {
  from: "user" | "assistant";
  content: string;
};

const Example = () => {
  const [model, setModel] = useState<string>(models[0].id);
  const [messages, setMessages] = useState<MessageType[]>([]);
  const [modelSelectorOpen, setModelSelectorOpen] = useState(false);
  const [useMicrophone, setUseMicrophone] = useState<boolean>(false);
  const [status, setStatus] = useState<
    "submitted" | "streaming" | "ready" | "error"
  >("ready");
  const [isStreaming, setIsStreaming] = useState(false);

  const { completion, complete, input, setInput, isLoading } = useCompletion({
    api: `http://localhost:3000/api/tarot/explain`,
    onFinish: (p, c) => {
      console.log("Finished:", p, c);
      setMessages((prev) => [
        ...prev,
        {
          from: "assistant",
          content: c,
        },
      ]);
      setIsStreaming(false);
      setStatus("ready");
    },
  });

  const selectedModelData = useMemo(
    () => models.find((m) => m.id === model),
    [model]
  );

  const handleSubmit = useCallback((message: PromptInputMessage) => {
    setMessages((prev) => [
      ...prev,
      {
        from: "user",
        content: message.text || "",
      },
    ]);
    complete(message.text || "", {
      body: {
        cards: ["Ace of cups", "Six of pentacles", "King of Wands"],
        question: message.text,
      },
    });

    setIsStreaming(true);
    setStatus("submitted");

    setInput("");
  }, [complete, setInput]);

  const handleMicrophoneToggle = useCallback(() => {
    setUseMicrophone(!useMicrophone);
  }, [useMicrophone]);

  const handleSuggestionClick = useCallback((suggestion: string) => {
    setInput(suggestion);
  }, [setInput]);

  const handleModelSelect = useCallback((modelId: string) => {
    setModel(modelId);
    setModelSelectorOpen(false);
  }, []);

  // Memoize the message list to prevent unnecessary re-renders
  const messageList = useMemo(() => {
    return messages.map((msg, index) => (
      <Message from={msg.from} key={`message-${index}`}>
        <MessageContent>
          <MessageResponse>{msg.content}</MessageResponse>
        </MessageContent>
      </Message>
    ));
  }, [messages]);

  // Memoize the model groups to avoid recalculating on every render
  const modelGroups = useMemo(() => {
    return ["OpenAI", "Anthropic", "Google"].map((chef) => ({
      chef,
      models: models.filter((m) => m.chef === chef),
    }));
  }, []);

  return (
    <div className="relative flex size-full flex-col divide-y overflow-hidden">
      <Conversation className="w-full">
        <ConversationContent>
          {messageList}
          {isStreaming && completion && (
            <Message from="assistant" key="streaming">
              <MessageContent>
                <MessageResponse>{completion}</MessageResponse>
              </MessageContent>
            </Message>
          )}
        </ConversationContent>
        <ConversationScrollButton />
      </Conversation>
      <div className="grid shrink-0 gap-4 pt-4">
        <Suggestions className="px-4">
          {suggestions.map((suggestion) => (
            <Suggestion
              key={suggestion}
              onClick={() => handleSuggestionClick(suggestion)}
              suggestion={suggestion}
            />
          ))}
        </Suggestions>
        <div className="w-full px-4 pb-4">
          <PromptInput globalDrop onSubmit={handleSubmit}>
            <PromptInputHeader>
              <PromptInputAttachments>
                {(attachment) => <PromptInputAttachment data={attachment} />}
              </PromptInputAttachments>
            </PromptInputHeader>
            <PromptInputBody>
              <PromptInputTextarea
                onChange={(event) => setInput(event.target.value)}
                value={input}
              />
            </PromptInputBody>
            <PromptInputFooter>
              <PromptInputTools>
                <PromptInputActionMenu>
                  <PromptInputActionMenuTrigger />
                  <PromptInputActionMenuContent>
                    <PromptInputActionAddAttachments />
                  </PromptInputActionMenuContent>
                </PromptInputActionMenu>
                <PromptInputButton
                  onClick={handleMicrophoneToggle}
                  variant={useMicrophone ? "default" : "ghost"}
                >
                  <MicIcon size={16} />
                  <span className="sr-only">Microphone</span>
                </PromptInputButton>
                {/* <PromptInputButton
                  onClick={() => setUseWebSearch(!useWebSearch)}
                  variant={useWebSearch ? "default" : "ghost"}
                >
                  <GlobeIcon size={16} />
                  <span>Search</span>
                </PromptInputButton> */}
                <ModelSelector
                  onOpenChange={setModelSelectorOpen}
                  open={modelSelectorOpen}
                >
                  <ModelSelectorTrigger asChild>
                    <PromptInputButton>
                      {selectedModelData?.chefSlug && (
                        <ModelSelectorLogo
                          provider={selectedModelData.chefSlug}
                        />
                      )}
                      {selectedModelData?.name && (
                        <ModelSelectorName>
                          {selectedModelData.name}
                        </ModelSelectorName>
                      )}
                    </PromptInputButton>
                  </ModelSelectorTrigger>
                  <ModelSelectorContent>
                    <ModelSelectorInput placeholder="Search models..." />
                    <ModelSelectorList>
                      <ModelSelectorEmpty>No models found.</ModelSelectorEmpty>
                      {modelGroups.map(({ chef, models: chefModels }) => (
                        <ModelSelectorGroup key={chef} heading={chef}>
                          {chefModels.map((m) => (
                            <ModelSelectorItem
                              key={m.id}
                              onSelect={() => handleModelSelect(m.id)}
                              value={m.id}
                            >
                              <ModelSelectorLogo provider={m.chefSlug} />
                              <ModelSelectorName>{m.name}</ModelSelectorName>
                              <ModelSelectorLogoGroup>
                                {m.providers.map((provider) => (
                                  <ModelSelectorLogo
                                    key={provider}
                                    provider={provider}
                                  />
                                ))}
                              </ModelSelectorLogoGroup>
                              {model === m.id ? (
                                <CheckIcon className="ml-auto size-4" />
                              ) : (
                                <div className="ml-auto size-4" />
                              )}
                            </ModelSelectorItem>
                          ))}
                        </ModelSelectorGroup>
                      ))}
                    </ModelSelectorList>
                  </ModelSelectorContent>
                </ModelSelector>
              </PromptInputTools>
              <PromptInputSubmit
                className="bg-purple-500"
                disabled={isLoading || !input.trim()}
                status={status}
              />
            </PromptInputFooter>
          </PromptInput>
        </div>
      </div>
    </div>
  );
};

export default Example;
