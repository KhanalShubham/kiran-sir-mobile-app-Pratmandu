import { useEffect, useState } from "react";
import { Info, AlertTriangle, CheckCircle2, X } from "lucide-react";
import api from "../api/axios";

const STYLES = {
  info: { wrap: "bg-sky-50 text-sky-800 border-sky-200", icon: Info },
  warning: { wrap: "bg-amber-50 text-amber-800 border-amber-200", icon: AlertTriangle },
  success: { wrap: "bg-emerald-50 text-emerald-800 border-emerald-200", icon: CheckCircle2 },
};

export default function AnnouncementBar() {
  const [announcements, setAnnouncements] = useState([]);
  const [dismissed, setDismissed] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("dismissed_announcements") || "[]");
    } catch {
      return [];
    }
  });

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/announcements");
        setAnnouncements(data?.announcements || []);
      } catch {
        setAnnouncements([]);
      }
    };
    load();
  }, []);

  const dismiss = (id) => {
    const next = [...dismissed, id];
    setDismissed(next);
    localStorage.setItem("dismissed_announcements", JSON.stringify(next));
  };

  const visible = announcements.filter((a) => !dismissed.includes(a._id));
  if (!visible.length) return null;

  return (
    <div className="flex flex-col">
      {visible.map((a) => {
        const style = STYLES[a.type] || STYLES.info;
        const Icon = style.icon;
        return (
          <div
            key={a._id}
            className={`flex items-center justify-between gap-3 border-b px-4 py-2 text-sm font-semibold ${style.wrap}`}
          >
            <span className="flex items-center gap-2">
              <Icon size={16} className="shrink-0" />
              {a.message}
            </span>
            <button
              type="button"
              onClick={() => dismiss(a._id)}
              className="shrink-0 rounded-md p-1 hover:bg-black/5"
              aria-label="Dismiss announcement"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
