"use client";
import { useState } from "react";

export default function FileUploader() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState("");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");

  const handleUpload = async () => {
    if (!file) return alert("Chưa chọn file!");

    const formData = new FormData();
    formData.append("file", file);

    const uploadRes = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await uploadRes.json();

    if (data.fileId) {
      setPreview(data.preview);

      const queryRes = await fetch("/api/rag/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fileId: data.fileId,
          query: question || "Tóm tắt nội dung file này",
        }),
      });

      const queryData = await queryRes.json();
      setAnswer(queryData.answer);
    }
  };

  return (
    <div className="p-4 space-y-4">
      <input type="file" onChange={(e) => setFile(e.target.files?.[0] || null)} />
      <input
        type="text"
        placeholder="Nhập câu hỏi về file..."
        value={question}
        onChange={(e) => setQuestion(e.target.value)}
        className="border p-2 rounded w-full"
      />
      <button onClick={handleUpload} className="bg-blue-500 text-white px-4 py-2 rounded">
        Tải lên và phân tích
      </button>

      {preview && (
        <div>
          <h3 className="font-bold mt-4">Nội dung trích xuất (rút gọn):</h3>
          <pre className="bg-gray-100 p-2">{preview}</pre>
        </div>
      )}
      {answer && (
        <div>
          <h3 className="font-bold mt-4">Phân tích GPT:</h3>
          <p>{answer}</p>
        </div>
      )}
    </div>
  );
}
