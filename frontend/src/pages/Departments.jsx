import { useState, useEffect, useContext } from "react";
import axios from "axios";
import { AppContext } from "../context/AppContext";
import { Plus, Trash2 } from "lucide-react";

export default function Departments() {
  const [depts, setDepts] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const { triggerToast } = useContext(AppContext);

  const fetchDepts = () => {
    axios
      .get(`${import.meta.env.VITE_API_BASE_URL}/departments`)
      .then((res) => setDepts(res.data))
      .catch(() => triggerToast("Failed to poll cluster nodes", "error"));
  };

  useEffect(() => {
    fetchDepts();
  }, []);

  const createDept = async (e) => {
    e.preventDefault();
    try {
      await axios.post(`${import.meta.env.VITE_API_BASE_URL}/departments`, {
        name,
        description,
      });
      triggerToast("Department metadata layer committed.");
      setName("");
      setDescription("");
      fetchDepts();
    } catch {
      triggerToast("Failed operational schema deployment payload.", "error");
    }
  };

  const deleteDept = async (id) => {
    if (!window.confirm("Purge department from architecture mappings?")) return;
    try {
      await axios.delete(
        `${import.meta.env.VITE_API_BASE_URL}/departments/${id}`,
      );
      triggerToast("Department node drop query structural pipeline success.");
      fetchDepts();
    } catch {
      triggerToast("Drop action exception constraint violation", "error");
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div className="lg:col-span-1">
        <form
          onSubmit={createDept}
          className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 rounded-2xl space-y-4 sticky top-24"
        >
          <h2 className="text-xl font-black text-slate-900 dark:text-white">
            Create Department
          </h2>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
              Department Name
            </label>
            <input
              type="text"
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 outline-none focus:border-emerald-500 text-sm"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-bold uppercase text-slate-400 mb-1">
              Description Matrix
            </label>
            <textarea
              rows={4}
              className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg p-2.5 outline-none focus:border-emerald-500 text-sm resize-none"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors text-sm shadow-sm"
          >
            <Plus size={16} /> Deploy Node
          </button>
        </form>
      </div>

      <div className="lg:col-span-2 space-y-4">
        <div>
          <h1 className="text-3xl font-black text-slate-900 dark:text-white">
            Department Infrastructure Mappings
          </h1>
          <p className="text-sm text-slate-500">
            Configured operational sectors tracking structures
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {depts.map((d) => (
            <div
              key={d.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 rounded-2xl flex flex-col justify-between group shadow-sm"
            >
              <div>
                <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-emerald-500 transition-colors">
                  {d.name}
                </h3>
                <p className="text-xs text-slate-400 font-mono mt-1">
                  NODE_ID: {d.id}
                </p>
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-3 line-clamp-3 leading-relaxed">
                  {d.description}
                </p>
              </div>
              <button
                onClick={() => deleteDept(d.id)}
                className="mt-5 self-end flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-400 hover:text-rose-500 transition-colors bg-rose-500/5 hover:bg-rose-500/10 px-3 py-1.5 rounded-lg"
              >
                <Trash2 size={12} /> Decommission
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
