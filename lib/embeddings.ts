import OpenAI from "openai"
import { supabase } from "./supabase"

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!
})

export async function createEmbedding(documentId: string, text: string) {
  const embeddingResponse = await openai.embeddings.create({
    model: "text-embedding-3-small",
    input: text
  })

  const [{ embedding }] = embeddingResponse.data

  await supabase.from("embeddings").insert({
    document_id: documentId,
    content: text,
    embedding
  })
}
