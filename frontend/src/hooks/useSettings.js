import { useEffect, useState } from "react";
import api from "../api/axios";

const DEFAULTS = { deliveryFee: 30, freeDeliveryThreshold: 0, taxPercent: 0 };

export default function useSettings() {
  const [settings, setSettings] = useState(DEFAULTS);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/settings");
        setSettings({ ...DEFAULTS, ...data.settings });
      } catch {
        setSettings(DEFAULTS);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  return { settings, loading };
}
