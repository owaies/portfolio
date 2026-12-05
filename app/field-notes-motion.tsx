"use client"

import { useEffect } from "react"
import { bindNotebook } from "./notebook-interactions"

export default function FieldNotesMotion() {
  useEffect(() => {
    const book = document.querySelector<HTMLElement>(".field-notes")
    if (book) return bindNotebook(book)
  }, [])
  return null
}
