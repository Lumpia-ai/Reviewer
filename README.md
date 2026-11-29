# 🎓 Revio - Smart Web Reviewer & Quiz Generator

**Revio** is a modern, responsive web application that turns any lecture slides, notes, syllabi, or textbooks into interactive study quizzes, flashcards, and timed mock exams.

---

## ✨ Features

- **Multi-File Batch Upload**:
  - **PowerPoint Slides** (`.pptx`) - extracts text and slide contents directly via XML parsing.
  - **PDF Documents** (`.pdf`) - full page-by-page text extraction powered by PDF.js.
  - **Word Documents** (`.docx`) - text extraction powered by Mammoth.
  - **Plain Text & Markdown** (`.txt`, `.md`) - quick and lightweight.
  - **100% Privacy**: All document parsing is handled on the client in your browser.

- **Hybrid Question Generation**:
  - **Smart Offline Extractor**: Generates questions instantly without any API keys or network connection by analyzing definitions, cloze deletions, facts, and key concepts.
  - **Gemini AI Engine**: Optional Google Gemini integration (`gemini-1.5-flash`, `gemini-2.0-flash`, or `gemini-1.5-pro`) for deep conceptual questions, explanations, and realistic distractors.

- **Multiple Review Modes**:
  1. **Practice Quiz**: Question-by-question review with instant feedback, explanations, and bookmarking.
  2. **Timed Mock Exam**: Real exam simulation with countdown timer, question palette navigation, review of flagged questions, and a final score card.
  3. **Flashcards**: 3D animated flip cards for active recall with "Got It" vs "Review Again" self-assessment tracking.
  4. **Question Bank**: Search, filter by type or source document, add custom questions, and export in **JSON**, **CSV**, or **Anki Deck** formats.

---

## 🚀 How to Run the App

1. **Start the local development server:**
   ```bash
   npm run dev
   ```

2. Open your browser and navigate to:
   ```
   http://localhost:5173
   ```

3. **Try it out in 1 click:**
   - Click the **"Try Sample Notes"** button on the home screen to instantly load sample Computer Networks notes.
   - Click **"Generate Questions"** to create an interactive quiz or flashcard deck immediately!

---

## 🛠️ Built With
- **React 18** + **TypeScript**
- **Vite 6**
- **Tailwind CSS**
- **Lucide Icons**
- **PDF.js**, **Mammoth**, **JSZip** (File parsers)
- **Canvas-Confetti**
