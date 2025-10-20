import fs from "fs"
import path from "path"
import { NextResponse } from "next/server"

export async function POST(req: Request) {
  try {
    const { query } = await req.json()

    // Đường dẫn tới file dữ liệu local
    const filePath = path.join(process.cwd(), "data", "docs", "local.txt")

    // Nếu file chưa có thì báo lỗi
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({
        result: "⚠️ Không tìm thấy file dữ liệu local.txt, vui lòng tạo file này.",
      })
    }

    const content = fs.readFileSync(filePath, "utf8")

    // Tách nội dung theo dòng và tìm dòng khớp query
    const lines = content.split(/\r?\n/).map(line => line.trim()).filter(Boolean);
    const matched = lines.find(line =>
      line.toLowerCase().includes(query.toLowerCase())
    )

    const answer = matched
      ? `Theo dữ liệu có sẵn: ${matched}`
      : null

    return NextResponse.json({ result: answer })
  } catch (err: any) {
    console.error("Local Search Error:", err)
    return NextResponse.json({ result: null })
  }
}
