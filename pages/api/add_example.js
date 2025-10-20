// pages/api/add-sample.js
import clientPromise from "../../lib/mongodb";

export default async function handler(req, res) {
  try {
    const client = await clientPromise;
    const db = client.db("career_data");
    const collection = db.collection("students");

    const result = await collection.insertOne({
      name: "Phan Văn Kha",
      major: "STEM Education",
      createdAt: new Date()
    });

    res.status(200).json({
      success: true,
      message: "Thêm dữ liệu mẫu thành công!",
      insertedId: result.insertedId
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
}
