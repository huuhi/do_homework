"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter, useParams } from "next/navigation"
import type { Question, FilterMode } from "@/lib/types"
import { loadQuestionBank } from "@/lib/question-parser"
import { getProgress, recordAnswer, toggleBookmark as toggleBookmarkStorage, updateCurrentIndex } from "@/lib/storage"
import { QuestionCard } from "@/components/question-card"
import { ProgressBar } from "@/components/progress-bar"
import { StatisticsPanel } from "@/components/statistics-panel"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChevronLeft, ChevronRight, Home } from "lucide-react"

export default function PracticePage() {
  const router = useRouter()
  const params = useParams()
  const bankId = decodeURIComponent(params.bank as string)
  const bankFileName = bankId.endsWith(".md") ? bankId : `${bankId}.md`

  const [questions, setQuestions] = useState<Question[]>([])
  const [filteredQuestions, setFilteredQuestions] = useState<Question[]>([])
  const [currentIndex, setCurrentIndex] = useState(0)
  const [filterMode, setFilterMode] = useState<FilterMode>("all")
  const [loading, setLoading] = useState(true)
  const [progress, setProgress] = useState(getProgress(bankFileName))
  const prevFilterMode = useRef<FilterMode>(filterMode)
  const prevQuestionsLength = useRef<number>(0)

  useEffect(() => {
    async function loadQuestions() {
      setLoading(true)
      const loadedQuestions = await loadQuestionBank(bankFileName)
      setQuestions(loadedQuestions)
      setLoading(false)

      const savedProgress = getProgress(bankFileName)
      setProgress(savedProgress)
      setCurrentIndex(savedProgress.currentIndex)
    }

    loadQuestions()
  }, [bankFileName])

  useEffect(() => {
    if (questions.length === 0) return

    let filtered = [...questions]

    switch (filterMode) {
      case "unanswered":
        filtered = questions.filter((q) => !progress.completed.includes(q.id))
        break
      case "wrong":
        filtered = questions.filter((q) => progress.wrong[q.id])
        break
      case "bookmarked":
        filtered = questions.filter((q) => progress.bookmarked.includes(q.id))
        break
      case "single":
        filtered = questions.filter((q) => q.type === "single")
        break
      case "multiple":
        filtered = questions.filter((q) => q.type === "multiple")
        break
      case "judge":
        filtered = questions.filter((q) => q.type === "judge")
        break
    }

    setFilteredQuestions(filtered)

    // Only reset to first when filterMode changed or questions list changed (new load)
    if (prevFilterMode.current !== filterMode || prevQuestionsLength.current !== questions.length) {
      setCurrentIndex(0)
    } else {
      // Otherwise keep currentIndex but clamp to the new filtered length
      setCurrentIndex((idx) => Math.min(idx, Math.max(0, filtered.length - 1)))
    }

    prevFilterMode.current = filterMode
    prevQuestionsLength.current = questions.length
  }, [filterMode, questions, progress])

  const handleAnswer = (isCorrect: boolean, selected: string[]) => {
    const currentQuestion = filteredQuestions[currentIndex]
    if (!currentQuestion) return

    recordAnswer(bankFileName, currentQuestion.id, isCorrect, selected)
    setProgress(getProgress(bankFileName))
  }

  const handleNext = () => {
    if (currentIndex < filteredQuestions.length - 1) {
      const newIndex = currentIndex + 1
      setCurrentIndex(newIndex)
      updateCurrentIndex(bankFileName, newIndex)
    }
  }

  const handlePrevious = () => {
    if (currentIndex > 0) {
      const newIndex = currentIndex - 1
      setCurrentIndex(newIndex)
      updateCurrentIndex(bankFileName, newIndex)
    }
  }

  const handleToggleBookmark = () => {
    const currentQuestion = filteredQuestions[currentIndex]
    if (!currentQuestion) return

    toggleBookmarkStorage(bankFileName, currentQuestion.id)
    setProgress(getProgress(bankFileName))
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-muted-foreground">加载题库中...</p>
        </div>
      </div>
    )
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-lg text-muted-foreground mb-4">未找到题目</p>
          <Button onClick={() => router.push("/")}>返回首页</Button>
        </div>
      </div>
    )
  }

  const currentQuestion = filteredQuestions[currentIndex]
  const isBookmarked = currentQuestion ? progress.bookmarked.includes(currentQuestion.id) : false

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Button variant="ghost" onClick={() => router.push("/")} className="gap-2">
            <Home className="h-4 w-4" />
            返回首页
          </Button>

          <div className="flex gap-2">
            <Select value={filterMode} onValueChange={(value) => setFilterMode(value as FilterMode)}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全部题目</SelectItem>
                <SelectItem value="unanswered">未做题目</SelectItem>
                <SelectItem value="wrong">错题集</SelectItem>
                <SelectItem value="bookmarked">收藏题目</SelectItem>
                <SelectItem value="single">单选题</SelectItem>
                <SelectItem value="multiple">多选题</SelectItem>
                <SelectItem value="judge">判断题</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="mb-8">
          <StatisticsPanel
            total={questions.length}
            completed={progress.completed.length}
            correct={progress.correct.length}
            wrong={Object.keys(progress.wrong).length}
            bookmarked={progress.bookmarked.length}
          />
        </div>

        <div className="mb-6">
          <ProgressBar
            current={progress.completed.length}
            total={questions.length}
            correct={progress.correct.length}
            wrong={Object.keys(progress.wrong).length}
          />
        </div>

        {filteredQuestions.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-lg text-muted-foreground mb-4">
              {filterMode === "unanswered" && "没有未做的题目"}
              {filterMode === "wrong" && "没有错题"}
              {filterMode === "bookmarked" && "没有收藏的题目"}
              {filterMode === "single" && "没有单选题"}
              {filterMode === "multiple" && "没有多选题"}
              {filterMode === "judge" && "没有判断题"}
            </p>
            <Button onClick={() => setFilterMode("all")}>查看全部题目</Button>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <QuestionCard
                key={currentQuestion.id}
                question={currentQuestion}
                onAnswer={handleAnswer}
                isBookmarked={isBookmarked}
                onToggleBookmark={handleToggleBookmark}
                // restore user's last selection if available
                initialSelected={progress.answers?.[currentQuestion.id]?.selected}
                initialShowResult={progress.completed.includes(currentQuestion.id)}
                initialIsCorrect={progress.answers?.[currentQuestion.id]?.isCorrect}
              />
            </div>

            <div className="flex items-center justify-between">
              <Button
                variant="outline"
                onClick={handlePrevious}
                disabled={currentIndex === 0}
                className="gap-2 bg-transparent"
              >
                <ChevronLeft className="h-4 w-4" />
                上一题
              </Button>

              <span className="text-sm text-muted-foreground">
                {currentIndex + 1} / {filteredQuestions.length}
              </span>

              <Button
                variant="outline"
                onClick={handleNext}
                disabled={currentIndex === filteredQuestions.length - 1}
                className="gap-2 bg-transparent"
              >
                下一题
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
