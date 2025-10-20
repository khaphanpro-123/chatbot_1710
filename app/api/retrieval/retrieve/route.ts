import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

/**
 * API Retrieval (chuẩn bị cho giai đoạn RAG)
 * - Nhận câu hỏi (query) từ người dùng
 * - Kết nối MongoDB để tìm dữ liệu liên quan (nếu có)
 * - Nếu DB trống hoặc chưa có, vẫn trả phản hồi hợp lệ
 */
export async function POST(req: Request) {
  try {
    // 1️⃣ Nhận dữ liệu gửi từ frontend
    const body = await req.json();
    const { query } = body;

    if (!query || typeof query !== "string") {
      return NextResponse.json(
        { success: false, message: "Thiếu tham số 'query' hoặc sai định dạng." },
        { status: 400 }
      );
    }

    // 2️⃣ Kết nối MongoDB
    const client = await clientPromise;
    const db = client.db("careerDB"); // đổi tên nếu DB bạn khác
    const collection = db.collection("documents"); // đổi nếu collection khác

    // 3️⃣ Truy vấn dữ liệu thật (nếu có)
    const results = await collection
      .find({ text: { $regex: query, $options: "i" } })
      .limit(10)
      .toArray();

    // 4️⃣ Nếu chưa có dữ liệu (hoặc DB trống)
    if (!results || results.length === 0) {
      return NextResponse.json({
        success: true,
        query,
        results: [],
        message: "Chưa có dữ liệu trong MongoDB. Bạn có thể thêm sau.",
        count: 0,
        timestamp: new Date().toISOString(),
      });
    }

    // ✅ 5️⃣ Trả kết quả tìm thấy
    return NextResponse.json({
      success: true,
      query,
      count: results.length,
      results,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("❌ Lỗi tại /api/retrieval/retrieve:", error);
    return NextResponse.json(
      { success: false, message: "Đã xảy ra lỗi khi truy xuất dữ liệu." },
      { status: 500 }
    );
  }
}
