import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AppContext } from "../context/AppContext";
import { Search, ChevronLeft, ChevronRight, Trash2, Eye } from "lucide-react";

export default function Students() {
  const [students, setStudents] = useState([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [deptFilter, setDeptFilter] = useState("");
  const [depts, setDepts] = useState([]);
  const [page, setPage] = useState(1);
  const { triggerToast } = useContext(AppContext);

  useEffect(() => {
    axios
      .get(`${import.meta.env.VITE_API_BASE_URL}/departments`)
      .then((res) => setDepts(res.data))
      .catch(() => {});
  }, []);

  const fetchStudents = () => {
    axios
      .get(
        `${import.meta.env.VITE_API_BASE_URL}/students?search=${search}&department=${deptFilter}&page=${page}&limit=5`,
      )
      .then((res) => {
        setStudents(res.data.students);
        setTotal(res.data.total);
      })
      .catch(() => triggerToast("Failed to poll dataset arrays", "error"));
  };

  useEffect(() => {
    fetchStudents();
  }, [search, deptFilter, page]);

  const deleteStudent = async (id) => {
    if (
      !window.confirm("Purge student record permanently from cluster database?")
    )
      return;
    try {
      await axios.delete(`${import.meta.env.VITE_API_BASE_URL}/students/${id}`);
      triggerToast("Student tracking trace removed.");
      fetchStudents();
    } catch {
      triggerToast("Processing operational failure.", "error");
    }
  };

  const exportCSV = () => {
    let csvContent =
      "data:text/csv;charset=utf-8,RegNumber,Name,StudentID,Email,Phone,Year\n" +
      students
        .map(
          (e) =>
            `"${e.registration_number}","${e.full_name}","${e.student_id}","${e.email}","${e.phone}",${e.year_of_study}`,
        )
        .join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `Students_Export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">
            Active Operational Rosters
          </h1>
          <p className="text-sm text-slate-500">
            Query or remove recorded student nodes from standard system clusters
          </p>
        </div>
        <button
          onClick={exportCSV}
          className="bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-2.5 px-5 rounded-xl transition-colors shadow-sm self-start sm:self-auto"
        >
          Export Matrix Dataset (.CSV)
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            size={18}
          />
          <input
            type="text"
            placeholder="Search by name, ID or registration system strings..."
            className="w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl pl-11 pr-4 py-3 outline-none focus:border-emerald-500"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3 outline-none"
          value={deptFilter}
          onChange={(e) => {
            setDeptFilter(e.target.value);
            setPage(1);
          }}
        >
          <option value="">All Structural Departments</option>
          {depts.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-bold uppercase text-slate-400 tracking-wider">
                <th className="p-4">Reg Number</th>
                <th className="p-4">Full Name</th>
                <th className="p-4">Student ID</th>
                <th className="p-4">Department</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-center">Data Operations</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800 text-sm">
              {students.map((s) => (
                <tr
                  key={s.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-950/30 transition-colors"
                >
                  <td className="p-4 font-mono font-bold text-emerald-500">
                    {s.registration_number}
                  </td>
                  <td className="p-4 font-semibold">{s.full_name}</td>
                  <td className="p-4 text-slate-500">{s.student_id}</td>
                  <td className="p-4">{s.department_name || "Unassigned"}</td>
                  <td className="p-4">
                    <span className="px-2 py-1 text-xs font-bold rounded-md bg-emerald-500/10 text-emerald-500 uppercase">
                      {s.status}
                    </span>
                  </td>
                  <td className="p-4 flex justify-center gap-3">
                    <button className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-900 dark:hover:text-white rounded-lg">
                      <Eye size={16} />
                    </button>
                    <button
                      onClick={() => deleteStudent(s.id)}
                      className="p-2 hover:bg-rose-500/10 text-slate-400 hover:text-rose-500 rounded-lg"
                    >
                      <Trash2 size={16} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
            Total Nodes: {total}
          </span>
          <div className="flex items-center gap-2">
            <button
              disabled={page <= 1}
              onClick={() => setPage(page - 1)}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-40"
            >
              <ChevronLeft size={16} />
            </button>
            <span className="text-sm font-bold px-3">{page}</span>
            <button
              disabled={page * 5 >= total}
              onClick={() => setPage(page + 1)}
              className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 disabled:opacity-40"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
