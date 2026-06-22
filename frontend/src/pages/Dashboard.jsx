import { useEffect, useState, useContext } from "react";
import axios from "axios";
import { AppContext } from "../context/AppContext";
import { Users, GraduationCap, CalendarRange } from "lucide-react";

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    todayRegs: 0,
    totalDept: 0,
  });
  const { triggerToast } = useContext(AppContext);

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_BASE_URL}/dashboard/stats`)
      .then((res) => setStats(res.data))
      .catch(() => triggerToast("Error loading metric datasets", "error"));
  }, []);

  const cards = [
    {
      title: "Total Student Registry",
      value: stats.totalStudents,
      icon: Users,
      color: "bg-blue-500",
    },
    {
      title: "Today Processing Loops",
      value: stats.todayRegs,
      icon: CalendarRange,
      color: "bg-emerald-500",
    },
    {
      title: "Structural Departments",
      value: stats.totalDept,
      icon: GraduationCap,
      color: "bg-purple-500",
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-black text-slate-900 dark:text-white">
          Operations Room Dashboard
        </h1>
        <p className="text-sm text-slate-500 mt-1">
          Real-time dynamic verification interface pipeline analytics
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.title}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl flex items-center justify-between shadow-sm"
            >
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                  {c.title}
                </p>
                <h3 className="text-4xl font-black text-slate-900 dark:text-white mt-2">
                  {c.value}
                </h3>
              </div>
              <div className={`${c.color} p-4 rounded-xl text-white`}>
                <Icon size={24} />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
