import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Capacitor } from '@capacitor/core'
import { StoreProvider } from './app/store'
import Site from './site/Site'
import Shell from './app/Shell'
import { Login, Signup } from './app/Auth'
import { Pass, Plans, Pay } from './app/Member'
import { Scan, Members, MemberDetail, Payments } from './app/Admin'

export default function App() {
  return (
    <StoreProvider>
      <HashRouter>
        <Routes>
          {/* Inside the APK there is no marketing site, go straight to the app. */}
          <Route path="/" element={Capacitor.isNativePlatform() ? <Navigate to="/app/login" replace /> : <Site />} />
          <Route path="/app" element={<Navigate to="/app/login" replace />} />
          <Route path="/app/login" element={<Login />} />
          <Route path="/app/signup" element={<Signup />} />
          <Route path="/app/member" element={<Shell role="member" />}>
            <Route index element={<Pass />} /><Route path="plans" element={<Plans />} /><Route path="pay/:planId" element={<Pay />} />
          </Route>
          <Route path="/app/admin" element={<Shell role="staff" />}>
            <Route index element={<Scan />} /><Route path="members" element={<Members />} /><Route path="members/:id" element={<MemberDetail />} /><Route path="payments" element={<Payments />} />
          </Route>
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </HashRouter>
    </StoreProvider>
  )
}
