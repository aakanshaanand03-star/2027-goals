import { MotionConfig } from 'framer-motion'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from './components/AppShell'
import { GreetingSplash } from './components/GreetingSplash'
import { ThemeProvider } from './components/ThemeProvider'
import { WelcomeScreen } from './components/WelcomeScreen'
import { ChaptersPage } from './pages/ChaptersPage'
import { SettingsPage } from './pages/SettingsPage'
import { TodayPage } from './pages/TodayPage'
import { YearPage } from './pages/YearPage'
import { usePlanStore } from './store/usePlanStore'

export default function App() {
  const name = usePlanStore((s) => s.profile.name)

  return (
    <ThemeProvider>
      {/* reducedMotion="user": animations are toned down for people who turned on "reduce motion". */}
      <MotionConfig reducedMotion="user">
        {!name ? (
          <WelcomeScreen />
        ) : (
          <>
            <GreetingSplash name={name} />
            <Routes>
              <Route element={<AppShell />}>
                <Route index element={<YearPage />} />
                <Route path="chapters" element={<ChaptersPage />} />
                <Route path="today" element={<TodayPage />} />
                <Route path="settings" element={<SettingsPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Route>
            </Routes>
          </>
        )}
      </MotionConfig>
    </ThemeProvider>
  )
}
