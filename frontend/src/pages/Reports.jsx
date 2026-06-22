import { useEffect, useState } from "react";
import axios from "axios";

export default function Reports() {
  const [data, setData] = useState({ byDept: [], byYear: [], timeline: [] });

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_BASE_URL}/reports/summary`)
      .then((res) => setData(res.data))
      .catch(() => {});
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          Static Infrastructure Summary Analytics
        </h1>
        <p className="text-sm text-slate-500">
          Data tracking representations parsed from system core logs
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
            Registration Volumes by Sector (Departments)
          </h3>
          <div className="space-y-3">
            {data.byDept.map((item) => (
              <div key={item.label}>
                <div className="flex justify-between text-sm font-semibold mb-1">
                  <span>{item.label || "Unassigned"}</span>
                  <span className="font-mono text-emerald-500">
                    {item.value} Nodes
                  </span>
                </div>
                <div className="w-full bg-slate-100 dark:bg-slate-950 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-emerald-500 h-full transition-all duration-500"
                    style={{ width: `${Math.min(item.value * 10, 100)}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
            Distribution by Operational Intake Class (Year)
          </h3>
          <div className="space-y-3">
            {data.byYear.map((item) => (
              <div
                key={item.label}
                className="flex justify-between items-center border-b border-slate-100 dark:border-slate-950 py-2"
              >
                <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                  Year Level Matrix Mapping Rank {item.label}
                </span>
                <span className="font-mono text-white bg-slate-800 dark:bg-slate-950 text-xs font-bold px-2.5 py-1 rounded-md">
                  {item.value} Units
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
