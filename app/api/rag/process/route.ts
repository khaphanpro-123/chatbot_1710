import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import OpenAI from "openai";

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function POST(req: Request) {
  try {
    const { query } = await req.json();
    if (!query?.trim()) {
      return NextResponse.json({ error: "Thiếu câu hỏi" }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("career_data");
    const files = db.collection("files");

    const results = await files
      .find({
        text: { $regex: new RegExp(query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i") },
      })
      .project({ filename: 1, text: 1 })
      .limit(5)
      .toArray();

    if (results.length === 0) {
      return NextResponse.json({
        success: true,
        answer: "Không tìm thấy thông tin liên quan trong cơ sở dữ liệu.",
      });
    }

    const context = results.map(r => r.text.slice(0, 800)).join("\n\n");

    // 🤖 Gọi GPT để trả lời thật
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: "Bạn là chatbot hướng nghiệp, trả lời ngắn gọn, dựa trên dữ liệu được cung cấp." },
        { role: "user", content: `Ngữ cảnh:\n${context}\n\nCâu hỏi: ${query}` },
      ],
    });

    const answer = completion.choices[0]?.message?.content || "Không tạo được câu trả lời.";

    return NextResponse.json({
      success: true,
      answer,
      matchedDocs: results.map(r => r.filename),
    });
  } catch (error: any) {
    console.error("RAG error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
