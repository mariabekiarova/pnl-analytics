type ToastType = "success" | "error" | "info" | "achievement";

type Toast = {
  id: number;
  message: string;
  type: ToastType;
};

type ToastStackProps = {
  toasts: Toast[];
};

export default function ToastStack({ toasts }: ToastStackProps) {
  return (
    <div className="toast-wrap">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast ${toast.type}`}>
          {toast.message}
        </div>
      ))}
    </div>
  );
}
