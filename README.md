# SmartVerify

SmartVerify is an employee onboarding and document verification web application built with React, TypeScript, Vite, and Tailwind CSS. It provides separate portals for HR Administrators and Employees and is structured to connect to a Python AWS Lambda backend via `VITE_API_BASE_URL` (using browser `localStorage` persistence when no backend URL is configured).

## Technologies Used

- TypeScript and React 18 (`.ts`, `.tsx`)
- Vite (dev server and production bundler)
- Tailwind CSS and PostCSS
- jsPDF (HR verification PDF export)
- Lucide React (UI icons)

## Project Structure

- `package.json`: Root scripts (`dev`, `build`, `install:all`) that run the frontend workspace.
- `frontend/index.html`: HTML entry page.
- `frontend/vite.config.ts`: Vite configuration (dev server on port 3000).
- `frontend/tailwind.config.js` and `frontend/postcss.config.js`: Tailwind CSS and PostCSS setup.
- `frontend/src/main.tsx`: React entry point.
- `frontend/src/App.tsx`: Root component that wires `ThemeProvider`, `AuthProvider`, `Navbar`, role-based dashboards, and the footer.
- `frontend/src/assets/`: Static images and logos bundled by Vite.
- `frontend/src/types/index.ts`: TypeScript types for employees, documents, verification summaries, and HR-to-Employee requests.
- `frontend/src/context/AuthContext.tsx`: Authentication state (`user`, `login`, `logout`) stored in `localStorage`.
- `frontend/src/context/ThemeContext.tsx`: Enforces light mode across the application.
- `frontend/src/services/api.ts`: API client supporting `VITE_API_BASE_URL` for Python AWS Lambda endpoints, with `localStorage` fallback for local testing.
- `frontend/src/pages/LoginPage.tsx`: Landing page with workspace selection (HR Administration and Employee Portal) and login forms.
- `frontend/src/pages/HRDashboard.tsx`: HR dashboard with onboarding metrics, candidate table, credential viewer, employee removal, and Employee Request Management.
- `frontend/src/pages/EmployeeReviewDetail.tsx`: HR candidate detail view for reviewing documents, exporting PDF reports, and approving, requesting corrections, or rejecting onboarding.
- `frontend/src/pages/EmployeeDashboard.tsx`: Employee portal displaying profile progress, Requests and Instructions, and the Required Document Checklist.
- `frontend/src/components/Navbar.tsx`: Top navigation bar with portal indicator and logout menu.
- `frontend/src/components/CloudThatLogo.tsx`: Reusable CloudThat logo and text component.
- `frontend/src/components/EmployeeRequestManagement.tsx`: HR interface to create onboarding requests with temporary credentials and send follow-up requests.
- `frontend/src/components/RequestsAndInstructionsSection.tsx`: Employee interface showing HR requests grouped into Pending, Completed, Historical, and All tabs.
- `frontend/src/components/DocumentCard.tsx`: Document checklist card with Inspect Document, Upload, and Re-Upload actions.
- `frontend/src/components/DocumentUploadModal.tsx`: File upload modal supporting drag-and-drop and file selection.
- `frontend/src/components/DocumentPreviewModal.tsx`: Modal to inspect uploaded images and PDFs.
- `frontend/src/components/HRVerificationReport.tsx` and `frontend/src/components/CrossVerificationMatrix.tsx`: HR verification report and cross-document check views.
- `frontend/src/components/VerificationBadge.tsx`: Status badge component.
- `frontend/src/components/reactbits/`: Reusable UI animation and layout helper components.
- `frontend/src/utils/reportExporter.ts`: Generates downloadable PDF reports for HR.

## Application Workflow

1. Workspace Selection and Login:
   Users land on the workspace selection page and choose either HR Administration or Employee Portal.
2. HR Onboarding Request Creation:
   HR logs in and uses Employee Request Management to create an onboarding request by entering the employee name, temporary email address, temporary password, designation, department, joining date, priority, and onboarding instructions.
3. Credential Management and Follow-up Requests:
   HR can view or copy any employee's ID, temporary email, and temporary password from the Credentials button, send follow-up requests (document re-upload, document correction, profile update, additional verification, missing information, or general instructions), or remove an employee from the system.
4. Employee Portal and Requests:
   The employee signs in using the temporary email and password assigned by HR. Their dashboard displays the Requests and Instructions section (with Pending, Completed, and Historical views) along with the Required Document Checklist.
5. Document Upload, Re-Upload, and Inspection:
   Employees can upload required documents, re-upload a file if they uploaded the wrong document, and inspect uploaded images or PDFs directly in the preview modal.
6. HR Review and Decision:
   HR opens a candidate's record to inspect uploaded documents, export the verification PDF report, and approve, request corrections, or reject the onboarding submission.

## Running Locally

1. Install dependencies:
   cd frontend
   npm install

2. Start the development server:
   npm run dev

3. Build for production:
   npm run build

4. Connect to the Python AWS Lambda backend (optional):
   Create a `.env` file inside `frontend/` and set:
   VITE_API_BASE_URL=[https://your-api-gateway-url](https://97z95bl3wb.execute-api.ap-south-1.amazonaws.com)
