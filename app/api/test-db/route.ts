import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET() {
  try {
    // 🔗 Kết nối MongoDB
    const client = await clientPromise;
    const db = client.db("career_data");

    // 🧩 Thử đọc danh sách collection
    const collections = await db.listCollections().toArray();

    return NextResponse.json({
      success: true,
      message: "✅ Kết nối MongoDB thành công!",
      database: db.databaseName,
      collections: collections.map((c) => c.name),
      timestamp: new Date().toISOString(),
    });
  } catch (error: any) {
    console.error("❌ MongoDB connection error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "❌ Kết nối MongoDB thất bại",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
