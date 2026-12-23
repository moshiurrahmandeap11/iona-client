"use client";

import {
  RequirePermission,
  hasPermission,
  useCurrentUser,
  useLocale,
} from "@iona/auth";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@iona/ui";
import { pickLang } from "@iona/utils";
import { AdminAssistantTab } from "./assistant-tab";
import { ChatLogsTab } from "./chat-logs-tab";
import { KnowledgeBaseTab } from "./knowledge-base-tab";

export function ChatbotView() {
  const { locale } = useLocale();
  const user = useCurrentUser();
  const canUse = hasPermission(user, "chatbot:use");
  const canManage = hasPermission(user, "chatbot:manage");

  const defaultTab = canUse ? "assistant" : "knowledge";

  return (
    <RequirePermission anyOf={["chatbot:use", "chatbot:manage"]}>
      <div className="space-y-6">
        <header>
          <h1 className="font-serif text-2xl font-medium text-[#1F1A17]">
            {pickLang("AI Chatbot & Knowledge", "AI চ্যাটবট ও নলেজ বেস", locale)}
          </h1>
          <p className="mt-1 text-sm text-[#6F655E]">
            {pickLang(
              "Use the grounded admin assistant, maintain bilingual RAG knowledge docs, and audit flagged messages.",
              "অ্যাডমিন AI অ্যাসিস্ট্যান্ট ব্যবহার করুন, নলেজ বেস সাজান এবং ফ্ল্যাগড চ্যাট লগ দেখুন।",
              locale,
            )}
          </p>
        </header>

        <Tabs defaultValue={defaultTab} className="space-y-4">
          <TabsList>
            {canUse ? (
              <TabsTrigger value="assistant">
                {pickLang("Assistant", "অ্যাসিস্ট্যান্ট", locale)}
              </TabsTrigger>
            ) : null}
            {canManage ? (
              <>
                <TabsTrigger value="knowledge">
                  {pickLang("Knowledge Base", "নলেজ বেস", locale)}
                </TabsTrigger>
                <TabsTrigger value="logs">
                  {pickLang("Flagged Logs", "ফ্ল্যাগড লগ", locale)}
                </TabsTrigger>
              </>
            ) : null}
          </TabsList>

          {canUse ? (
            <TabsContent value="assistant">
              <AdminAssistantTab />
            </TabsContent>
          ) : null}

          {canManage ? (
            <>
              <TabsContent value="knowledge">
                <KnowledgeBaseTab />
              </TabsContent>
              <TabsContent value="logs">
                <ChatLogsTab />
              </TabsContent>
            </>
          ) : null}
        </Tabs>
      </div>
    </RequirePermission>
  );
}
