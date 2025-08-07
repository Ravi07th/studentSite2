import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
// import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Practice from "./Practice2.tsx";
// import UiHome from "./UiHome.tsx";
import UiHome from "@/components/ui_component/UiHome";
import Index1 from "./Index.tsx";
import HomePage from "@/components/Study.tsx";
import CompanyPage from "@/components/CompanyPage.tsx";
import QuestionPage from "@/components/QuestionPage.tsx";
import { PageLayout } from "./components/layout";
import { LayoutProvider } from "./contexts/LayoutContext";
import ExamPrep from "./pages/ExamPrep.tsx";
import TcsExam from "./pages/TcsExam.tsx";
import Contact from "./pages/Contact.tsx";
import ExamPatternsPage from "./pages/ExamPatternsPage.tsx";
import MNCExamPlatform from "./components/MNCExam/MNCExamPlatform.tsx";
import MNCExamSelection from "./components/MNCExam/MNCExamSelection.tsx";
import MNCExamInstructions from "./components/MNCExam/MNCExamInstructions.tsx";
import MNCExamInterface from "./components/MNCExam/MNCExamInterface.tsx";
import StudentNotesPage from "./components/student_notes/StudentNotesPage.tsx";
import BookmarksPage from "./components/student_notes/BookmarksPage.tsx";
import PdfViewerPage from "./components/student_notes/PdfViewerPage.tsx";
import ResumeBuilder from "./components/ResumeBuilder/index.tsx";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LayoutProvider>
      <BrowserRouter>
        <Routes>
          {/* Home Page */}
          <Route path="/" element={
            <PageLayout variant="full">
              <Index1 />
            </PageLayout>
          } />
          
          {/* MNC Exam Platform Routes */}
          <Route path="/mock-test" element={
            <PageLayout variant="full">
              <MNCExamSelection />
            </PageLayout>
          } />
          <Route path="/mock-test/:companyExamId" element={
            <PageLayout variant="full">
              <MNCExamInstructions />
            </PageLayout>
          } />
          <Route path="/mock-test/:companyExamId/exam" element={
            <PageLayout variant="content-only">
              <MNCExamInterface />
            </PageLayout>
          } />
          
          {/* Legacy MNC route redirects to new system */}
          <Route path="/mnc" element={<Navigate to="/mock-test" replace />} />
          
          {/* Practice and Testing Routes */}
          <Route path="/practice" element={
            <PageLayout variant="full">
              <Practice />
            </PageLayout>
          } />
          <Route path="/contact" element={
            <PageLayout variant="full">
              <Contact />
            </PageLayout>
          } />
          <Route path="/uiComponents" element={
            <PageLayout variant="full">
              <UiHome />
            </PageLayout>
          } />
          
          {/* Exam and Study Routes */}
          <Route path="/examPrep" element={
            <PageLayout variant="full">
              <ExamPrep />
            </PageLayout>
          } />
          <Route path="/exam-patterns" element={
            <PageLayout variant="full">
              <ExamPatternsPage />
            </PageLayout>
          } />
          <Route path="/exam-patterns/:companyId" element={
            <PageLayout variant="full">
              <ExamPatternsPage />
            </PageLayout>
          } />
          <Route path="/study" element={
            <PageLayout variant="full">
              <HomePage />
            </PageLayout>
          } />
          
          {/* Student Notes Routes */}
          <Route path="/student-notes" element={
            <PageLayout variant="full">
              <StudentNotesPage />
            </PageLayout>
          } />
          <Route path="/bookmarks" element={
            <PageLayout variant="full">
              <BookmarksPage />
            </PageLayout>
          } />
          <Route path="/pdf-viewer/:noteId" element={
            <PageLayout variant="full">
              <PdfViewerPage />
            </PageLayout>
          } />
          
          {/* Company and Question Routes */}
          <Route path="/company/:companyId" element={
            <PageLayout variant="full">
              <CompanyPage />
            </PageLayout>
          } />
          <Route path="/company/:companyId/question/:questionId" element={
            <PageLayout variant="full">
              <QuestionPage />
            </PageLayout>
          } />
          {
            <Route path="/resume-builder" element={
              <PageLayout variant="full">
                <ResumeBuilder />
              </PageLayout>
            } />
          }
          
          {/* 404 Route */}
          <Route path="*" element={
            <PageLayout variant="full">
              <NotFound />
            </PageLayout>
          } />
        </Routes>
      </BrowserRouter>
    </LayoutProvider>
  </QueryClientProvider>
);

export default App;
