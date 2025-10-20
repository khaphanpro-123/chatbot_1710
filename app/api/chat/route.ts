import { OpenAIStream, StreamingTextResponse } from "ai"
import OpenAI from "openai"
import { supabase } from "@/lib/supabase/client"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
})

export async function POST(req: Request) {
  const { messages } = await req.json()
  const question = messages[messages.length - 1]?.content

  try {
    // 🧠 1️⃣ Tạo embedding cho câu hỏi
    const embeddingResponse = await openai.embeddings.create({
      model: "text-embedding-3-small",
      input: question
    })
    const queryEmbedding = embeddingResponse.data[0].embedding

    // 🧩 2️⃣ Tìm kiếm trong Supabase (hàm match_documents)
    const { data: matches, error } = await supabase.rpc("match_documents", {
      query_embedding: queryEmbedding,
      match_threshold: 0.7,
      match_count: 5
    })

    // 🧩 3️⃣ Tạo ngữ cảnh từ dữ liệu RAG (nếu có)
    let context = ""
    if (!error && matches?.length > 0) {
      context = matches.map((m: any) => m.content).join("\n---\n")
    }

    // 💬 4️⃣ Chuẩn bị prompt cuối cùng
    const fullPrompt = context
      ? `Thông tin nội bộ:\n${context}\n\nCâu hỏi của người dùng:\n${question}`
      : question

    // 🤖 5️⃣ Gọi GPT với hoặc không có ngữ cảnh
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content:
            "Bạn là trợ lý AI thông minh của hệ thống. Hãy trả lời dựa trên dữ liệu nội bộ nếu có. Nếu không có, hãy trả lời bằng kiến thức chung."
        },
        { role: "user", content: fullPrompt }
      ],
      stream: true
    })

    const stream = OpenAIStream(response)
    return new StreamingTextResponse(stream)
  } catch (err) {
    console.error("❌ Error in chat route:", err)

    // 🔁 Nếu lỗi Supabase (chưa có dữ liệu hoặc RPC lỗi), fallback gọi GPT trực tiếp
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages,
      stream: true
    })

    const stream = OpenAIStream(response)
    return new StreamingTextResponse(stream)
  }
}
