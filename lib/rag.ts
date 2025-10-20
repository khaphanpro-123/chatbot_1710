import OpenAI from "openai";
import { supabase } from "./supabase/client";
import { generateEmbedding } from "./embeddings";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY! });

export async function queryRAG(userQuestion: string) {
  // Tạo embedding cho câu hỏi
  const questionEmbedding = await generateEmbedding(userQuestion);

  // Truy vấn vector gần nhất trong Supabase
  const { data } = await supabase.rpc("match_documents", {
    query_embedding: questionEmbedding,
    match_threshold: 0.7,
    match_count: 5,
  });

  const context = data?.map((d: any) => d.content).join("\n\n") ?? "";

  // Hỏi GPT với context
  const completion = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "Bạn là chatbot chỉ trả lời dựa trên dữ liệu nội bộ trước tiên.",
      },
      {
        role: "user",
        content: `Ngữ cảnh:\n${context}\n\nCâu hỏi: ${userQuestion}`,
      },
    ],
  });

  return completion.choices[0].message.content;
}
