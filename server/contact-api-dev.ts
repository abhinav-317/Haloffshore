import type { IncomingMessage, ServerResponse } from "node:http"
import handler from "../api/contact.ts"
import type { ApiRequest, ApiResponse } from "../api/controller/http-types.js"

const MAX_BODY_BYTES = 32_000

function readBodyLimited(req: IncomingMessage): Promise<string> {
  return new Promise((resolve, reject) => {
    const chunks: Buffer[] = []
    let total = 0
    req.on("data", (chunk) => {
      const buffer = Buffer.from(chunk)
      total += buffer.length
      if (total > MAX_BODY_BYTES) {
        req.destroy()
        reject(new Error("payload_too_large"))
        return
      }
      chunks.push(buffer)
    })
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")))
    req.on("error", reject)
  })
}

function sendJson(res: ServerResponse, status: number, body: unknown) {
  res.statusCode = status
  res.setHeader("Content-Type", "application/json")
  res.end(JSON.stringify(body))
}

export function contactApiDevMiddleware() {
  return async (req: IncomingMessage, res: ServerResponse, next: (err?: unknown) => void) => {
    const pathOnly = (req.url ?? "").split("?")[0] ?? ""
    if (pathOnly !== "/api/contact") {
      next()
      return
    }

    try {
      let body: string | undefined
      if (req.method === "POST") {
        body = await readBodyLimited(req)
      }
      const apiReq: ApiRequest = {
        method: req.method,
        headers: Object.fromEntries(
          Object.entries(req.headers).map(([key, value]) => [key, Array.isArray(value) ? value.join(",") : value]),
        ),
        body,
      }
      const apiRes: ApiResponse = {
        setHeader: (name, value) => res.setHeader(name, value),
        status: (code) => {
          res.statusCode = code
          return apiRes
        },
        json: (payload) => sendJson(res, res.statusCode || 200, payload),
        end: (payload) => res.end(payload),
      }
      await handler(apiReq, apiRes)
    } catch (error) {
      if (error instanceof Error && error.message === "payload_too_large") {
        sendJson(res, 413, { error: "payload_too_large" })
        return
      }
      next(error)
    }
  }
}
