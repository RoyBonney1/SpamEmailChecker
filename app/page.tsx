"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CldUploadWidget } from "next-cloudinary";
import { Upload, Loader2 } from "lucide-react";
import toast, { Toaster } from "react-hot-toast";

export default function Home() {
  const router = useRouter();
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    if (!uploadedImageUrl) return;

    setIsAnalyzing(true);
    try {
      console.log("Sending to /api/analyze:", uploadedImageUrl);

      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ imageUrl: uploadedImageUrl }),
      });

      const data = await response.json();

      // Handle NOT_EMAIL
      if (data.error === "NOT_EMAIL") {
        toast.error("Please upload a proper email screenshot.");
        return;
      }

      if (!response.ok) {
        toast.error("Failed to analyze email.");
        return;
      }

      // Forward to results
      router.push(
        `/results?imageUrl=${encodeURIComponent(
          uploadedImageUrl
        )}&data=${encodeURIComponent(JSON.stringify(data))}`
      );
    } catch (error) {
      console.error("Error:", error);
      toast.error("Unexpected error analyzing email.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleReset = () => {
    setUploadedImageUrl(null);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans dark:bg-zinc-950">
      <Toaster />

      <main className="flex min-h-screen w-full max-w-3xl flex-col items-center py-16 px-6 sm:px-16">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-3">
            Email Scam Detector
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Upload an email screenshot to check if it's a scam.
          </p>
        </div>

        <div className="w-full bg-white dark:bg-zinc-900 rounded-2xl shadow-lg p-8">
          {!uploadedImageUrl ? (
            <CldUploadWidget
              uploadPreset="unsigned_preset"
              onSuccess={(result: any) => {
                const url = result?.info?.secure_url;
                if (url) {
                  setUploadedImageUrl(url);
                  console.log("Uploaded image:", url);
                }
              }}
              options={{
                sources: ["local", "camera"],
                multiple: false,
                resourceType: "image",
                clientAllowedFormats: ["png", "jpg", "jpeg"],
                maxImageFileSize: 10000000,
              }}
            >
              {({ open }) => (
                <div
                  onClick={() => open()}
                  className="border-3 border-dashed border-gray-300 dark:border-gray-700 rounded-xl p-16 text-center hover:border-blue-500 dark:hover:border-blue-400 transition-colors cursor-pointer"
                >
                  <Upload className="w-16 h-16 text-gray-400 dark:text-gray-600 mb-4 mx-auto" />
                  <span className="text-lg font-medium text-gray-700 dark:text-gray-300 block mb-2">
                    Click to upload email screenshot
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-500">
                    PNG, JPG, or JPEG (MAX. 10MB)
                  </span>
                </div>
              )}
            </CldUploadWidget>
          ) : (
            <div className="space-y-4">
              <div className="relative rounded-lg overflow-hidden border-2 border-gray-200 dark:border-gray-700">
                <img
                  src={uploadedImageUrl}
                  alt="Preview"
                  className="w-full h-auto max-h-96 object-contain bg-gray-50 dark:bg-zinc-800"
                />
              </div>

              <div className="flex gap-3">
                <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="flex-1 bg-blue-600 text-white py-3 px-6 rounded-lg font-semibold hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    "Analyze Email"
                  )}
                </button>

                <button
                  onClick={handleReset}
                  disabled={isAnalyzing}
                  className="px-6 py-3 border-2 border-gray-300 dark:border-gray-600 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors text-gray-700 dark:text-gray-300"
                >
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
