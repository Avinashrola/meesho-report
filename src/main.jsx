import React, { lazy, Suspense } from "react";
import ReactDOM from "react-dom/client";
import ReportsSignIn from "./components/ReportsSignIn.jsx";
import "./components/index.css";

const App = lazy(() => import("./App.jsx"));

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ReportsSignIn>
      {({ user, accountControls }) => (
        <Suspense fallback={<p role="status">Loading reports…</p>}>
          <App key={user.uid} accountControls={accountControls} />
        </Suspense>
      )}
    </ReportsSignIn>
  </React.StrictMode>
);
