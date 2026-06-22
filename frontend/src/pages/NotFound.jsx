import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col items-center justify-center p-4">
      <h1 className="text-8xl font-black tracking-tighter text-slate-300 dark:text-slate-800">
        404
      </h1>
      <p className="text-xl font-bold mt-4">
        Structural Link Failure Context Exception
      </p>
      <p className="text-sm text-slate-500 mt-1 mb-6 text-center max-w-sm">
        The target addressing component structure route pointer resolution logic
        returned negative values.
      </p>
      <Link
        to="/"
        className="px-5 py-2.5 bg-emerald-600 text-white font-semibold rounded-xl text-sm hover:bg-emerald-700 shadow-md transition-colors"
      >
        Return to Base Console
      </Link>
    </div>
  );
}
