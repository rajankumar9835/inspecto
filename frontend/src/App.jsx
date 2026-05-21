import { SignedIn, SignedOut } from '@clerk/clerk-react'
import Dashboard from './pages/Dashboard'
import LandingPage from './pages/LandingPage'

export default function App() {
  return (
    <>
      <SignedOut><LandingPage /></SignedOut>
      <SignedIn><Dashboard /></SignedIn>
    </>
  )
}