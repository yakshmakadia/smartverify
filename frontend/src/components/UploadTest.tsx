import { useState } from "react";
import type { ChangeEvent } from "react";

const API = import.meta.env.VITE_API_BASE_URL as string | undefined;

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = ["application/pdf", "image/jpeg", "image/png"];

export default function UploadTest() {
    const [log, setLog] = useState<string[]>([]);
    const add = (m: string) => setLog((l) => [...l, m]);

    async function handleFile(e: ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        if (!file) return;
        setLog([]);

        add("API base = " + API);
        if (!API) return add("API is undefined. Check .env.local and restart the dev server");
        if (!ALLOWED.includes(file.type)) return add("Unsupported type: " + (file.type || "unknown"));
        if (file.size > MAX_BYTES) return add("File exceeds 10 MB");

        try {
            // 1) Ask Lambda for a presigned URL
            const r = await fetch(`${API}/upload-url`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    employee_id: "EMP001",
                    doc_type: "pan",
                    filename: file.name,
                    content_type: file.type,
                }),
            });
            const info = await r.json();
            if (!r.ok) return add("Lambda error: " + JSON.stringify(info));
            add("1) Got presigned URL, key = " + info.key);

            // 2) PUT the file straight to S3
            const up = await fetch(info.upload_url, {
                method: "PUT",
                headers: { "Content-Type": file.type },
                body: file,
            });
            add("2) S3 PUT status = " + up.status + " (200 = stored)");
            if (!up.ok) return add(await up.text());

            // 3) Confirm it is in S3
            const c = await fetch(`${API}/check-upload?key=${encodeURIComponent(info.key)}`);
            add("3) check-upload: " + JSON.stringify(await c.json()));
        } catch (err) {
            add("Request failed: " + (err as Error).message + " (open DevTools > Console)");
        }
    }

    return (
        <div style={{ padding: 16 }}>
            <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={handleFile} />
            <pre>{log.join("\n")}</pre>
        </div>
    );
}