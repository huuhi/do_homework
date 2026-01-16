import type { Question, QuestionType } from "./types"

export function parseQuestionBank(content: string): Question[] {
  const questions: Question[] = []

  // Split by question numbers (e.g., "1.", "2.", etc.)
  const questionBlocks = content.split(/\n(?=\d+\.)/).filter((block) => block.trim())

  for (const block of questionBlocks) {
    const lines = block.split("\n").filter((line) => line.trim())
    if (lines.length === 0) continue

    // Extract question number and text
    const firstLine = lines[0]
    const questionMatch = firstLine.match(/^(\d+)\.\s*(.+)/)
    if (!questionMatch) continue

    const id = Number.parseInt(questionMatch[1])
    let questionText = questionMatch[2]

    //  Check if this is a judge question with answer in parentheses
    let answer = ""
    let type: QuestionType = "single"
    const options: string[] = []
    let explanation = ""

    // Check for judge question format: 题目内容（√）or（×）
    const judgeMatch = questionText.match(/^(.+?)([（(]([√×对错])[）)])/)
    if (judgeMatch) {
      type = "judge"
      questionText = judgeMatch[1].trim()
      const answerSymbol = judgeMatch[3]
      // Normalize answer to √ or ×
      answer = answerSymbol === "对" || answerSymbol === "√" ? "√" : "×"
      // Generate options for judge questions
      options.push("A. 正确")
      options.push("B. 错误")
    } else {
      // Parse regular questions with options
      for (let i = 1; i < lines.length; i++) {
        const line = lines[i].trim()

        // Parse options (A. B. C. D.)
        if (/^[A-D]\./.test(line)) {
          options.push(line)
        }
        // Parse answer
        else if (line.startsWith("答案：")) {
          answer = line.replace("答案：", "").trim()
        }
        // Parse explanation
        else if (line.startsWith("解析：")) {
          explanation = line.replace("解析：", "").trim()
        }
      }

      // Determine question type based on answer
      if (options.length > 0) {
        type = determineQuestionType(answer, options.length)
      }
    }

    // Parse explanation for all question types
    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim()
      if (line.startsWith("解析：")) {
        explanation = line.replace("解析：", "").trim()
        // Continue reading multi-line explanations
        for (let j = i + 1; j < lines.length; j++) {
          const nextLine = lines[j].trim()
          if (nextLine && !nextLine.startsWith("答案：") && !/^[A-D]\./.test(nextLine) && !/^\d+\./.test(nextLine)) {
            explanation += " " + nextLine
          } else {
            break
          }
        }
        break
      }
    }

    questions.push({
      id,
      type,
      question: questionText,
      options,
      answer,
      explanation: explanation || undefined,
    })
  }

  return questions
}

//  Improved question type determination based on answer format
function determineQuestionType(answer: string, optionCount: number): QuestionType {
  // Clean answer to only letters
  const cleanAnswer = answer.replace(/[^A-D]/g, "")

  // If answer has multiple letters, it's multiple choice
  if (cleanAnswer.length > 1) {
    return "multiple"
  }

  // If answer has one letter and there are options, it's single choice
  if (cleanAnswer.length === 1 && optionCount > 0) {
    return "single"
  }

  // Default to single choice
  return "single"
}

export async function loadQuestionBank(fileName: string): Promise<Question[]> {
  try {
    const response = await fetch(`/question-banks/${fileName}`)
    if (!response.ok) throw new Error("Failed to load question bank")

    const content = await response.text()
    return parseQuestionBank(content)
  } catch (error) {
    console.error("Error loading question bank:", error)
    return []
  }
}
