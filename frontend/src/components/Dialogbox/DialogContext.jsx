import { createContext, useContext, useState } from "react";
import { CheckCircle, AlertCircle, HelpCircle, XCircle } from "lucide-react";

const DialogContext = createContext();

export const DialogProvider = ({ children }) => {
  const [dialog, setDialog] = useState(null);

  const alert = ({ title, message, type = "info" }) => {
    return new Promise((resolve) => {
      setDialog({
        title,
        message,
        type,
        onConfirm: () => {
          setDialog(null);
          resolve(true);
        },
      });
    });
  };

  const confirm = ({ title, message }) => {
    return new Promise((resolve) => {
      setDialog({
        title,
        message,
        type: "confirm",
        onConfirm: () => {
          setDialog(null);
          resolve(true);
        },
        onCancel: () => {
          setDialog(null);
          resolve(false);
        },
      });
    });
  };

  const styles = {
    success: {
      icon: <CheckCircle size={40} className="text-green-500" />,
      button: "bg-green-500 hover:bg-green-600",
    },
    error: {
      icon: <XCircle size={40} className="text-red-500" />,
      button: "bg-red-500 hover:bg-red-600",
    },
    info: {
      icon: <AlertCircle size={40} className="text-blue-500" />,
      button: "bg-blue-500 hover:bg-blue-600",
    },
    confirm: {
      icon: <HelpCircle size={40} className="text-yellow-500" />,
      button: "bg-yellow-500 hover:bg-yellow-600",
    },
  };

  const current = dialog && styles[dialog.type];

  return (
    <DialogContext.Provider value={{ alert, confirm }}>
      {children}

      {dialog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm">
          <div className="w-[400px] rounded-2xl bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95">
            <div className="flex justify-center mb-4">{current.icon}</div>

            <h2 className="text-xl font-semibold text-center">
              {dialog.title}
            </h2>

            <p className="mt-2 text-center text-gray-600">{dialog.message}</p>

            <div className="mt-6 flex justify-center gap-3">
              {dialog.type === "confirm" && (
                <button
                  onClick={dialog.onCancel}
                  className="rounded-lg border px-5 py-2 hover:bg-gray-100"
                >
                  Cancel
                </button>
              )}

              <button
                onClick={dialog.onConfirm}
                className={`rounded-lg px-5 py-2 text-white transition ${current.button}`}
              >
                {dialog.type === "confirm" ? "Confirm" : "OK"}
              </button>
            </div>
          </div>
        </div>
      )}
    </DialogContext.Provider>
  );
};

export const useDialog = () => useContext(DialogContext);
