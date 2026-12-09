import { useCallback, useEffect, useState } from "react";
import {
  Activity,
  BarChart3,
  BookOpen,
  Brain,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  Users,
  X,
  RefreshCw,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import "./index.css";

const API_BASE = "http://127.0.0.1:8001/api/auth";

const ASSESSMENT_REPORT_CSS = String.raw`
.assessment-expand { min-width: 260px; }
.assessment-expand > summary { cursor: pointer; color: #72cdbd; font-weight: 600; padding: 7px 0; }
.assessment-readable { width: min(680px, 78vw); max-width: 680px; margin-top: 12px; padding: 20px; color: #e8edf8; background: #141d33; border: 1px solid #36415c; border-radius: 12px; white-space: normal; }
.assessment-report-heading { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding-bottom: 16px; border-bottom: 1px solid #36415c; }
.assessment-report-heading h3 { margin: 5px 0; font-size: 17px; }
.assessment-report-heading p, .assessment-muted { margin: 4px 0; color: #aab5ca; font-size: 12px; line-height: 1.6; }
.assessment-eyebrow { color: #72cdbd; font-size: 10px; letter-spacing: .12em; font-weight: 700; }
.assessment-status { padding: 5px 9px; border-radius: 20px; color: #9ce4d4; background: #183b3b; font-size: 11px; white-space: nowrap; }
.assessment-report-section { padding: 16px 0; border-bottom: 1px solid #303c55; }
.assessment-report-section h4 { margin: 0 0 12px; color: #f3f5fb; font-size: 13px; }
.assessment-student-grid, .assessment-metric-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 10px; }
.assessment-student-grid > div, .assessment-metric { padding: 11px; border: 1px solid #303c55; border-radius: 8px; background: #1a2540; min-width: 0; }
.assessment-student-grid span, .assessment-metric span { display: block; margin-bottom: 5px; color: #aab5ca; font-size: 11px; }
.assessment-student-grid strong { display: block; overflow-wrap: anywhere; color: #f0f3fa; font-size: 12px; }
.assessment-metric-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
.assessment-metric strong { display: block; margin-bottom: 5px; color: #72cdbd; font-size: 23px; }
.assessment-detail-list { margin: 0; }
.assessment-detail-row { display: grid; grid-template-columns: minmax(110px, 38%) 1fr; gap: 12px; padding: 8px 0; border-bottom: 1px solid #293650; }
.assessment-detail-row:last-child { border-bottom: 0; }
.assessment-detail-row dt { color: #aab5ca; font-size: 11px; }
.assessment-detail-row dd { margin: 0; color: #e8edf8; font-size: 12px; overflow-wrap: anywhere; }
.assessment-skill-group { margin-top: 14px; }
.assessment-skill-group h4 { margin-bottom: 8px; color: #cbd5e7; font-size: 12px; }
.assessment-skill-list { display: flex; flex-wrap: wrap; gap: 7px; margin: 0; padding: 0; list-style: none; }
.assessment-skill-list li { padding: 6px 9px; border: 1px solid #46516a; border-radius: 6px; background: #202b45; color: #e8edf8; font-size: 11px; }
.assessment-skill-list.positive li { border-color: #27685d; background: #173b38; color: #a6e7d8; }
.assessment-interpretation { margin-top: 15px; padding: 12px; border-left: 3px solid #d5a64c; border-radius: 5px; background: #302b20; }
.assessment-interpretation strong { color: #f1d18c; font-size: 12px; }
.assessment-interpretation p { margin: 6px 0 0; color: #e5dcc7; font-size: 12px; line-height: 1.65; }
.assessment-technical-details { margin-top: 14px; padding-top: 12px; }
.assessment-technical-details summary { cursor: pointer; color: #aab5ca; font-size: 11px; }
.assessment-technical-details > div { display: grid; grid-template-columns: 120px 1fr; gap: 10px; padding: 7px 0; font-size: 10px; }
.assessment-technical-details span { color: #aab5ca; }
.assessment-technical-details code { color: #cbd5e7; overflow-wrap: anywhere; }
@media (max-width: 640px) {
  .assessment-readable { width: min(540px, 82vw); padding: 14px; }
  .assessment-metric-grid { grid-template-columns: 1fr; }
  .assessment-detail-row { grid-template-columns: 1fr; gap: 3px; }
}
`;

type Section =
  | "Overview"
  | "Students"
  | "CV Management"
  | "Assessments"
  | "Analytics";

type ApiRecord = Record<string, any>;

const navigation: {
  label: Section;
  icon: typeof LayoutDashboard;
}[] = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Students", icon: Users },
  { label: "CV Management", icon: FileText },
  { label: "Assessments", icon: Brain },
  { label: "Analytics", icon: BarChart3 },
];

async function apiRequest(
  path: string,
  token: string,
  options: RequestInit = {},
) {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Token ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(
      data.error ||
        data.detail ||
        data.message ||
        `Request failed (${response.status})`,
    );
  }

  return data;
}

function formatNumber(value: unknown) {
  return Number(value || 0).toLocaleString();
}

function formatJourney(value: string | undefined) {
  const labels: Record<string, string> = {
    "after-cbc": "After CBC",
    "after-kcse": "After KCSE",
    university: "University Student",
    graduate: "Graduate",
  };

  return value ? labels[value] || value : "—";
}

function formatQualification(value: string | undefined) {
  const labels: Record<string, string> = {
    cbc: "CBC",
    kcse: "KCSE",
    degree: "Bachelor's Degree",
    diploma: "Diploma",
    certificate: "Certificate",
    postgraduate: "Postgraduate",
    masters: "Master's Degree",
    phd: "PhD",
  };

  return value ? labels[value.toLowerCase()] || value : "—";
}

function formatDate(value: string | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? value
    : date.toLocaleDateString();
}

function humanizeLabel(value: string) {
  return value
    .replaceAll("_", " ")
    .replace(/([a-z])([A-Z])/g, "$1 $2")
    .replace(/\b\w/g, (char) => char.toUpperCase());
}

function displayValue(value: unknown): string {
  if (value === null || value === undefined || value === "") {
    return "Not provided";
  }

  if (typeof value === "boolean") return value ? "Yes" : "No";

  if (Array.isArray(value)) {
    return value.length
      ? value.map(displayValue).join(", ")
      : "None recorded";
  }

  if (typeof value === "object") return "See details below";

  return String(value);
}

function DetailList({
  data,
  excluded = [],
}: {
  data: ApiRecord;
  excluded?: string[];
}) {
  const entries = Object.entries(data || {}).filter(
    ([key, value]) =>
      !excluded.includes(key) &&
      value !== undefined &&
      value !== null &&
      value !== "",
  );

  if (!entries.length) {
    return (
      <p className="assessment-muted">
        No information was recorded.
      </p>
    );
  }

  return (
    <dl className="assessment-detail-list">
      {entries.map(([key, value]) => (
        <div className="assessment-detail-row" key={key}>
          <dt>{humanizeLabel(key)}</dt>
          <dd>
            {typeof value === "object" && !Array.isArray(value)
              ? JSON.stringify(value)
              : displayValue(value)}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function SkillList({
  title,
  skills,
  tone = "neutral",
  emptyText,
}: {
  title: string;
  skills: unknown;
  tone?: "positive" | "neutral";
  emptyText: string;
}) {
  const items = Array.isArray(skills) ? skills : [];

  return (
    <div className="assessment-skill-group">
      <h4>{title}</h4>

      {items.length ? (
        <ul className={`assessment-skill-list ${tone}`}>
          {items.map((skill, index) => (
            <li key={`${String(skill)}-${index}`}>
              {displayValue(skill)}
            </li>
          ))}
        </ul>
      ) : (
        <p className="assessment-muted">{emptyText}</p>
      )}
    </div>
  );
}

function AssessmentReadableDetails({
  assessment,
}: {
  assessment: ApiRecord;
}) {
  const input = assessment.input_data || {};
  const result = assessment.result_data || {};

  const isCvSkills =
    assessment.assessment_type === "cv_skills_assessment" ||
    result.assessment_type === "cv_based_competency_comparison" ||
    Array.isArray(result.not_evidenced_skills);

  const summary = result.summary || {};

  const skillsAssessed = Number(
    summary.career_skills_identified ??
      ((result.demonstrated_skills?.length || 0) +
        (result.not_evidenced_skills?.length || 0)),
  );

  const title = humanizeLabel(
    assessment.assessment_type || "Assessment",
  );

  return (
    <div className="assessment-readable">
      <div className="assessment-report-heading">
        <div>
          <span className="assessment-eyebrow">
            ASSESSMENT REPORT
          </span>
          <h3>{title}</h3>
          <p>Recorded {formatDate(assessment.created_at)}</p>
        </div>

        <span className="assessment-status">Completed</span>
      </div>

      <section className="assessment-report-section">
        <h4>Student information</h4>

        <div className="assessment-student-grid">
          <div>
            <span>Student</span>
            <strong>
              {assessment.student?.name || "Unavailable"}
            </strong>
          </div>

          <div>
            <span>Email</span>
            <strong>
              {assessment.student?.email || "Unavailable"}
            </strong>
          </div>
        </div>
      </section>

      <section className="assessment-report-section">
        <h4>Assessment inputs</h4>

        {isCvSkills ? (
          <div className="assessment-student-grid">
            <div>
              <span>Career of interest</span>
              <strong>
                {input.desired_career ||
                  result.desired_career ||
                  "Not specified"}
              </strong>
            </div>

            <div>
              <span>CV submitted</span>
              <strong>
                {input.cv_id || result.cv_id
                  ? "Yes"
                  : "Not indicated"}
              </strong>
            </div>
          </div>
        ) : (
          <DetailList data={input} excluded={["cv_id"]} />
        )}
      </section>

      {isCvSkills ? (
        <>
          <section className="assessment-report-section">
            <h4>Assessment overview</h4>

            <div className="assessment-metric-grid">
              <div className="assessment-metric">
                <strong>
                  {summary.demonstrated_skills ??
                    result.demonstrated_skills?.length ??
                    0}
                </strong>
                <span>Skills demonstrated</span>
              </div>

              <div className="assessment-metric">
                <strong>
                  {summary.skills_not_evidenced ??
                    result.not_evidenced_skills?.length ??
                    0}
                </strong>
                <span>Skills not evidenced</span>
              </div>

              <div className="assessment-metric">
                <strong>{skillsAssessed}</strong>
                <span>Skills assessed</span>
              </div>
            </div>
          </section>

          <section className="assessment-report-section">
            <h4>Skills assessment</h4>

            <SkillList
              title="Skills demonstrated in the CV"
              skills={result.demonstrated_skills}
              tone="positive"
              emptyText="No matching skills were identified in the CV."
            />

            <SkillList
              title="Skills not evidenced in the CV"
              skills={result.not_evidenced_skills}
              emptyText="No skills were flagged as not evidenced."
            />

            <SkillList
              title="Development recommendations"
              skills={result.development_recommendations}
              emptyText="No specific development recommendations were generated."
            />
          </section>

          {result.interpretation_note && (
            <div className="assessment-interpretation">
              <strong>How to interpret these results</strong>
              <p>{result.interpretation_note}</p>
            </div>
          )}
        </>
      ) : (
        <section className="assessment-report-section">
          <h4>Assessment results</h4>

          <DetailList
            data={result}
            excluded={[
              "cv_id",
              "success",
              "assessment_type",
              "matching_method",
              "interpretation_note",
            ]}
          />

          {result.interpretation_note && (
            <div className="assessment-interpretation">
              <strong>Interpretation</strong>
              <p>{result.interpretation_note}</p>
            </div>
          )}
        </section>
      )}

      <details className="assessment-technical-details">
        <summary>Technical details</summary>

        <div>
          <span>Assessment ID</span>
          <code>{assessment.id ?? "Unavailable"}</code>
        </div>

        <div>
          <span>User ID</span>
          <code>
            {assessment.student?.user_id ?? "Unavailable"}
          </code>
        </div>

        <div>
          <span>Assessment type</span>
          <code>
            {assessment.assessment_type || "Unavailable"}
          </code>
        </div>

        {result.matching_method && (
          <div>
            <span>Matching method</span>
            <code>{humanizeLabel(result.matching_method)}</code>
          </div>
        )}

        {result.cv_id && (
          <div>
            <span>CV reference</span>
            <code>{result.cv_id}</code>
          </div>
        )}
      </details>
    </div>
  );
}

function LoginScreen({
  onLogin,
}: {
  onLogin: (email: string, password: string) => Promise<void>;
}) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setLoading(true);

    try {
      await onLogin(email, password);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Login failed.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="login-page">
      <form className="login-card" onSubmit={submit}>
        <div className="login-brand">
          <div className="brand-mark">
            <GraduationCap size={27} />
          </div>

          <div>
            <strong>Career Intelligence</strong>
            <span>ADMINISTRATION PORTAL</span>
          </div>
        </div>

        <div className="login-heading">
          <span className="eyebrow">ADMINISTRATOR ACCESS</span>
          <h1>Welcome back</h1>
          <p>
            Sign in to manage the Career Intelligence platform.
          </p>
        </div>

        <label htmlFor="email">Email address</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          placeholder="admin@example.com"
          autoComplete="username"
          required
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="Enter your password"
          autoComplete="current-password"
          required
        />

        {error && <div className="error-message">{error}</div>}

        <button
          className="primary-button login-button"
          disabled={loading}
        >
          {loading ? "Signing in..." : "Sign in"}
        </button>

        <div className="login-security">
          <ShieldCheck size={16} />
          <span>
            Restricted access for authorised administrators
          </span>
        </div>
      </form>
    </main>
  );
}

function StatCard({
  label,
  value,
  detail,
  icon: Icon,
}: {
  label: string;
  value: unknown;
  detail: string;
  icon: typeof Users;
}) {
  return (
    <article className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <div className="stat-icon">
          <Icon size={20} />
        </div>
      </div>

      <strong className="stat-value">
        {formatNumber(value)}
      </strong>

      <span className="stat-detail">{detail}</span>
    </article>
  );
}

function EmptyState({ message }: { message: string }) {
  return <div className="empty-state">{message}</div>;
}

export default function App() {
  const [token, setToken] = useState(
    () => sessionStorage.getItem("admin_token") || "",
  );

  const [section, setSection] = useState<Section>("Overview");
  const [overview, setOverview] = useState<ApiRecord | null>(null);
  const [analytics, setAnalytics] = useState<ApiRecord | null>(null);
  const [records, setRecords] = useState<ApiRecord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [mobileMenu, setMobileMenu] = useState(false);
  const [page, setPage] = useState(1);

  const [selectedStudent, setSelectedStudent] =
    useState<ApiRecord | null>(null);

  const [studentDetail, setStudentDetail] =
    useState<ApiRecord | null>(null);

  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState("");

  const openStudentDetails = async (student: ApiRecord) => {
    if (!student.user_id) {
      setDetailError(
        "This student record does not have a linked user account.",
      );
      setSelectedStudent(student);
      setStudentDetail(null);
      return;
    }

    setSelectedStudent(student);
    setStudentDetail(null);
    setDetailError("");
    setDetailLoading(true);

    try {
      const data = await apiRequest(
        `/dashboard/students/${student.user_id}/`,
        token,
      );

      setStudentDetail(data);
    } catch (err) {
      setDetailError(
        err instanceof Error
          ? err.message
          : "Unable to load this student's details.",
      );
    } finally {
      setDetailLoading(false);
    }
  };

  const closeStudentDetails = () => {
    setSelectedStudent(null);
    setStudentDetail(null);
    setDetailError("");
    setDetailLoading(false);
  };

  const logout = useCallback(async () => {
    const currentToken = sessionStorage.getItem("admin_token");

    if (currentToken) {
      try {
        await apiRequest("/logout/", currentToken, {
          method: "POST",
        });
      } catch {
        // Clear the local session even if the logout request fails.
      }
    }

    sessionStorage.removeItem("admin_token");
    setToken("");
    setOverview(null);
    setAnalytics(null);
    setRecords([]);
    setSelectedStudent(null);
    setStudentDetail(null);
  }, []);

  const login = async (email: string, password: string) => {
    const response = await fetch(`${API_BASE}/admin-login/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.error ||
          data.detail ||
          "Invalid administrator credentials.",
      );
    }

    if (!data.token) {
      throw new Error(
        "The server did not return an authentication token.",
      );
    }

    sessionStorage.setItem("admin_token", data.token);
    setToken(data.token);
  };

  const loadDashboard = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const data = await apiRequest(
        "/dashboard/overview/",
        token,
      );

      setOverview(data);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Unable to load dashboard.";

      setError(message);

      if (message.toLowerCase().includes("authentication")) {
        await logout();
      }
    } finally {
      setLoading(false);
    }
  }, [token, logout]);

  const loadAnalytics = useCallback(async () => {
    if (!token) return;

    try {
      const data = await apiRequest(
        "/dashboard/analytics/",
        token,
      );

      setAnalytics(data);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Analytics could not load.",
      );
    }
  }, [token]);

  const loadRecords = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    const endpoints: Record<Section, string> = {
      Overview: "",
      Students: `/dashboard/students/?page=${page}&page_size=20&search=${encodeURIComponent(search)}`,
      "CV Management": `/dashboard/cvs/?page=${page}&page_size=20`,
      Assessments: `/dashboard/assessments/?page=${page}&page_size=20`,
      Analytics: "",
    };

    const keys: Record<Section, string> = {
      Overview: "",
      Students: "students",
      "CV Management": "cvs",
      Assessments: "assessments",
      Analytics: "",
    };

    try {
      const data = await apiRequest(
        endpoints[section],
        token,
      );

      setRecords(data[keys[section]] || []);
    } catch (err) {
      setRecords([]);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load these records.",
      );
    } finally {
      setLoading(false);
    }
  }, [token, section, page, search]);

  useEffect(() => {
    if (token) {
      loadDashboard();
    }
  }, [token, loadDashboard]);

  useEffect(() => {
    if (!token) return;

    if (section === "Analytics") {
      loadAnalytics();
    }

    if (
      section === "Students" ||
      section === "CV Management" ||
      section === "Assessments"
    ) {
      loadRecords();
    }
  }, [token, section, loadAnalytics, loadRecords]);

  if (!token) {
    return <LoginScreen onLogin={login} />;
  }

  const students = overview?.students || {};
  const cvs = overview?.cv_analyses || {};
  const assessments = overview?.assessments || {};

  const journeyData = (
    students.journey_distribution || []
  ).map((item: ApiRecord) => ({
    name: item.journey || "Other",
    total: item.total || 0,
  }));

  const assessmentData = (
    analytics?.assessment_types || []
  ).map((item: ApiRecord) => ({
    name: (item.assessment_type || "Other").replaceAll(
      "_",
      " ",
    ),
    total: item.total || 0,
  }));

  const dailyData = (
    analytics?.daily_assessments || []
  ).map((item: ApiRecord) => ({
    day: item.day,
    total: item.total || 0,
  }));

  return (
    <div className="app-shell">
      <style>{ASSESSMENT_REPORT_CSS}</style>

      {mobileMenu && (
        <button
          className="mobile-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobileMenu(false)}
        />
      )}

      <aside
        className={`sidebar ${
          mobileMenu ? "sidebar-open" : ""
        }`}
      >
        <div className="sidebar-brand">
          <div className="brand-mark">
            <GraduationCap size={25} />
          </div>

          <div>
            <strong>Career Intelligence</strong>
            <span>ADMIN PORTAL</span>
          </div>

          <button
            className="mobile-close"
            onClick={() => setMobileMenu(false)}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="sidebar-section-label">
          WORKSPACE
        </div>

        <nav className="sidebar-nav">
          {navigation.map(({ label, icon: Icon }) => (
            <button
              key={label}
              className={`nav-item ${
                section === label ? "active" : ""
              }`}
              onClick={() => {
                setSection(label);
                setPage(1);
                setMobileMenu(false);
                setError("");
              }}
            >
              <Icon size={19} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Platform access</span>
            </div>
          </div>

          <button className="logout-button" onClick={logout}>
            <LogOut size={18} />
            Sign out
          </button>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="mobile-menu-button"
              onClick={() => setMobileMenu(true)}
              aria-label="Open menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <span className="breadcrumb">
                ADMINISTRATION /
              </span>
              <h1>{section}</h1>
            </div>
          </div>

          <div className="topbar-actions">
            <span className="system-status">
              <span className="status-dot" />
              Admin portal
            </span>

            <button
              className="icon-button"
              onClick={() => {
                loadDashboard();

                if (section === "Analytics") {
                  loadAnalytics();
                }

                if (
                  section === "Students" ||
                  section === "CV Management" ||
                  section === "Assessments"
                ) {
                  loadRecords();
                }
              }}
              title="Refresh data"
            >
              <RefreshCw size={18} />
            </button>
          </div>
        </header>

        <div className="page-content">
          {error && (
            <div className="error-banner">
              <span>{error}</span>

              <button
                onClick={() => setError("")}
                aria-label="Dismiss error"
              >
                <X size={17} />
              </button>
            </div>
          )}

          {section === "Overview" && (
            <>
              <div className="page-intro">
                <div>
                  <h2>Platform overview</h2>
                  <p>
                    Monitor student activity, assessments and
                    employability records across the platform.
                  </p>
                </div>

                <button
                  className="secondary-button"
                  onClick={loadDashboard}
                >
                  <RefreshCw size={16} /> Refresh
                </button>
              </div>

              {loading && !overview ? (
                <EmptyState message="Loading platform statistics..." />
              ) : (
                <>
                  <div className="stats-grid">
                    <StatCard
                      label="Total students"
                      value={students.total_users}
                      detail="Registered student accounts"
                      icon={Users}
                    />

                    <StatCard
                      label="Completed profiles"
                      value={students.completed_profiles}
                      detail="Student profiles completed"
                      icon={GraduationCap}
                    />

                    <StatCard
                      label="CV analyses"
                      value={cvs.total}
                      detail="CV records in the platform"
                      icon={FileText}
                    />

                    <StatCard
                      label="Assessments"
                      value={assessments.total}
                      detail="Recorded assessments"
                      icon={Brain}
                    />
                  </div>

                  <div className="stats-grid secondary-stats">
                    <StatCard
                      label="New registrations"
                      value={
                        students.new_registrations_last_30_days
                      }
                      detail="Last 30 days"
                      icon={Activity}
                    />

                    <StatCard
                      label="Recent assessments"
                      value={assessments.last_30_days}
                      detail="Last 30 days"
                      icon={BookOpen}
                    />

                    <StatCard
                      label="Completed CVs"
                      value={cvs.status_breakdown?.completed}
                      detail="Successfully analysed"
                      icon={ShieldCheck}
                    />

                    <StatCard
                      label="Pending CVs"
                      value={
                        Number(
                          cvs.status_breakdown?.uploaded || 0,
                        ) +
                        Number(
                          cvs.status_breakdown?.processing || 0,
                        )
                      }
                      detail="Uploaded or processing"
                      icon={FileText}
                    />
                  </div>

                  <div className="content-grid">
                    <section className="panel">
                      <div className="panel-heading">
                        <div>
                          <h3>
                            Student journey distribution
                          </h3>
                          <p>
                            Students grouped by their current journey
                          </p>
                        </div>
                      </div>

                      {journeyData.length ? (
                        <div className="chart-container">
                          <ResponsiveContainer
                            width="100%"
                            height="100%"
                          >
                            <BarChart data={journeyData}>
                              <CartesianGrid
                                strokeDasharray="3 3"
                                vertical={false}
                              />
                              <XAxis
                                dataKey="name"
                                tick={{ fontSize: 11 }}
                              />
                              <YAxis allowDecimals={false} />
                              <Tooltip />
                              <Bar
                                dataKey="total"
                                fill="#6558d3"
                                radius={[5, 5, 0, 0]}
                              />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      ) : (
                        <EmptyState message="No student journey data available yet." />
                      )}
                    </section>

                    <section className="panel">
                      <div className="panel-heading">
                        <div>
                          <h3>CV analysis status</h3>
                          <p>
                            Current CV processing records
                          </p>
                        </div>
                      </div>

                      <div className="status-list">
                        {[
                          "completed",
                          "processing",
                          "uploaded",
                          "failed",
                        ].map((status) => (
                          <div
                            className="status-row"
                            key={status}
                          >
                            <span
                              className={`status-indicator ${status}`}
                            />
                            <span className="status-name">
                              {status}
                            </span>
                            <strong>
                              {formatNumber(
                                cvs.status_breakdown?.[status],
                              )}
                            </strong>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>
                </>
              )}
            </>
          )}

          {section === "Students" && (
            <section className="panel table-panel">
              <div className="page-intro">
                <div>
                  <h2>Student records</h2>
                  <p>
                    Review registered students and their profiles.
                  </p>
                </div>

                <div className="search-box">
                  <Search size={17} />

                  <input
                    value={search}
                    onChange={(event) =>
                      setSearch(event.target.value)
                    }
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        setPage(1);
                        loadRecords();
                      }
                    }}
                    placeholder="Search students..."
                  />
                </div>
              </div>

              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Student</th>
                      <th>Email</th>
                      <th>Journey</th>
                      <th>Qualification</th>
                      <th>Course</th>
                      <th>KCSE Grade</th>
                    </tr>
                  </thead>

                  <tbody>
                    {records.map((student, index) => (
                      <tr
                        key={
                          student.id ||
                          student.user_id ||
                          index
                        }
                      >
                        <td>
                          <button
                            type="button"
                            onClick={() =>
                              openStudentDetails(student)
                            }
                            style={{
                              border: 0,
                              padding: 0,
                              background: "transparent",
                              color: "#72cdbd",
                              font: "inherit",
                              fontWeight: 600,
                              cursor: "pointer",
                              textAlign: "left",
                            }}
                            title="View student profile"
                          >
                            {student.full_name ||
                              student.name ||
                              "Unnamed"}
                          </button>
                        </td>

                        <td>{student.email || "—"}</td>
                        <td>{formatJourney(student.journey)}</td>
                        <td>
                          {formatQualification(
                            student.qualification,
                          )}
                        </td>
                        <td>{student.course || "—"}</td>
                        <td>{student.kcse_grade || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {!records.length && (
                  <EmptyState
                    message={
                      loading
                        ? "Loading student records..."
                        : "No student records found."
                    }
                  />
                )}
              </div>

              <div className="table-footer">
                <span>Page {page}</span>

                <div>
                  <button
                    className="secondary-button"
                    disabled={page <= 1 || loading}
                    onClick={() =>
                      setPage((current) => current - 1)
                    }
                  >
                    Previous
                  </button>

                  <button
                    className="secondary-button"
                    disabled={records.length < 20 || loading}
                    onClick={() =>
                      setPage((current) => current + 1)
                    }
                  >
                    Next
                  </button>
                </div>
              </div>
            </section>
          )}

          {section === "CV Management" && (
            <section className="panel table-panel">
              <div className="page-intro">
                <div>
                  <h2>CV management</h2>
                  <p>
                    Review uploaded CVs and their analysis status.
                  </p>
                </div>
              </div>

              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Filename</th>
                      <th>Student</th>
                      <th>File type</th>
                      <th>Status</th>
                      <th>Date uploaded</th>
                    </tr>
                  </thead>

                  <tbody>
                    {records.map((cv, index) => (
                      <tr key={cv.id || index}>
                        <td>
                          <strong>
                            {(() => {
                              try {
                                return decodeURIComponent(
                                  cv.filename || "Unnamed file",
                                );
                              } catch {
                                return (
                                  cv.filename || "Unnamed file"
                                );
                              }
                            })()}
                          </strong>
                        </td>

                        <td>
                          {cv.student?.name || "Unassigned"}
                        </td>

                        <td>{cv.file_type || "—"}</td>

                        <td>
                          <span
                            className={`pill-status ${
                              cv.status || ""
                            }`}
                          >
                            {cv.status || "Unknown"}
                          </span>
                        </td>

                        <td>{formatDate(cv.created_at)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {!records.length && (
                  <EmptyState
                    message={
                      loading
                        ? "Loading CV records..."
                        : "No CV records found."
                    }
                  />
                )}
              </div>

              <div className="table-footer">
                <span>Page {page}</span>

                <div>
                  <button
                    className="secondary-button"
                    disabled={page <= 1 || loading}
                    onClick={() =>
                      setPage((current) => current - 1)
                    }
                  >
                    Previous
                  </button>

                  <button
                    className="secondary-button"
                    disabled={records.length < 20 || loading}
                    onClick={() =>
                      setPage((current) => current + 1)
                    }
                  >
                    Next
                  </button>
                </div>
              </div>
            </section>
          )}

          {section === "Assessments" && (
            <section className="panel table-panel">
              <div className="page-intro">
                <div>
                  <h2>Assessment records</h2>
                  <p>
                    Review student course, career and skills assessments.
                  </p>
                </div>
              </div>

              <div className="table-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Assessment type</th>
                      <th>Student</th>
                      <th>Email</th>
                      <th>Date recorded</th>
                      <th>Details</th>
                    </tr>
                  </thead>

                  <tbody>
                    {records.map((assessment, index) => (
                      <tr key={assessment.id || index}>
                        <td>
                          <strong>
                            {(assessment.assessment_type ||
                              "Assessment")
                              .replaceAll("_", " ")
                              .replace(
                                /\b\w/g,
                                (char: string) =>
                                  char.toUpperCase(),
                              )}
                          </strong>
                        </td>

                        <td>
                          <strong>
                            {assessment.student?.name ||
                              assessment.student?.email ||
                              "Unnamed Student"}
                          </strong>
                        </td>

                        <td>
                          {assessment.student?.email ||
                            "No email"}
                        </td>

                        <td>
                          {formatDate(assessment.created_at)}
                        </td>

                        <td>
                          <details className="assessment-expand">
                            <summary>View assessment</summary>

                            <AssessmentReadableDetails
                              assessment={assessment}
                            />
                          </details>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                {!records.length && (
                  <EmptyState
                    message={
                      loading
                        ? "Loading assessment records..."
                        : "No assessment records found."
                    }
                  />
                )}
              </div>

              <div className="table-footer">
                <span>Page {page}</span>

                <div>
                  <button
                    className="secondary-button"
                    disabled={page <= 1 || loading}
                    onClick={() =>
                      setPage((current) => current - 1)
                    }
                  >
                    Previous
                  </button>

                  <button
                    className="secondary-button"
                    disabled={records.length < 20 || loading}
                    onClick={() =>
                      setPage((current) => current + 1)
                    }
                  >
                    Next
                  </button>
                </div>
              </div>
            </section>
          )}

          {section === "Analytics" && (
            <>
              <div className="page-intro">
                <div>
                  <h2>Platform analytics</h2>
                  <p>
                    Review assessment activity and student
                    registration trends.
                  </p>
                </div>

                <button
                  className="secondary-button"
                  onClick={loadAnalytics}
                >
                  <RefreshCw size={16} /> Refresh
                </button>
              </div>

              <div className="stats-grid analytics-summary">
                <StatCard
                  label="Total assessments"
                  value={analytics?.total_assessments}
                  detail="Recorded assessment activity"
                  icon={Brain}
                />

                <StatCard
                  label="Reporting period"
                  value={analytics?.period?.days || 30}
                  detail="Days included in analytics"
                  icon={BarChart3}
                />
              </div>

              <div className="content-grid">
                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Daily assessment activity</h3>
                      <p>Assessment records over time</p>
                    </div>
                  </div>

                  {dailyData.length ? (
                    <div className="chart-container">
                      <ResponsiveContainer
                        width="100%"
                        height="100%"
                      >
                        <AreaChart data={dailyData}>
                          <CartesianGrid
                            strokeDasharray="3 3"
                            vertical={false}
                          />
                          <XAxis
                            dataKey="day"
                            tick={{ fontSize: 10 }}
                          />
                          <YAxis allowDecimals={false} />
                          <Tooltip />
                          <Area
                            type="monotone"
                            dataKey="total"
                            stroke="#6558d3"
                            fill="#e9e6ff"
                            strokeWidth={2}
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <EmptyState message="No daily assessment data available." />
                  )}
                </section>

                <section className="panel">
                  <div className="panel-heading">
                    <div>
                      <h3>Assessment categories</h3>
                      <p>
                        Distribution by assessment type
                      </p>
                    </div>
                  </div>

                  {assessmentData.length ? (
                    <div className="chart-container">
                      <ResponsiveContainer
                        width="100%"
                        height="100%"
                      >
                        <BarChart
                          data={assessmentData}
                          layout="vertical"
                        >
                          <CartesianGrid
                            strokeDasharray="3 3"
                            horizontal={false}
                          />
                          <XAxis
                            type="number"
                            allowDecimals={false}
                          />
                          <YAxis
                            type="category"
                            dataKey="name"
                            width={125}
                            tick={{ fontSize: 10 }}
                          />
                          <Tooltip />
                          <Bar
                            dataKey="total"
                            fill="#159b91"
                            radius={[0, 5, 5, 0]}
                          />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  ) : (
                    <EmptyState message="No assessment category data available." />
                  )}
                </section>
              </div>
            </>
          )}

          {selectedStudent && (
            <div
              role="presentation"
              onClick={closeStudentDetails}
              style={{
                position: "fixed",
                inset: 0,
                zIndex: 1000,
                background: "rgba(5, 10, 25, 0.78)",
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                padding: "24px",
                overflowY: "auto",
              }}
            >
              <section
                role="dialog"
                aria-modal="true"
                aria-labelledby="student-detail-title"
                onClick={(event) => event.stopPropagation()}
                style={{
                  width: "min(100%, 1050px)",
                  maxHeight: "90vh",
                  overflowY: "auto",
                  background: "#1a2239",
                  color: "#f5f7ff",
                  border: "1px solid rgba(255,255,255,0.12)",
                  borderRadius: "16px",
                  padding: "26px",
                  boxShadow: "0 24px 80px rgba(0,0,0,0.4)",
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "16px",
                    marginBottom: "22px",
                  }}
                >
                  <div>
                    <span
                      style={{
                        color: "#72cdbd",
                        fontSize: "11px",
                        letterSpacing: "1.4px",
                        fontWeight: 700,
                      }}
                    >
                      STUDENT PROFILE
                    </span>

                    <h2
                      id="student-detail-title"
                      style={{
                        margin: "7px 0 4px",
                        fontSize: "24px",
                      }}
                    >
                      {studentDetail?.student?.full_name ||
                        selectedStudent.full_name ||
                        "Student details"}
                    </h2>

                    <p
                      style={{
                        margin: 0,
                        color: "#aeb8ce",
                      }}
                    >
                      {studentDetail?.student?.email ||
                        selectedStudent.email ||
                        "Student account"}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={closeStudentDetails}
                    aria-label="Close student details"
                    style={{
                      border: "1px solid rgba(255,255,255,0.16)",
                      borderRadius: "9px",
                      background: "transparent",
                      color: "#fff",
                      padding: "8px",
                      cursor: "pointer",
                      display: "flex",
                    }}
                  >
                    <X size={20} />
                  </button>
                </div>

                {detailLoading && (
                  <EmptyState message="Loading student profile and history..." />
                )}

                {detailError && (
                  <div
                    className="error-banner"
                    style={{ marginBottom: "16px" }}
                  >
                    {detailError}
                  </div>
                )}

                {studentDetail && (
                  <>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(155px, 1fr))",
                        gap: "12px",
                        marginBottom: "22px",
                      }}
                    >
                      {[
                        [
                          "Assessments",
                          studentDetail.summary?.total_assessments,
                        ],
                        [
                          "CV records",
                          studentDetail.summary?.total_cvs,
                        ],
                      ].map(([label, value]) => (
                        <div
                          key={String(label)}
                          style={{
                            background: "#222d49",
                            borderRadius: "12px",
                            padding: "16px",
                          }}
                        >
                          <span
                            style={{
                              color: "#aeb8ce",
                              fontSize: "12px",
                            }}
                          >
                            {label}
                          </span>

                          <strong
                            style={{
                              display: "block",
                              marginTop: "7px",
                              fontSize: "24px",
                            }}
                          >
                            {formatNumber(value)}
                          </strong>
                        </div>
                      ))}
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: "14px",
                      }}
                    >
                      {[
                        [
                          "Journey",
                          studentDetail.student?.journey,
                        ],
                        [
                          "Qualification",
                          studentDetail.student?.qualification,
                        ],
                        [
                          "Course",
                          studentDetail.student?.course,
                        ],
                        [
                          "Year of study",
                          studentDetail.student?.year_of_study,
                        ],
                        [
                          "KCSE grade",
                          studentDetail.student?.kcse_grade,
                        ],
                        ["Age", studentDetail.student?.age],
                        ["Gender", studentDetail.student?.gender],
                      ].map(([label, value]) => (
                        <section
                          key={String(label)}
                          style={{
                            background: "#222d49",
                            borderRadius: "12px",
                            padding: "16px",
                          }}
                        >
                          <span
                            style={{
                              color: "#aeb8ce",
                              fontSize: "11px",
                            }}
                          >
                            {label}
                          </span>

                          <strong
                            style={{
                              display: "block",
                              marginTop: "7px",
                              overflowWrap: "anywhere",
                              fontSize: "13px",
                            }}
                          >
                            {displayValue(value)}
                          </strong>
                        </section>
                      ))}
                    </div>

                    <section
                      style={{
                        background: "#222d49",
                        borderRadius: "12px",
                        padding: "18px",
                        marginTop: "16px",
                      }}
                    >
                      <h3 style={{ margin: "0 0 12px" }}>
                        Academic information
                      </h3>

                      <pre
                        style={{
                          whiteSpace: "pre-wrap",
                          overflowWrap: "anywhere",
                          color: "#d8deed",
                          font: "inherit",
                          fontSize: "13px",
                        }}
                      >
                        {studentDetail.student?.academic_information
                          ? JSON.stringify(
                              studentDetail.student
                                .academic_information,
                              null,
                              2,
                            )
                          : "No additional academic information recorded."}
                      </pre>
                    </section>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns:
                          "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: "14px",
                        marginTop: "16px",
                      }}
                    >
                      {[
                        [
                          "Interests",
                          studentDetail.student?.interests,
                        ],
                        [
                          "Skills",
                          studentDetail.student?.skills,
                        ],
                        [
                          "Career goals",
                          studentDetail.student?.career_goals,
                        ],
                        [
                          "Hobbies",
                          studentDetail.student?.hobbies,
                        ],
                        [
                          "Personality assessment",
                          studentDetail.student?.personality_results,
                        ],
                      ].map(([heading, value]) => (
                        <section
                          key={String(heading)}
                          style={{
                            background: "#222d49",
                            borderRadius: "12px",
                            padding: "18px",
                            minWidth: 0,
                          }}
                        >
                          <h3 style={{ margin: "0 0 12px" }}>
                            {heading}
                          </h3>

                          <pre
                            style={{
                              whiteSpace: "pre-wrap",
                              overflowWrap: "anywhere",
                              color: "#d8deed",
                              font: "inherit",
                              fontSize: "13px",
                              margin: 0,
                            }}
                          >
                            {value === null ||
                            value === undefined ||
                            value === "" ||
                            (Array.isArray(value) &&
                              value.length === 0)
                              ? "No information recorded."
                              : typeof value === "string"
                                ? value
                                : JSON.stringify(value, null, 2)}
                          </pre>
                        </section>
                      ))}
                    </div>

                    <section
                      style={{
                        background: "#222d49",
                        borderRadius: "12px",
                        padding: "18px",
                        marginTop: "16px",
                      }}
                    >
                      <h3 style={{ margin: "0 0 12px" }}>
                        CV records ({studentDetail.cvs?.length || 0})
                      </h3>

                      {studentDetail.cvs?.length ? (
                        <div className="table-scroll">
                          <table>
                            <thead>
                              <tr>
                                <th>Filename</th>
                                <th>Type</th>
                                <th>Status</th>
                                <th>Date uploaded</th>
                              </tr>
                            </thead>

                            <tbody>
                              {studentDetail.cvs.map(
                                (cv: ApiRecord) => (
                                  <tr key={cv.id}>
                                    <td>
                                      {cv.filename || "Unnamed file"}
                                    </td>
                                    <td>{cv.file_type || "—"}</td>
                                    <td>
                                      <span
                                        className={`pill-status ${
                                          cv.status || ""
                                        }`}
                                      >
                                        {cv.status || "Unknown"}
                                      </span>
                                    </td>
                                    <td>
                                      {formatDate(cv.created_at)}
                                    </td>
                                  </tr>
                                ),
                              )}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <EmptyState message="No CV records are linked to this student." />
                      )}

                      {studentDetail.cvs?.map(
                        (cv: ApiRecord) =>
                          cv.analysis_results && (
                            <details
                              key={`${cv.id}-analysis`}
                              style={{ marginTop: "12px" }}
                            >
                              <summary
                                style={{
                                  cursor: "pointer",
                                  color: "#72cdbd",
                                }}
                              >
                                View analysis:{" "}
                                {cv.filename || "CV"}
                              </summary>

                              <pre
                                style={{
                                  whiteSpace: "pre-wrap",
                                  overflowWrap: "anywhere",
                                  fontSize: "12px",
                                  color: "#d8deed",
                                }}
                              >
                                {JSON.stringify(
                                  cv.analysis_results,
                                  null,
                                  2,
                                )}
                              </pre>
                            </details>
                          ),
                      )}
                    </section>

                    <section
                      style={{
                        background: "#222d49",
                        borderRadius: "12px",
                        padding: "18px",
                        marginTop: "16px",
                      }}
                    >
                      <h3 style={{ margin: "0 0 12px" }}>
                        Assessment history (
                        {studentDetail.assessments?.length || 0})
                      </h3>

                      {studentDetail.assessments?.length ? (
                        <div className="table-scroll">
                          <table>
                            <thead>
                              <tr>
                                <th>Assessment</th>
                                <th>Date</th>
                                <th>Result</th>
                              </tr>
                            </thead>

                            <tbody>
                              {studentDetail.assessments.map(
                                (item: ApiRecord) => (
                                  <tr key={item.id}>
                                    <td>
                                      {(
                                        item.assessment_type ||
                                        "Assessment"
                                      ).replaceAll("_", " ")}
                                    </td>

                                    <td>
                                      {formatDate(item.created_at)}
                                    </td>

                                    <td>
                                      <details>
                                        <summary
                                          style={{
                                            cursor: "pointer",
                                            color: "#72cdbd",
                                          }}
                                        >
                                          View result
                                        </summary>

                                        <pre
                                          style={{
                                            whiteSpace: "pre-wrap",
                                            overflowWrap: "anywhere",
                                            fontSize: "12px",
                                            color: "#d8deed",
                                            maxWidth: "420px",
                                          }}
                                        >
                                          {JSON.stringify(
                                            item.result_data,
                                            null,
                                            2,
                                          )}
                                        </pre>
                                      </details>
                                    </td>
                                  </tr>
                                ),
                              )}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <EmptyState message="No assessment history is available for this student." />
                      )}
                    </section>
                  </>
                )}
              </section>
            </div>
          )}

          <footer className="page-footer">
            <span>
              Career Intelligence & Employability Readiness
            </span>
            <span>Administrator workspace</span>
          </footer>
        </div>
      </main>
    </div>
  );
}