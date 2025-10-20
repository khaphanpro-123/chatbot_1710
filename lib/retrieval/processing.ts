import mammoth from "mammoth"
import Papa from "papaparse"
import { marked } from "marked"
import pdfParse from "pdf-parse"

// ✅ Hàm chia nhỏ nội dung thành từng đoạn (chunk)
export function splitTextIntoChunks(text: string, maxLength: number = 1000) {
  const chunks: string[] = []
  let current = ""

  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    if ((current + sentence).length > maxLength) {
      chunks.push(current.trim())
      current = sentence
    } else {
      current += " " + sentence
    }
  }

  if (current.trim().length > 0) chunks.push(current.trim())

  return chunks
}

//
// ==========================
// 📘 DOCX (Word)
// ==========================
export async function processDocx(file: Blob) {
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  const result = await mammoth.extractRawText({ buffer })
  const textContent = result.value || ""

  const chunks = splitTextIntoChunks(textContent, 1000)
  return chunks.map(content => ({
    content,
    tokens: content.length
  }))
}

//
// ==========================
// 📄 TXT (Plain text)
// ==========================
export async function processTxt(file: Blob) {
  const text = await file.text()
  const chunks = splitTextIntoChunks(text, 1000)
  return chunks.map(content => ({
    content,
    tokens: content.length
  }))
}

//
// ==========================
// 📚 PDF
// ==========================
export async function processPdf(file: Blob) {
  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  const data = await pdfParse(buffer)
  const text = data.text || ""

  const chunks = splitTextIntoChunks(text, 1000)
  return chunks.map(content => ({
    content,
    tokens: content.length
  }))
}

//
// ==========================
// 📊 CSV
// ==========================
export async function processCSV(file: Blob) {
  const text = await file.text()
  const result = Papa.parse(text, { header: true })
  const jsonText = JSON.stringify(result.data, null, 2)

  const chunks = splitTextIntoChunks(jsonText, 1000)
  return chunks.map(content => ({
    content,
    tokens: content.length
  }))
}

//
// ==========================
// 🧾 JSON
// ==========================
export async function processJSON(file: Blob) {
  const text = await file.text()
  const json = JSON.parse(text)
  const jsonText = JSON.stringify(json, null, 2)

  const chunks = splitTextIntoChunks(jsonText, 1000)
  return chunks.map(content => ({
    content,
    tokens: content.length
  }))
}

//
// ==========================
// 📝 Markdown (.md)
// ==========================
export async function processMarkdown(file: Blob) {
  const text = await file.text()
  // Loại bỏ tag HTML trong markdown
  const plainText = marked.parse(text, { mangle: false, headerIds: false })
  const cleaned = plainText.replace(/<[^>]*>?/gm, "")
  const chunks = splitTextIntoChunks(cleaned, 1000)

  return chunks.map(content => ({
    content,
    tokens: content.length
  }))
}
