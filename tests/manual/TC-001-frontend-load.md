# Manual Smoke Test

## TC-001: LMS frontend loads successfully

- **Type:** Smoke test
- **Priority:** High
- **Precondition:** The frontend dependencies are installed and the Vite development server can be started.
- **Test steps:**
  1. Run `npm install` in the frontend project.
  2. Run `npm run dev`.
  3. Open the local URL printed by Vite in a browser.
  4. Wait for the application to finish loading.
- **Expected result:**
  - The LMS frontend loads without a blank screen.
  - No fatal runtime error is shown in the browser console.
  - The page remains usable after the initial render.
- **Execution status:** Not run in this commit. This test case is documentation only.
