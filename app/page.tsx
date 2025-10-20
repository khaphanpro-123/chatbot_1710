"use client";
import { useState } from "react";

export default function Page() {
  const [file, setFile] = useState<File | null>(null);
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");

  const uploadFile = async () => {
    if (!file) return;
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();
    alert(data.message);
  };

  const askQuery = async () => {
    const res = await fetch("/api/rag/process", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ query }),
    });
    const data = await res.json();
    setAnswer(data.answer);
  };

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-bold">📄 Chatbot RAG với dữ liệu thật</h1>

      <input type="file" onChange={e => setFile(e.target.files?.[0] || null)} />
      <button onClick={uploadFile}>Tải file</button>

      <input
        value={query}
        onChange={e => setQuery(e.target.value)}
        placeholder="Nhập câu hỏi..."
      />
      <button onClick={askQuery}>Hỏi</button>

      <div className="border p-3 rounded bg-gray-100 mt-3">
        <pre>{answer}</pre>
      </div>
    </div>
  );
}
