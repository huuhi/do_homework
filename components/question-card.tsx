"use client"

import { useState, useEffect } from "react"
import type { Question } from "@/lib/types"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { CheckCircle2, XCircle, BookmarkIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface QuestionCardProps {
  question: Question
  // onAnswer now receives whether correct and the selected option letters
  onAnswer: (isCorrect: boolean, selected: string[]) => void
  isBookmarked: boolean
  onToggleBookmark: () => void
  // initial state restored from storage (optional)
  initialSelected?: string[]
  initialShowResult?: boolean
  initialIsCorrect?: boolean
}

export function QuestionCard({
  question,
  onAnswer,
  isBookmarked,
  onToggleBookmark,
  initialSelected,
  initialShowResult,
  initialIsCorrect,
}: QuestionCardProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([])
  const [showResult, setShowResult] = useState(false)
  const [isCorrect, setIsCorrect] = useState(false)

  // reset when question changes
  useEffect(() => {
    // when question changes, restore initial state if provided
    setSelectedAnswers(initialSelected ?? [])
    setShowResult(initialShowResult ?? false)
    setIsCorrect(initialIsCorrect ?? false)
  }, [question.id])

  const handleOptionClick = (option: string) => {
    if (showResult) return

    const optionLetter = option.charAt(0)

    if (question.type === "single" || question.type === "judge") {
      // For single choice and judge, submit immediately
      setSelectedAnswers([optionLetter])
      checkAnswer([optionLetter])
    } else {
      // For multiple choice, allow multiple selections
      setSelectedAnswers((prev) => {
        if (prev.includes(optionLetter)) {
          return prev.filter((a) => a !== optionLetter)
        } else {
          return [...prev, optionLetter]
        }
      })
    }
  }

  const checkAnswer = (answers: string[]) => {
    // Normalize user answers for comparison.
    // For judge questions the stored correct answer is "√" or "×",
    // but the options are labeled "A. 正确" / "B. 错误", so map A->√, B->× for comparison.
    let normalized = answers.slice()
    if (question.type === "judge") {
      normalized = answers.map((a) => (a === "A" ? "√" : a === "B" ? "×" : a))
    }

    const userAnswer = normalized.sort().join("")
    const correctAnswer = question.answer.replace(/[^A-D√×对错]/g, "")
    const correct = userAnswer === correctAnswer

    setIsCorrect(correct)
    setShowResult(true)
    onAnswer(correct, answers)
  }

  const handleSubmit = () => {
    if (selectedAnswers.length === 0) return
    checkAnswer(selectedAnswers)
  }

  const getOptionStyle = (option: string) => {
    const optionLetter = option.charAt(0)

    if (!showResult) {
      return selectedAnswers.includes(optionLetter)
        ? "border-primary bg-primary/10"
        : "border-border hover:border-primary/50"
    }
    const correctAnswer = question.answer.replace(/[^A-D√×对错]/g, "")

    // For judge questions map option letter to symbol for comparison
    const optionComparisonValue = question.type === "judge" ? (optionLetter === "A" ? "√" : optionLetter === "B" ? "×" : optionLetter) : optionLetter
    const isCorrectOption = correctAnswer.includes(optionComparisonValue)
    const isSelected = selectedAnswers.includes(optionLetter)

    if (isCorrectOption) {
      return "border-green-500 bg-green-50 dark:bg-green-950/30"
    }
    if (isSelected && !isCorrectOption) {
      return "border-red-500 bg-red-50 dark:bg-red-950/30"
    }
    return "border-border opacity-50"
  }

  return (
    <Card className="w-full">
      <CardHeader className="flex flex-row items-start justify-between space-y-0">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-xs font-medium px-2 py-1 rounded-full bg-primary/10 text-primary">
              {question.type === "single" && "单选题"}
              {question.type === "multiple" && "多选题"}
              {question.type === "judge" && "判断题"}
            </span>
            <span className="text-sm text-muted-foreground">题目 {question.id}</span>
          </div>
          <h3 className="text-lg font-medium leading-relaxed">{question.question}</h3>
        </div>
        <Button variant="ghost" size="icon" onClick={onToggleBookmark} className="shrink-0">
          <BookmarkIcon className={cn("h-5 w-5", isBookmarked && "fill-primary text-primary")} />
        </Button>
      </CardHeader>

      <CardContent className="space-y-3">
        {question.options.map((option, index) => (
          <button
            key={index}
            onClick={() => handleOptionClick(option)}
            disabled={showResult}
            className={cn(
              "w-full text-left p-4 rounded-lg border-2 transition-all",
              getOptionStyle(option),
              !showResult && "cursor-pointer",
            )}
          >
            {option}
          </button>
        ))}

        {question.type === "multiple" && !showResult && (
          <Button onClick={handleSubmit} disabled={selectedAnswers.length === 0} className="w-full">
            提交答案
          </Button>
        )}

        {showResult && (
          <div className="mt-6 space-y-4">
            <div
              className={cn(
                "flex items-center gap-2 p-4 rounded-lg",
                isCorrect
                  ? "bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400"
                  : "bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400",
              )}
            >
              {isCorrect ? (
                <>
                  <CheckCircle2 className="h-5 w-5" />
                  <span className="font-medium">回答正确！</span>
                </>
              ) : (
                <>
                  <XCircle className="h-5 w-5" />
                  <span className="font-medium">回答错误</span>
                </>
              )}
            </div>

            <div className="p-4 bg-muted rounded-lg space-y-2">
              <p className="text-sm font-medium">正确答案：{question.answer}</p>
              {question.explanation && (
                <p className="text-sm text-muted-foreground leading-relaxed">
                  <span className="font-medium">解析：</span>
                  {question.explanation}
                </p>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
