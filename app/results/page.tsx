import { Suspense } from "react";
import ResultsPage from "./ResultsPage";

export default function ResultsWrapper() {
  return (
    <Suspense
      fallback={
        <div className="p-10 text-center text-gray-600 dark:text-gray-300">
          Loading Results…
        </div>
      }
    >
      <ResultsPage />
    </Suspense>
  );
}
