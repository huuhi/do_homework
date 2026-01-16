"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { getStorageData, setSelectedBank } from "@/lib/storage"
import { BookOpen, ChevronRight } from "lucide-react"

interface BankInfo {
  name: string
  fileName: string
  description: string
}

const availableBanks: BankInfo[] = [
  {
    name: "理论题库",
    fileName: "理论题库-QO4D6.md",
    description: "包含单选题、多选题和判断题的综合理论题库",
  },
]

export default function HomePage() {
  const router = useRouter()
  const [selectedBank, setSelectedBankState] = useState<string | null>(null)

  useEffect(() => {
    const data = getStorageData()
    setSelectedBankState(data.selectedBank)
  }, [])

  const handleSelectBank = (bank: BankInfo) => {
    setSelectedBank(bank.fileName)
    router.push(`/practice/${encodeURIComponent(bank.fileName)}`)
  }

  const handleContinue = () => {
    if (selectedBank) {
      router.push(`/practice/${encodeURIComponent(selectedBank)}`)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/20">
      <div className="container max-w-4xl mx-auto px-4 py-12">
        <div className="text-center mb-12">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary/10 mb-4">
            <BookOpen className="h-8 w-8 text-primary" />
          </div>
          <h1 className="text-4xl font-bold mb-3">刷题系统</h1>
          <p className="text-lg text-muted-foreground">选择题库开始练习，系统会自动保存你的学习进度</p>
        </div>

        {selectedBank && (
          <Card className="mb-8 border-primary/50 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-lg">继续上次的练习</CardTitle>
              <CardDescription>{availableBanks.find((b) => b.fileName === selectedBank)?.name}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button onClick={handleContinue} className="w-full">
                继续练习
                <ChevronRight className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        )}

        <div className="space-y-4">
          <h2 className="text-xl font-semibold mb-4">选择题库</h2>
          {availableBanks.map((bank) => (
            <Card
              key={bank.fileName}
              className="hover:border-primary/50 transition-colors cursor-pointer"
              onClick={() => handleSelectBank(bank)}
            >
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  {bank.name}
                  <ChevronRight className="h-5 w-5 text-muted-foreground" />
                </CardTitle>
                <CardDescription>{bank.description}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
