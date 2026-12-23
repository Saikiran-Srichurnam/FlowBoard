
import { createContext, useContext, useState } from "react";

const DashboardDateContext = createContext(null);

function getDefaultDateRange() {
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  const from = new Date(today);
  from.setDate(from.getDate() - 6);
  from.setHours(0, 0, 0, 0);

  return { from, to: today };
}

export function DashboardDateProvider({ children }) {
  const [dateRange, setDateRange] = useState(getDefaultDateRange);

  return (
    <DashboardDateContext.Provider value={{ dateRange, setDateRange }}>
      {children}
    </DashboardDateContext.Provider>
  );
}

export function useDashboardDate() {
  const context = useContext(DashboardDateContext);

  if (!context) {
    throw new Error(
      "useDashboardDate must be used inside DashboardDateProvider"
    );
  }

  return context;
}
