import { Suspense } from 'react'
import { GameContainer } from '@/components/game/GameContainer'
import { ToastProvider } from '@/components/ui/toast'

function GameContent() {
  return <GameContainer />
}

export default function GamePage() {
  return (
    <ToastProvider>
      <Suspense fallback={
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="w-8 h-8 border-2 border-gray-300 border-t-blue-600 rounded-full animate-spin mx-auto mb-4" />
            <div className="text-gray-600">Loading...</div>
          </div>
        </div>
      }>
        <GameContent />
      </Suspense>
    </ToastProvider>
  )
}