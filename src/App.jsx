import React from 'react'
import { Routes, Route, Navigate, useOutletContext } from 'react-router-dom'
import { PublicLayout, PlatformPage, Workspace } from './components/Layout'
import HomePage from './pages/HomePage'
import ProofPage from './pages/ProofPage'
import ServicesPage from './pages/ServicesPage'
import PhilosophyPage from './pages/PhilosophyPage'
import ProcessPage from './pages/ProcessPage'
import CasesPage from './pages/CasesPage'
import ContactPage from './pages/ContactPage'
import Apply from './pages/Apply'
import { Login, Verify, Policy, NotFound } from './pages/PlatformPublic'
import { StudentOverview, StudentLearning, StudentCheckins, StudentProject, StudentAssessments, StudentCertificates, StudentAccount } from './pages/Student'
import { AdminOverview, AdminStudents, AdminReviews, AdminLearning, AdminProjects, AdminAssessments, AdminPayments, AdminCertificates, AdminCommunications, AdminSettings } from './pages/Admin'
import { Alert, Button } from './components/UI'

function OriginalPage({ component: Page }) { const {onEnroll} = useOutletContext(); return <Page onBookClick={onEnroll} /> }
class ErrorBoundary extends React.Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? <div className="platform-scope container section"><Alert type="warning" title="This page could not render.">Your saved work remains on the server. Reload to try again.</Alert><Button onClick={() => window.location.reload()}>Reload</Button></div> : this.props.children }
}
export default function App() {
  return <ErrorBoundary><Routes>
    <Route element={<PublicLayout />}>
      <Route index element={<OriginalPage component={HomePage} />} />
      <Route path="programs" element={<OriginalPage component={ProofPage} />} />
      <Route path="specializations" element={<OriginalPage component={ServicesPage} />} />
      <Route path="approach" element={<OriginalPage component={PhilosophyPage} />} />
      <Route path="process" element={<OriginalPage component={ProcessPage} />} />
      <Route path="projects" element={<OriginalPage component={CasesPage} />} />
      <Route path="contact" element={<OriginalPage component={ContactPage} />} />
      <Route path="proof" element={<Navigate to="/programs" replace />} />
      <Route path="services" element={<Navigate to="/specializations" replace />} />
      <Route path="philosophy" element={<Navigate to="/approach" replace />} />
      <Route path="cases" element={<Navigate to="/projects" replace />} />
      <Route element={<PlatformPage />}>
        <Route path="apply" element={<Apply />} /><Route path="login" element={<Login />} />
        <Route path="verify" element={<Verify />} /><Route path="verify/:id" element={<Verify />} />
        <Route path="privacy" element={<Policy kind="privacy" />} /><Route path="terms" element={<Policy kind="terms" />} /><Route path="refund-policy" element={<Policy kind="refund" />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Route>
    <Route path="dashboard" element={<Workspace />}>
      <Route index element={<StudentOverview />} /><Route path="learning" element={<StudentLearning />} /><Route path="checkins" element={<StudentCheckins />} /><Route path="project" element={<StudentProject />} /><Route path="assessments" element={<StudentAssessments />} /><Route path="certificates" element={<StudentCertificates />} /><Route path="account" element={<StudentAccount />} />
    </Route>
    <Route path="admin" element={<Workspace admin />}>
      <Route index element={<AdminOverview />} /><Route path="students" element={<AdminStudents />} /><Route path="reviews" element={<AdminReviews />} /><Route path="learning" element={<AdminLearning />} /><Route path="projects" element={<AdminProjects />} /><Route path="assessments" element={<AdminAssessments />} /><Route path="payments" element={<AdminPayments />} /><Route path="certificates" element={<AdminCertificates />} /><Route path="communications" element={<AdminCommunications />} /><Route path="settings" element={<AdminSettings />} />
    </Route>
  </Routes></ErrorBoundary>
}
