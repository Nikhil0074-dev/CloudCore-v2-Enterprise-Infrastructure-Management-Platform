import { useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";

const DEPARTMENTS = ["All", "Engineering", "Sales", "Marketing", "Operations", "Support", "HR", "Finance"];

const JobCard = ({ job }) => (
  <Link
    to={`/careers/${job._id}`}
    className="group bg-cc-surface border border-cc-border rounded-2xl p-6 hover:border-cc-accent/40 transition-all duration-200 flex items-start justify-between"
  >
    <div className="flex-1 min-w-0">
      <div className="flex items-center gap-2 mb-2 flex-wrap">
        <span className="text-[10px] font-black uppercase tracking-widest text-cc-accent">{job.department}</span>
        <span className="text-cc-muted text-[10px]">·</span>
        <span className="text-cc-muted text-[10px] capitalize">{job.type}</span>
        {job.remote && (
          <span className="text-[10px] font-bold bg-cc-green/10 text-cc-green px-2 py-0.5 rounded-md">Remote</span>
        )}
      </div>
      <h3 className="font-black text-base group-hover:text-cc-accent transition-colors">{job.title}</h3>
      <p className="text-cc-muted text-xs mt-1">{job.location}</p>
    </div>
    {job.salaryRange?.visible && (
      <div className="text-right ml-4 flex-shrink-0">
        <p className="text-xs font-bold text-cc-green font-mono">
          ${job.salaryRange.min?.toLocaleString()} – ${job.salaryRange.max?.toLocaleString()}
        </p>
        <p className="text-[10px] text-cc-muted">{job.salaryRange.currency}/yr</p>
      </div>
    )}
  </Link>
);

const Careers = () => {
  const [dept, setDept] = useState("All");
  const { data, loading } = useFetch("/jobs", dept !== "All" ? { department: dept } : {});
  const jobs = data?.jobs || [];

  return (
    <div className="min-h-screen bg-cc-bg text-white py-16 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <div className="inline-flex items-center gap-2 text-cc-accent text-xs font-bold uppercase tracking-widest border border-cc-accent/30 bg-cc-accent/5 px-4 py-2 rounded-full mb-6">
            <span className="w-1.5 h-1.5 bg-cc-green rounded-full animate-pulse" />
            We're hiring
          </div>
          <h1 className="text-5xl font-black tracking-tight mb-4">Work at CloudCore</h1>
          <p className="text-cc-muted text-lg max-w-lg">
            We're building the infrastructure platform for the next generation of cloud-native enterprises. Join us.
          </p>
        </div>

        {/* Benefits */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-12">
          {[
            { icon: "🌍", label: "Remote-first" },
            { icon: "📈", label: "Equity package" },
            { icon: "🏥", label: "Full healthcare" },
            { icon: "📚", label: "$3k/yr learning" },
          ].map(({ icon, label }) => (
            <div key={label} className="bg-cc-surface border border-cc-border rounded-xl p-4 text-center">
              <div className="text-2xl mb-2">{icon}</div>
              <p className="text-xs font-bold text-cc-muted">{label}</p>
            </div>
          ))}
        </div>

        {/* Department filter */}
        <div className="flex gap-2 flex-wrap mb-8">
          {DEPARTMENTS.map((d) => (
            <button
              key={d}
              onClick={() => setDept(d)}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                dept === d
                  ? "bg-cc-accent text-cc-bg"
                  : "bg-cc-surface border border-cc-border text-cc-muted hover:text-white"
              }`}
            >
              {d}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-16">
            <div className="w-8 h-8 border-2 border-cc-accent border-t-transparent rounded-full animate-spin" />
          </div>
        ) : jobs.length === 0 ? (
          <div className="text-center py-16 text-cc-muted">No open positions in this department right now.</div>
        ) : (
          <div className="flex flex-col gap-3">
            {jobs.map((j) => <JobCard key={j._id} job={j} />)}
          </div>
        )}

        <div className="mt-16 bg-cc-surface border border-cc-border rounded-2xl p-8 text-center">
          <h2 className="font-black text-xl mb-2">Don't see your role?</h2>
          <p className="text-cc-muted text-sm mb-5">We always want to meet great people. Send us your CV.</p>
          <a
            href="mailto:careers@cloudcore.io"
            className="inline-block bg-cc-accent text-cc-bg font-bold px-6 py-3 rounded-xl text-sm hover:opacity-90 transition-opacity"
          >
            Get in touch
          </a>
        </div>
      </div>
    </div>
  );
};

export default Careers;
