"use client"

import { useState } from "react"

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState("")
  const [preview, setPreview] = useState("")

  const handleUpload = async () => {
    if (!file) return alert("Chọn file trước!")

    const formData = new FormData()
    formData.append("file", file)
    formData.append("user_id", "1234") // sẽ thay bằng user thật sau

    setLoading(true)
    setMessage("⏳ Đang tải lên và xử lý...")

    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      })

      const data = await res.json()
      setLoading(false)

      if (!res.ok) {
        setMessage(`❌ Upload lỗi: ${data.error || "Không xác định"}`)
        return
      }

      setMessage(`✅ ${data.message}`)
      setPreview(data.preview || "")
    } catch (err) {
      console.error("Upload failed:", err)
      setMessage("❌ Lỗi khi kết nối server.")
      setLoading(false)
    }
  }

  return (
    <div className="p-6 flex flex-col items-center space-y-4">
      <h2 className="text-2xl font-bold">Upload tài liệu</h2>

      <input
        type="file"
        accept=".pdf,.docx,.txt,image/*"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />

      <button
        onClick={handleUpload}
        className="bg-blue-500 text-white px-4 py-2 rounded-md"
        disabled={loading}
      >
        {loading ? "Đang xử lý..." : "Tải lên"}
      </button>

      {message && (
        <p className="text-sm text-gray-700 max-w-lg text-center whitespace-pre-wrap">
          {message}
        </p>
      )}

      {preview && (
        <div className="mt-4 border p-3 rounded bg-gray-50 w-full max-w-lg">
          <h3 className="font-semibold mb-2">📄 Nội dung trích xuất (preview):</h3>
          <pre className="text-sm whitespace-pre-wrap">{preview}</pre>
        </div>
      )}
    </div>
  )
}
