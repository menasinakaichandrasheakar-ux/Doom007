import React, { useState } from "react";
import {
  Users,
  Shield,
  UserPlus,
  ArrowRight,
  AlertCircle,
  UserCheck,
  ChevronRight,
  BookOpen
} from "lucide-react";
import { Student, VisitorProfile } from "../types";

interface EntryPageProps {
  students: Student[];
  onEnter: (profile: VisitorProfile) => void;
  onRefreshData?: () => void;
}

export default function EntryPage({ students, onEnter, onRefreshData }: EntryPageProps) {
  const [activeMode, setActiveMode] = useState<"enter-details" | "quick-select">("enter-details");
  const [role, setRole] = useState<"Student" | "Faculty" | "Visitor">("Student");

  // Suggest next ID based on existing students
  const suggestNextStudentId = () => {
    const nums = students
      .map(s => {
        const m = (s.StudentID || "").match(/\d+/);
        return m ? parseInt(m[0], 10) : 0;
      })
      .filter(n => n > 0);
    const max = nums.length > 0 ? Math.max(...nums) : 100;
    return `S${max + 1}`;
  };

  // Form State
  const [formData, setFormData] = useState({
    name: "",
    customId: "",
    department: "BCA-AI&DA",
    semester: "4",
    designation: "Assistant Professor / Faculty Member",
    email: "",
    totalClasses: "100",
    classesAttended: "85",
    facultyId: "FAC-101",
    courseName: "Artificial Intelligence & Data Analytics (BCA-AI&DA)",
    courseDescription: "Advanced curriculum covering core predictive modeling, data architecture, machine learning foundations, and academic performance evaluation."
  });

  const [saving, setSaving] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [searchExisting, setSearchExisting] = useState<string>("");

  // Update auto-id when role changes
  const computedId = formData.customId.trim() || (role === "Student" ? suggestNextStudentId() : role === "Faculty" ? "FAC-101" : "VIS-101");

  // Handle auto-email generation if user types name
  const handleNameChange = (val: string) => {
    setFormData(prev => {
      const sanitized = val.toLowerCase().replace(/[^a-z0-9]/g, ".");
      const autoEmail = prev.email ? prev.email : sanitized ? `${sanitized}@campus.edu` : "";
      return { ...prev, name: val, email: autoEmail };
    });
  };

  // Submit Details Entry
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    const name = formData.name.trim();
    const finalId = computedId.trim().toUpperCase();
    const email = (formData.email.trim() || `${name.toLowerCase().replace(/\s+/g, ".")}@campus.edu`).toLowerCase();

    if (!name) {
      setErrorMessage("Please enter your Full Name.");
      return;
    }

    setSaving(true);

    try {
      if (role === "Student") {
        // Persist to backend students.csv and attendance.csv
        const res = await fetch("/api/students", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            student_id: finalId,
            name: name,
            department: formData.department,
            semester: formData.semester,
            email: email,
            action: "add"
          })
        });

        const json = await res.json();
        if (!res.ok) {
          if (res.status !== 409) {
            throw new Error(json.error || "Failed to save student details");
          }
        }

        // Save initial attendance if provided
        const total = parseInt(formData.totalClasses, 10);
        const attended = parseInt(formData.classesAttended, 10);
        if (!isNaN(total) && !isNaN(attended) && total > 0 && attended <= total) {
          try {
            await fetch("/api/attendance", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                student_id: finalId,
                total_classes: total,
                classes_attended: attended
              })
            });
          } catch (attErr) {
            console.warn("Attendance auto-sync note:", attErr);
          }
        }
      }

      const profile: VisitorProfile = {
        id: finalId,
        name: name,
        role: role,
        department: formData.department,
        semester: role === "Student" ? formData.semester : undefined,
        designation: role !== "Student" ? formData.designation : undefined,
        email: email,
        facultyId: role === "Faculty" ? (formData.facultyId.trim() || finalId) : undefined,
        courseName: role === "Faculty" ? (formData.courseName.trim() || undefined) : undefined,
        courseDescription: role === "Faculty" ? (formData.courseDescription.trim() || undefined) : undefined
      };

      if (onRefreshData) onRefreshData();
      onEnter(profile);
    } catch (err: any) {
      setErrorMessage(err.message || "An error occurred while saving details.");
    } finally {
      setSaving(false);
    }
  };

  // Quick Select Existing Student
  const handleSelectExisting = (s: Student) => {
    const profile: VisitorProfile = {
      id: s.StudentID,
      name: s.Name,
      role: "Student",
      department: s.Department,
      semester: s.Semester,
      email: s.Email
    };
    onEnter(profile);
  };

  // Quick Admin Login
  const handleAdminAccess = () => {
    const profile: VisitorProfile = {
      id: "ADMIN-01",
      name: "Prof. Sharma (Campus Admin)",
      role: "Faculty",
      department: "BCA-AI&DA",
      designation: "Academic Dean / Senior Faculty Evaluator",
      email: "admin.evaluator@campus.edu",
      facultyId: "FAC-101",
      courseName: "BCA-AI&DA (Artificial Intelligence & Data Analytics)",
      courseDescription: "Comprehensive 4th Semester syllabus covering Machine Learning Foundations, Neural Networks, Predictive Analytics, and Risk Analysis Models."
    };
    onEnter(profile);
  };

  const filteredStudents = students.filter(s =>
    s.Name.toLowerCase().includes(searchExisting.toLowerCase()) ||
    s.StudentID.toLowerCase().includes(searchExisting.toLowerCase()) ||
    s.Department.toLowerCase().includes(searchExisting.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#f8f7f4] dark:bg-[#0f0f12] text-[#1a1a1a] dark:text-[#f3f2ee] flex flex-col justify-between selection:bg-[#1a1a1a] selection:text-white font-sans">
      {/* Editorial Top Header */}
      <header className="border-b-[1.5px] border-[#1a1a1a] dark:border-[#34343f] bg-[#f8f7f4] dark:bg-[#0f0f12] sticky top-0 z-30 px-6 sm:px-12 py-5 flex items-center justify-between">
        <div className="w-28 hidden sm:block"></div>

        <div className="flex-1 flex justify-center text-center">
          <div className="font-serif font-display headline-texture text-2xl sm:text-3xl font-bold tracking-tight text-[#1a1a1a] dark:text-[#f3f2ee] text-center">
            Academic Student Campus
          </div>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 justify-end shrink-0">
          <button
            onClick={handleAdminAccess}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 text-xs font-mono font-bold bg-transparent border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] text-[#1a1a1a] dark:text-[#f3f2ee] hover:bg-[#1a1a1a] dark:hover:bg-[#f3f2ee] hover:text-white dark:hover:text-[#0f0f12] transition-all cursor-pointer shadow-[2px_2px_0px_rgba(26,26,26,1)] dark:shadow-[2px_2px_0px_rgba(0,0,0,0.65)] whitespace-nowrap shrink-0"
            title="Quickly enter as Faculty / Academic Evaluator"
          >
            <Shield className="w-3.5 h-3.5 text-[#5e17eb] dark:text-[#a78bfa]" />
            <span className="hidden sm:inline">EVALUATOR BYPASS</span>
            <span className="sm:hidden">ADMIN</span>
          </button>
        </div>
      </header>

      {/* Hero Header Block */}
      <div className="border-b border-[#1a1a1a]/10 dark:border-[#f3f2ee]/12 px-6 sm:px-12 py-10 sm:py-14 max-w-7xl mx-auto w-full flex flex-col items-center text-center">
        <div className="flex flex-col items-center text-center max-w-3xl">
          <h2 className="font-serif font-display headline-texture text-4xl sm:text-6xl lg:text-7xl font-bold leading-[0.92] text-[#1a1a1a] dark:text-[#f3f2ee] text-center">
            PRESENT SIR
          </h2>
        </div>
      </div>

      {/* Main Interactive Form Area */}
      <main className="max-w-4xl mx-auto px-4 py-8 flex-1 w-full flex flex-col items-center">
        {/* Mode Switcher */}
        <div className="flex items-center border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] bg-white dark:bg-[#18181d] mb-8">
          <button
            onClick={() => setActiveMode("enter-details")}
            className={`flex items-center gap-2 px-6 py-2.5 text-xs font-mono uppercase font-bold tracking-wider transition-all cursor-pointer ${
              activeMode === "enter-details"
                ? "bg-[#1a1a1a] dark:bg-[#f3f2ee] text-white dark:text-[#0f0f12]"
                : "bg-white dark:bg-[#18181d] text-[#1a1a1a]/70 dark:text-[#f3f2ee]/70 hover:text-[#1a1a1a] dark:hover:text-[#f3f2ee]"
            }`}
          >
            <UserPlus className="w-4 h-4" />
            <span>ENTER LOGIN DETAILS</span>
          </button>
          <button
            onClick={() => setActiveMode("quick-select")}
            className={`flex items-center gap-2 px-6 py-2.5 text-xs font-mono uppercase font-bold tracking-wider transition-all cursor-pointer border-l-[1.5px] border-[#1a1a1a] ${
              activeMode === "quick-select"
                ? "bg-[#1a1a1a] dark:bg-[#f3f2ee] text-white dark:text-[#0f0f12]"
                : "bg-white dark:bg-[#18181d] text-[#1a1a1a]/70 dark:text-[#f3f2ee]/70 hover:text-[#1a1a1a] dark:hover:text-[#f3f2ee]"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Enrolled Directory ({students.length})</span>
          </button>
        </div>

        {/* Panel 1: Enter Details Form */}
        {activeMode === "enter-details" && (
          <div className="w-full max-w-2xl bg-white dark:bg-[#18181d] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] p-6 sm:p-10 shadow-[6px_6px_0px_rgba(26,26,26,0.15)] dark:shadow-[6px_6px_0px_rgba(0,0,0,0.55)] relative">
            {errorMessage && (
              <div className="mb-6 p-3 bg-[#fff1f2] dark:bg-rose-950/40 border border-rose-300 dark:border-rose-700/60 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2 font-mono">
                <AlertCircle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Role Selector */}
              <div>
                <label className="block font-mono text-[11px] uppercase tracking-wider text-[#1a1a1a] dark:text-[#f3f2ee] font-bold mb-2">
                  Select Role / Evaluation Mode
                </label>
                <div className="grid grid-cols-3 gap-2.5">
                  {(
                    [
                      { id: "Student", label: "Student", desc: "Profile & Attendance" },
                      { id: "Faculty", label: "Faculty", desc: "Evaluation & Grading" },
                      { id: "Visitor", label: "Guest Evaluator", desc: "Inspection Mode" }
                    ] as const
                  ).map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setRole(opt.id);
                        if (opt.id === "Faculty") {
                          setFormData(prev => ({
                            ...prev,
                            customId: "FAC-101",
                            designation: "Professor / Academic Evaluator"
                          }));
                        } else if (opt.id === "Visitor") {
                          setFormData(prev => ({
                            ...prev,
                            customId: "VIS-101",
                            designation: "Institutional Auditor"
                          }));
                        } else {
                          setFormData(prev => ({
                            ...prev,
                            customId: suggestNextStudentId(),
                            designation: ""
                          }));
                        }
                      }}
                      className={`p-3 text-left transition-all border-[1.5px] cursor-pointer ${
                        role === opt.id
                          ? "bg-[#1a1a1a] dark:bg-[#f3f2ee] text-white dark:text-[#0f0f12] border-[#1a1a1a] dark:border-[#34343f]"
                          : "bg-[#f8f7f4] dark:bg-[#0f0f12] border-[#1a1a1a]/20 dark:border-[#f3f2ee]/20 text-[#1a1a1a]/80 dark:text-[#f3f2ee]/80 hover:border-[#1a1a1a] dark:hover:border-[#f3f2ee]/60"
                      }`}
                    >
                      <div className="font-mono font-bold text-xs uppercase tracking-wide">
                        {opt.label}
                      </div>
                      <div className={`text-[10px] font-sans mt-0.5 truncate ${role === opt.id ? "text-white/70 dark:text-[#0f0f12]/70" : "text-[#1a1a1a]/50 dark:text-[#f3f2ee]/55"}`}>
                        {opt.desc}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Form Fields Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-[#1a1a1a] dark:text-[#f3f2ee] font-bold mb-1">
                    Full Name <span className="text-[#5e17eb] dark:text-[#a78bfa]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={e => handleNameChange(e.target.value)}
                    placeholder={role === "Student" ? "e.g. Aditi Sharma" : "e.g. Dr. A. Sharma"}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-[#18181d] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] focus:border-[#5e17eb] dark:focus:border-[#a78bfa] text-[#1a1a1a] dark:text-[#f3f2ee] text-xs font-sans transition-all outline-none"
                  />
                </div>

                {/* ID Field */}
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-[#1a1a1a] dark:text-[#f3f2ee] font-bold mb-1">
                    {role === "Student" ? "Student ID" : "Staff / Visitor ID"}
                  </label>
                  <input
                    type="text"
                    value={formData.customId || computedId}
                    onChange={e => setFormData({ ...formData, customId: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-[#18181d] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] focus:border-[#5e17eb] dark:focus:border-[#a78bfa] text-[#5e17eb] dark:text-[#a78bfa] font-mono text-xs font-bold transition-all outline-none"
                    placeholder="e.g. S106"
                  />
                </div>

                {/* Department */}
                <div>
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-[#1a1a1a] dark:text-[#f3f2ee] font-bold mb-1">
                    Department
                  </label>
                  <select
                    value={formData.department}
                    onChange={e => setFormData({ ...formData, department: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-[#18181d] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] focus:border-[#5e17eb] dark:focus:border-[#a78bfa] text-[#1a1a1a] dark:text-[#f3f2ee] text-xs font-sans transition-all outline-none cursor-pointer"
                  >
                    <option value="BCA-AI&DA">BCA-AI&DA</option>
                    <option value="BCA-CY">BCA-CY</option>
                    <option value="BCOM">BCOM</option>
                    <option value="BBA">BBA</option>
                    <option value="BSC">BSC</option>
                  </select>
                </div>

                {/* Semester or Designation */}
                {role === "Student" ? (
                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-[#1a1a1a] dark:text-[#f3f2ee] font-bold mb-1">
                      Current Semester
                    </label>
                    <select
                      value={formData.semester}
                      onChange={e => setFormData({ ...formData, semester: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-[#18181d] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] focus:border-[#5e17eb] dark:focus:border-[#a78bfa] text-[#1a1a1a] dark:text-[#f3f2ee] text-xs font-sans transition-all outline-none cursor-pointer"
                    >
                      {[1, 2, 3, 4, 5, 6, 7, 8].map(sem => (
                        <option key={sem} value={String(sem)}>
                          Semester {sem}
                        </option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <div>
                    <label className="block font-mono text-[11px] uppercase tracking-wider text-[#1a1a1a] dark:text-[#f3f2ee] font-bold mb-1">
                      Designation / Role
                    </label>
                    <input
                      type="text"
                      value={formData.designation}
                      onChange={e => setFormData({ ...formData, designation: e.target.value })}
                      className="w-full px-3.5 py-2.5 bg-white dark:bg-[#18181d] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] focus:border-[#5e17eb] dark:focus:border-[#a78bfa] text-[#1a1a1a] dark:text-[#f3f2ee] text-xs font-sans transition-all outline-none"
                      placeholder="e.g. Project Evaluator"
                    />
                  </div>
                )}

                {/* Email Address */}
                <div className="sm:col-span-2">
                  <label className="block font-mono text-[11px] uppercase tracking-wider text-[#1a1a1a] dark:text-[#f3f2ee] font-bold mb-1">
                    Email Address
                  </label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                    placeholder="username@campus.edu"
                    className="w-full px-3.5 py-2.5 bg-white dark:bg-[#18181d] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] focus:border-[#5e17eb] dark:focus:border-[#a78bfa] text-[#1a1a1a] dark:text-[#f3f2ee] text-xs font-sans transition-all outline-none"
                  />
                </div>

                {/* Faculty Enrolled Course & Details (Faculty role) */}
                {role === "Faculty" && (
                  <div className="sm:col-span-2 p-4 bg-[#f8f7f4] dark:bg-[#0f0f12] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] space-y-3.5">
                    <div className="flex items-center gap-2 border-b border-[#1a1a1a]/15 dark:border-[#f3f2ee]/15 pb-2">
                      <BookOpen className="w-4 h-4 text-[#5e17eb] dark:text-[#a78bfa]" />
                      <span className="font-mono text-xs uppercase tracking-wider font-bold text-[#1a1a1a] dark:text-[#f3f2ee]">
                        Faculty Course Assignment &amp; Enrollment
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block font-mono text-[10px] uppercase text-[#1a1a1a]/70 dark:text-[#f3f2ee]/70 font-bold mb-1">
                          Faculty ID *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.facultyId}
                          onChange={e => setFormData({ ...formData, facultyId: e.target.value, customId: e.target.value })}
                          placeholder="e.g. FAC-101"
                          className="w-full px-3 py-2 bg-white dark:bg-[#18181d] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] text-xs font-mono font-bold text-[#5e17eb] dark:text-[#a78bfa] outline-none focus:border-[#5e17eb] dark:focus:border-[#a78bfa]"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] uppercase text-[#1a1a1a]/70 dark:text-[#f3f2ee]/70 font-bold mb-1">
                          Enrolled Course Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.courseName}
                          onChange={e => setFormData({ ...formData, courseName: e.target.value })}
                          placeholder="e.g. Machine Learning & Data Analytics"
                          className="w-full px-3 py-2 bg-white dark:bg-[#18181d] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] text-xs font-sans text-[#1a1a1a] dark:text-[#f3f2ee] outline-none focus:border-[#5e17eb] dark:focus:border-[#a78bfa]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block font-mono text-[10px] uppercase text-[#1a1a1a]/70 dark:text-[#f3f2ee]/70 font-bold mb-1">
                        Course Description *
                      </label>
                      <textarea
                        rows={2}
                        value={formData.courseDescription}
                        onChange={e => setFormData({ ...formData, courseDescription: e.target.value })}
                        placeholder="Provide course overview, syllabus objectives, and enrolled curriculum..."
                        className="w-full px-3 py-2 bg-white dark:bg-[#18181d] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] text-xs font-sans text-[#1a1a1a] dark:text-[#f3f2ee] outline-none focus:border-[#5e17eb] dark:focus:border-[#a78bfa] resize-none"
                      />
                    </div>
                  </div>
                )}

                {/* Initial Attendance (Student role) */}
                {role === "Student" && (
                  <div className="sm:col-span-2 p-4 bg-[#f8f7f4] dark:bg-[#0f0f12] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f]">
                    <div className="flex items-center justify-between mb-3">
                      <span className="font-mono text-xs uppercase tracking-wider font-bold text-[#1a1a1a] dark:text-[#f3f2ee]">Initial Attendance Metric</span>
                      <span className="font-serif text-lg font-bold text-[#5e17eb] dark:text-[#a78bfa]">
                        {formData.totalClasses && parseInt(formData.totalClasses, 10) > 0
                          ? ((parseInt(formData.classesAttended || "0", 10) / parseInt(formData.totalClasses, 10)) * 100).toFixed(1) + "%"
                          : "0.0%"}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block font-mono text-[10px] uppercase text-[#1a1a1a]/70 dark:text-[#f3f2ee]/70 font-bold mb-1">Total Classes</label>
                        <input
                          type="number"
                          min="1"
                          max="200"
                          value={formData.totalClasses}
                          onChange={e => setFormData({ ...formData, totalClasses: e.target.value })}
                          className="w-full px-3 py-1.5 bg-white dark:bg-[#18181d] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] text-xs font-mono text-[#1a1a1a] dark:text-[#f3f2ee] outline-none focus:border-[#5e17eb] dark:focus:border-[#a78bfa]"
                        />
                      </div>
                      <div>
                        <label className="block font-mono text-[10px] uppercase text-[#1a1a1a]/70 dark:text-[#f3f2ee]/70 font-bold mb-1">Classes Attended</label>
                        <input
                          type="number"
                          min="0"
                          max={formData.totalClasses || "100"}
                          value={formData.classesAttended}
                          onChange={e => setFormData({ ...formData, classesAttended: e.target.value })}
                          className="w-full px-3 py-1.5 bg-white dark:bg-[#18181d] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] text-xs font-mono text-[#1a1a1a] dark:text-[#f3f2ee] outline-none focus:border-[#5e17eb] dark:focus:border-[#a78bfa]"
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={saving}
                className="w-full py-4 px-6 bg-[#1a1a1a] dark:bg-[#5e17eb] dark:hover:bg-[#7c3aed] hover:bg-[#5e17eb] text-white font-mono font-bold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed group border-none shadow-[3px_3px_0px_rgba(26,26,26,0.2)] dark:shadow-[3px_3px_0px_rgba(0,0,0,0.55)] active:translate-y-0.5"
              >
                {saving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    <span>SAVING DETAILS • INITIALIZING SESSION...</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-4 h-4 group-hover:scale-110 transition-transform" />
                    <span>AUTHENTICATE &amp; ENTER CAMPUS OS</span>
                    <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Panel 2: Quick Select Existing Student */}
        {activeMode === "quick-select" && (
          <div className="w-full max-w-2xl bg-white dark:bg-[#18181d] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] p-6 sm:p-10 shadow-[6px_6px_0px_rgba(26,26,26,0.15)] dark:shadow-[6px_6px_0px_rgba(0,0,0,0.55)]">
            <div className="flex items-center justify-between mb-4 border-b border-[#1a1a1a]/10 dark:border-[#f3f2ee]/12 pb-3">
              <div>
                <h3 className="font-serif font-display headline-texture text-xl font-bold text-[#1a1a1a] dark:text-[#f3f2ee]">Enrolled Student Directory</h3>
                <p className="font-sans text-xs text-[#1a1a1a]/60 dark:text-[#f3f2ee]/65">Select any active record to authenticate session</p>
              </div>
              <span className="font-mono text-xs px-2.5 py-1 bg-[#f8f7f4] dark:bg-[#0f0f12] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] font-bold text-[#1a1a1a] dark:text-[#f3f2ee]">
                {students.length} ENROLLED
              </span>
            </div>

            <div className="mb-4">
              <input
                type="text"
                placeholder="Search by student name, ID (e.g. S101), or department..."
                value={searchExisting}
                onChange={e => setSearchExisting(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-white dark:bg-[#18181d] border-[1.5px] border-[#1a1a1a] dark:border-[#34343f] text-xs font-mono text-[#1a1a1a] dark:text-[#f3f2ee] placeholder-[#1a1a1a]/40 dark:placeholder-[#f3f2ee]/40 focus:outline-none focus:border-[#5e17eb] dark:focus:border-[#a78bfa]"
              />
            </div>

            <div className="space-y-1.5 max-h-80 overflow-y-auto pr-1">
              {filteredStudents.length === 0 ? (
                <div className="text-center py-8 text-xs font-mono text-[#1a1a1a]/50 dark:text-[#f3f2ee]/55">
                  No matching student records found. Switch to "Enter Visitor Details" to create one.
                </div>
              ) : (
                filteredStudents.map((student, idx) => (
                  <div
                    key={student.StudentID}
                    onClick={() => handleSelectExisting(student)}
                    className="p-3 border-b border-[#1a1a1a]/10 dark:border-[#f3f2ee]/12 hover:border-[#1a1a1a] dark:hover:border-[#f3f2ee]/60 hover:bg-[#f8f7f4] dark:hover:bg-[#23232b] hover:pl-5 transition-all cursor-pointer flex items-center justify-between group"
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs text-[#1a1a1a]/40 dark:text-[#f3f2ee]/45 w-6">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-[#1a1a1a] dark:text-[#f3f2ee] group-hover:text-[#5e17eb] dark:group-hover:text-[#a78bfa] transition-colors font-sans">
                            {student.Name}
                          </span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 border border-[#1a1a1a]/20 dark:border-[#f3f2ee]/20 text-[#5e17eb] dark:text-[#a78bfa] font-bold">
                            {student.StudentID}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#1a1a1a]/60 dark:text-[#f3f2ee]/65 font-sans">
                          {student.Department} • Sem {student.Semester}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-[#1a1a1a] dark:text-[#f3f2ee] group-hover:text-[#5e17eb] dark:group-hover:text-[#a78bfa] text-xs font-mono">
                      <span className="underline">ENTER</span>
                      <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </div>
                  </div>
                ))
              )}
            </div>

            <div className="mt-6 pt-4 border-t border-[#1a1a1a]/10 dark:border-[#f3f2ee]/12 flex items-center justify-between text-xs text-[#1a1a1a]/60 dark:text-[#f3f2ee]/65 font-sans">
              <span>Want to register a new profile instead?</span>
              <button
                type="button"
                onClick={() => setActiveMode("enter-details")}
                className="text-[#5e17eb] dark:text-[#a78bfa] hover:underline font-mono text-xs cursor-pointer uppercase font-bold"
              >
                Enter Visitor Details &rarr;
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

