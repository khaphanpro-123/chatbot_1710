import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import * as pdfParse from "pdf-parse";
import mammoth from "mammoth";
import Tesseract from "tesseract.js";

export const POST = async (req: Request) => {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;

    if (!file) {
      return NextResponse.json({ error: "Thiếu file upload" }, { status: 400 });
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    let extractedText = "";

    if (file.name.endsWith(".pdf")) {
      const pdfData = await pdfParse(buffer);
      extractedText = pdfData.text;
    } else if (file.name.endsWith(".docx")) {
      const result = await mammoth.extractRawText({ buffer });
      extractedText = result.value;
    } else if (file.name.endsWith(".txt")) {
      extractedText = buffer.toString("utf-8");
    } else if (file.type.startsWith("image/")) {
      const ocrResult = await Tesseract.recognize(buffer, "eng+vie");
      extractedText = ocrResult.data.text;
    } else {
      return NextResponse.json({ error: "Định dạng file không được hỗ trợ" }, { status: 415 });
    }

    // Lưu dữ liệu vào MongoDB
    const client = await clientPromise;
    const db = client.db("career_data");
    const files = db.collection("files");

    const result = await files.insertOne({
      filename: file.name,
      type: file.type,
      text: extractedText,
      uploadedAt: new Date(),
    });

    return NextResponse.json({
      message: "Đã xử lý file thành công!",
      fileId: result.insertedId,
      preview: extractedText.slice(0, 300),
    });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
};
