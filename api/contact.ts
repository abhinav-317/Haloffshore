import { Resend } from "resend"
import type { ApiRequest, ApiResponse } from "./controller/http-types.js"

const MAX_BODY_BYTES = 32_000
const DEFAULT_TO_EMAIL = "abhinav.tiwari@xarka.in"
const DEFAULT_FROM_EMAIL = "HAL Offshore <noreply@haloffshore.in>"
const MAX_LENGTHS = {
  name: 120,
  company: 160,
  email: 254,
  phone: 50,
  subject: 120,
  message: 5_000,
} as const

type ContactPayload = {
  name?: unknown
  company?: unknown
  email?: unknown
  phone?: unknown
  subject?: unknown
  message?: unknown
  website_url?: unknown
}

type ContactData = Record<keyof typeof MAX_LENGTHS, string>

function readBody(body: unknown): ContactPayload | null {
  if (body && typeof body === "object") return body as ContactPayload
  if (typeof body !== "string" || new TextEncoder().encode(body).byteLength > MAX_BODY_BYTES) return null

  try {
    const parsed: unknown = JSON.parse(body)
    return parsed && typeof parsed === "object" ? parsed as ContactPayload : null
  } catch {
    return null
  }
}

function clean(value: unknown): string {
  return typeof value === "string" ? value.trim() : ""
}

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[character] ?? character)
}

function validate(payload: ContactPayload): { data?: ContactData; error?: string; status?: number } {
  if (clean(payload.website_url)) return { error: "invalid_request", status: 400 }

  const data = {
    name: clean(payload.name),
    company: clean(payload.company),
    email: clean(payload.email),
    phone: clean(payload.phone),
    subject: clean(payload.subject),
    message: clean(payload.message),
  }

  const requiredFields: Array<keyof Pick<ContactData, "name" | "email" | "subject" | "message">> = [
    "name", "email", "subject", "message",
  ]
  if (requiredFields.some((field) => !data[field])) return { error: "missing_required_fields", status: 400 }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return { error: "invalid_email", status: 400 }
  if (Object.entries(MAX_LENGTHS).some(([field, max]) => data[field as keyof ContactData].length > max)) {
    return { error: "input_too_long", status: 413 }
  }

  return { data }
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST")
    res.status(405).json({ success: false, message: "Method not allowed." })
    return
  }

  const payload = readBody(req.body)
  if (!payload) {
    res.status(400).json({ success: false, message: "Invalid request body." })
    return
  }

  const validation = validate(payload)
  if (!validation.data) {
    res.status(validation.status ?? 400).json({ success: false, message: "Please check the submitted form data." })
    return
  }

  const apiKey = process.env.RESEND_API_KEY
  const toEmail = process.env.CONTACT_TO_EMAIL?.trim() || DEFAULT_TO_EMAIL
  const fromEmail = process.env.CONTACT_FROM_EMAIL?.trim() || DEFAULT_FROM_EMAIL
  if (!apiKey || !fromEmail.toLowerCase().includes("@haloffshore.in")) {
    console.error("Contact email is not configured")
    res.status(500).json({ success: false, message: "Unable to send your message. Please try again later." })
    return
  }

  const { data } = validation
  const resend = new Resend(apiKey)
  const subjectLabel = data.subject.replace(/[-_]/g, " ")
  const text = [
    "New Contact Form Submission",
    "",
    `Name: ${data.name}`,
    `Email: ${data.email}`,
    `Phone: ${data.phone || "Not provided"}`,
    `Company: ${data.company || "Not provided"}`,
    `Subject: ${subjectLabel}`,
    "",
    "Message:",
    data.message,
  ].join("\n")
  const html = `<h2>New Contact Form Submission</h2><p><strong>Name:</strong> ${escapeHtml(data.name)}<br><strong>Email:</strong> ${escapeHtml(data.email)}<br><strong>Phone:</strong> ${escapeHtml(data.phone || "Not provided")}<br><strong>Company:</strong> ${escapeHtml(data.company || "Not provided")}<br><strong>Subject:</strong> ${escapeHtml(subjectLabel)}</p><p><strong>Message:</strong></p><p>${escapeHtml(data.message).replace(/\n/g, "<br>")}</p>`

  try {
    const result = await resend.emails.send({
      from: fromEmail,
      to: toEmail,
      replyTo: data.email,
      subject: "New Contact Form Submission — HAL Offshore",
      text,
      html,
    })
    if (result.error) {
      console.error("Resend contact email error", result.error)
      const isNetworkError = result.error.statusCode === null
      console.error(isNetworkError ? "Resend service is unreachable" : "Resend rejected contact email")
      res.status(500).json({ success: false, message: "Unable to send your message. Please try again later." })
      return
    }
    res.status(200).json({ success: true, message: "Your message has been sent successfully." })
  } catch (error) {
    if (error instanceof Error) {
      const resendError = error as Error & { statusCode?: number | null }
      console.error("Resend Contact API Error:", {
        name: resendError.name,
        message: resendError.message,
        ...(resendError.statusCode !== undefined ? { statusCode: resendError.statusCode } : {}),
      })
    } else {
      console.error("Resend Contact API Error:", error)
    }
    res.status(500).json({ success: false, message: "Unable to send your message. Please try again later." })
  }
}
