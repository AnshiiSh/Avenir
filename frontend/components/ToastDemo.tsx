"use client";

import { useToast } from "@/components/Toast";

export default function ToastDemo() {
  const toast = useToast();

  const showSuccessToast = () => {
    toast.success(
      "Operation completed successfully!",
      "Success",
      5000
    );
  };

  const showErrorToast = () => {
    toast.error(
      "Something went wrong. Please try again.",
      "Error",
      5000
    );
  };

  const showInfoToast = () => {
    toast.info(
      "Here's some useful information for you.",
      "Information",
      5000
    );
  };

  const showWarningToast = () => {
    toast.warning(
      "Please review this important notice.",
      "Warning",
      5000
    );
  };

  const showPersistentToast = () => {
    toast.addToast(
      "This toast won't auto-dismiss. Click the X to close it.",
      "info",
      0,
      { persistent: true, title: "Persistent Toast" }
    );
  };

  const showActionToast = () => {
    toast.addToast(
      "Your changes are ready to be saved.",
      "info",
      8000,
      {
        title: "Unsaved Changes",
        action: {
          label: "Save Now",
          onClick: () => toast.success("Changes saved successfully!", "Saved")
        }
      }
    );
  };

  const clearAllToasts = () => {
    toast.clearAll();
  };

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Toast Notification Demo</h1>
        
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Basic Toast Types</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <button
              onClick={showSuccessToast}
              className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors"
            >
              Success
            </button>
            <button
              onClick={showErrorToast}
              className="px-4 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
            >
              Error
            </button>
            <button
              onClick={showInfoToast}
              className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors"
            >
              Info
            </button>
            <button
              onClick={showWarningToast}
              className="px-4 py-2 bg-yellow-500 text-white rounded-md hover:bg-yellow-600 transition-colors"
            >
              Warning
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold text-gray-800 mb-4">Advanced Toast Features</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <button
              onClick={showPersistentToast}
              className="px-4 py-2 bg-purple-500 text-white rounded-md hover:bg-purple-600 transition-colors"
            >
              Persistent Toast
            </button>
            <button
              onClick={showActionToast}
              className="px-4 py-2 bg-indigo-500 text-white rounded-md hover:bg-indigo-600 transition-colors"
            >
              Toast with Action
            </button>
            <button
              onClick={clearAllToasts}
              className="px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors"
            >
              Clear All
            </button>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <p className="text-sm text-blue-800">
            <strong>Tip:</strong> Try the authentication flows (signup/login) or edit your profile in the dashboard to see Toast notifications in action!
          </p>
        </div>
      </div>
    </div>
  );
}
