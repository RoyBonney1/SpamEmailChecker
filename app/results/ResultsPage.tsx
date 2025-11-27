"use client";
import { useSearchParams, useRouter } from "next/navigation";
import {
  AlertTriangle,
  CheckCircle,
  ArrowLeft,
  ListChecks,
} from "lucide-react";

export default function ResultsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const imageUrl = searchParams.get("imageUrl");
  const resultData = searchParams.get("data");

  let result = null;
  try {
    result = resultData ? JSON.parse(decodeURIComponent(resultData)) : null;
  } catch (error) {
    console.error("Error parsing result data:", error);
  }

  const handleScanAnother = () => router.push("/");

  if (!result || !imageUrl) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zinc-50 dark:bg-zinc-950">
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            No results to display
          </p>
          <button
            onClick={handleScanAnother}
            className="bg-blue-600 text-white py-2 px-6 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            Go to Home
          </button>
        </div>
      </div>
    );
  }

  const reasoning =
    result.finalReasoning || result.reasoning || "No reasoning provided";

  const redFlags = result.finalRedFlags || result.redFlags || [];
  const legit =
    result.finalLegitimateIndicators || result.legitimateIndicators || [];

  const reasonsList =
    result.reasonsList ??
    reasoning
      ?.split(/[.•]/)
      .map((r) => r.trim())
      .filter((r) => r.length > 4);

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-2">
            Analysis Results
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Here’s what we found about your email
          </p>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
            Original Screenshot
          </h2>
          <img
            src={decodeURIComponent(imageUrl)}
            alt="Email screenshot"
            className="w-full h-auto max-h-96 object-contain rounded-lg border border-gray-300 dark:border-gray-700"
          />
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-lg p-8 mb-6">
          <div
            className={`text-center p-8 rounded-xl ${
              result.isScam
                ? "bg-red-50 dark:bg-red-950/30 border-2 border-red-200 dark:border-red-800"
                : "bg-green-50 dark:bg-green-950/30 border-2 border-green-200 dark:border-green-800"
            }`}
          >
            <div className="flex justify-center mb-4">
              {result.isScam ? (
                <AlertTriangle className="w-20 h-20 text-red-600 dark:text-red-400" />
              ) : (
                <CheckCircle className="w-20 h-20 text-green-600 dark:text-green-400" />
              )}
            </div>

            <h2
              className={`text-5xl font-bold mb-2 ${
                result.isScam
                  ? "text-red-700 dark:text-red-400"
                  : "text-green-700 dark:text-green-400"
              }`}
            >
              {result.isScam ? "SCAM DETECTED" : "APPEARS LEGITIMATE"}
            </h2>

            <div className="mt-6">
              <div className="text-7xl font-bold text-gray-900 dark:text-white mb-2">
                {Math.round(result.confidence * 100)}%
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-lg p-8 mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Analysis Summary
          </h2>
          <p className="text-gray-700 dark:text-gray-300 text-lg leading-relaxed">
            {reasoning}
          </p>
        </div>

        {reasonsList?.length > 0 && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-lg p-8 mb-6">
            <h3 className="text-xl font-semibold text-blue-700 dark:text-blue-400 mb-4 flex items-center gap-2">
              <ListChecks className="w-6 h-6" />
              Reasoning
            </h3>
            <ul className="space-y-3">
              {reasonsList.map((item, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg border border-blue-200 dark:border-blue-800"
                >
                  <span className="text-blue-600 dark:text-blue-400 text-xl font-bold mt-0.5">
                    {index + 1}.
                  </span>
                  <span className="text-gray-700 dark:text-gray-300 flex-1">
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {redFlags.length > 0 && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-lg p-8 mb-6">
            <h3 className="text-xl font-semibold text-red-700 dark:text-red-400 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-6 h-6" /> Red Flags Detected
            </h3>
            <ul className="space-y-3">
              {redFlags.map((flag, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 p-4 bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-200 dark:border-red-800"
                >
                  <span className="text-red-600 dark:text-red-400 text-xl font-bold mt-0.5">
                    {index + 1}.
                  </span>
                  <span className="text-gray-700 dark:text-gray-300 flex-1">
                    {flag}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {legit.length > 0 && (
          <div className="bg-white dark:bg-zinc-900 rounded-2xl shadow-lg p-8 mb-10">
            <h3 className="text-xl font-semibold text-green-700 dark:text-green-400 mb-4 flex items-center gap-2">
              <CheckCircle className="w-6 h-6" />
              Legitimate Indicators
            </h3>
            <ul className="space-y-3">
              {legit.map((indicator, index) => (
                <li
                  key={index}
                  className="flex items-start gap-3 p-4 bg-green-50 dark:bg-green-950/20 rounded-lg border border-green-200 dark:border-green-800"
                >
                  <span className="text-green-600 dark:text-green-400 text-xl font-bold mt-0.5">
                    {index + 1}.
                  </span>
                  <span className="text-gray-700 dark:text-gray-300 flex-1">
                    {indicator}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="text-center">
          <button
            onClick={handleScanAnother}
            className="bg-blue-600 text-white py-4 px-8 rounded-lg font-semibold text-lg hover:bg-blue-700 transition-colors inline-flex items-center gap-2"
          >
            <ArrowLeft className="w-5 h-5" />
            Scan Another Email
          </button>
        </div>
      </div>
    </div>
  );
}
