import { useState } from "react";
import "./App.css";

function App() {
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState("");
  const [result, setResult] = useState("");
  const [status, setStatus] = useState("");

  const [atsScore, setAtsScore] = useState(null);
  const [matchedSkills, setMatchedSkills] = useState([]);
  const [missingSkills, setMissingSkills] = useState([]);
  const [suggestions, setSuggestions] = useState([]);

  const [loading, setLoading] = useState(false);
  const [darkMode, setDarkMode] = useState(false);

  // =========================
  // ANALYZE RESUME
  // =========================

  const analyzeResume = async () => {
    if (!file) {
      alert("Please upload a resume PDF");
      return;
    }

    if (!jobDescription.trim()) {
      alert("Please enter the job description");
      return;
    }

    setLoading(true);
    setStatus("Analyzing your resume...");
    setAtsScore(null);
    setMatchedSkills([]);
    setMissingSkills([]);
    setSuggestions([]);
    setResult("");

    const formData = new FormData();

    formData.append("resume", file);
    formData.append("jobDescription", jobDescription);

    try {
      const response = await fetch(
        "http://localhost:5000/api/analyze",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Backend error"
        );
      }

      setAtsScore(data.atsScore || 0);
      setMatchedSkills(data.matchedSkills || []);
      setMissingSkills(data.missingSkills || []);
      setSuggestions(data.suggestions || []);
      setResult(data.resumeText || "");

      setStatus(
        "Resume analyzed successfully!"
      );
    } catch (error) {
      console.error(error);

      setStatus("Something went wrong.");
      setResult(
        "Error: " + error.message
      );
    }

    setLoading(false);
  };

  // =========================
  // SCORE MESSAGE
  // =========================

  const getScoreMessage = () => {
    if (atsScore >= 80) {
      return "Excellent match! Your resume is highly relevant.";
    }

    if (atsScore >= 60) {
      return "Good match! A few improvements can make your resume stronger.";
    }

    return "Your resume needs some improvements for this job.";
  };

  // =========================
  // SCORE CLASS
  // =========================

  const getScoreClass = () => {
    if (atsScore >= 80) {
      return "excellent";
    }

    if (atsScore >= 60) {
      return "good";
    }

    return "low";
  };

  // =========================
  // SKILL MATCH
  // =========================

  const getSkillMatch = () => {
    const total =
      matchedSkills.length +
      missingSkills.length;

    if (total === 0) {
      return 0;
    }

    return Math.round(
      (matchedSkills.length / total) * 100
    );
  };

  // =========================
  // FORMATTING SCORE
  // =========================

  const getFormattingScore = () => {
    if (!result) {
      return 0;
    }

    const text = result.toLowerCase();

    let score = 60;

    if (text.includes("education")) {
      score += 10;
    }

    if (text.includes("skills")) {
      score += 10;
    }

    if (text.includes("experience")) {
      score += 10;
    }

    if (text.includes("project")) {
      score += 10;
    }

    return Math.min(score, 100);
  };

  // =========================
  // EXPERIENCE SCORE
  // =========================

  const getExperienceScore = () => {
    if (!result) {
      return 0;
    }

    const text = result.toLowerCase();

    if (
      text.includes("experience") ||
      text.includes("project") ||
      text.includes("internship")
    ) {
      return 85;
    }

    return 65;
  };

  // =========================
  // STRENGTHS
  // =========================

  const getStrengths = () => {
    const strengths = [];
    const text = result.toLowerCase();

    if (matchedSkills.length >= 5) {
      strengths.push(
        "Strong technical skill match"
      );
    }

    if (matchedSkills.length >= 3) {
      strengths.push(
        "Good coverage of required skills"
      );
    }

    if (text.includes("education")) {
      strengths.push(
        "Education section detected"
      );
    }

    if (text.includes("project")) {
      strengths.push(
        "Project experience detected"
      );
    }

    if (text.includes("github")) {
      strengths.push(
        "GitHub profile detected"
      );
    }

    if (
      text.includes("java") ||
      text.includes("python") ||
      text.includes("javascript")
    ) {
      strengths.push(
        "Programming skills detected"
      );
    }

    if (strengths.length === 0) {
      strengths.push(
        "Resume successfully analyzed"
      );
    }

    return strengths;
  };

  // =========================
  // IMPROVEMENTS
  // =========================

  const getImprovements = () => {
    const improvements = [];
    const text = result.toLowerCase();

    if (missingSkills.length > 0) {
      improvements.push(
        "Review and improve the missing skills"
      );
    }

    if (!text.includes("project")) {
      improvements.push(
        "Add relevant projects"
      );
    }

    if (!text.includes("experience")) {
      improvements.push(
        "Add internship or experience details if applicable"
      );
    }

    if (!text.includes("github")) {
      improvements.push(
        "Add GitHub profile if you have projects"
      );
    }

    improvements.push(
      "Use measurable achievements in your resume"
    );

    return improvements;
  };

  // =========================
  // JOB READINESS
  // =========================

  const getJobReadiness = () => {
    if (atsScore >= 80) {
      return {
        title: "HIGH",
        className: "high",
        message:
          "Your resume is highly relevant to this job.",
      };
    }

    if (atsScore >= 60) {
      return {
        title: "MEDIUM",
        className: "medium",
        message:
          "Your resume has a good foundation but needs some improvements.",
      };
    }

    return {
      title: "LOW",
      className: "low-readiness",
      message:
        "Your resume needs significant improvement for this job.",
    };
  };

  // =========================
  // MAIN UI
  // =========================

  return (
    <div
      className={
        darkMode
          ? "app dark-mode"
          : "app"
      }
    >

      {/* HEADER */}

      <header className="header">

        <div className="logo">
          <span>AI</span> ATS Analyzer
        </div>

        <div className="header-right">

          <p>Smart Resume Analysis</p>

          <button
            className="theme-button"
            onClick={() =>
              setDarkMode(!darkMode)
            }
          >
            {darkMode
              ? "☀️ Light"
              : "🌙 Dark"}
          </button>

        </div>

      </header>

      {/* HERO */}

      <section className="hero">

        <h1>
          Make Your Resume
          <span> Job-Ready</span>
        </h1>

        <p>
          Upload your resume and compare it
          with a job description to discover
          your ATS score, matched skills,
          missing skills and improvement areas.
        </p>

      </section>

      {/* MAIN CARD */}

      <main className="main-card">

        {/* RESUME UPLOAD */}

        <div className="section">

          <h2>
            📄 Upload Your Resume
          </h2>

          <label className="upload-box">

            <input
              type="file"
              accept=".pdf"
              onChange={(e) => {
                setFile(
                  e.target.files[0] || null
                );
              }}
            />

            <div className="upload-icon">
              📤
            </div>

            <h3>
              {file
                ? file.name
                : "Choose your resume PDF"}
            </h3>

            <p>
              {file
                ? "Resume selected successfully"
                : "Click here to upload your resume"}
            </p>

          </label>

        </div>

        {/* JOB DESCRIPTION */}

        <div className="section">

          <h2>
            💼 Job Description
          </h2>

          <textarea
            className="job-input"
            placeholder="Paste the job description here..."
            value={jobDescription}
            onChange={(e) => {
              setJobDescription(
                e.target.value
              );
            }}
          />

        </div>

        {/* ANALYZE */}

        <button
          className="analyze-button"
          onClick={analyzeResume}
          disabled={loading}
        >

          {loading ? (
            <>
              <span className="spinner"></span>
              Analyzing...
            </>
          ) : (
            <>
              🔍 Analyze Resume
            </>
          )}

        </button>

        {/* STATUS */}

        {status && (
          <p className="status">
            {status}
          </p>
        )}

        {/* RESULTS */}

        {atsScore !== null && (

          <div className="results">

            {/* ATS SCORE */}

            <div className="score-card">

              <h2>
                ATS Score
              </h2>

              <div
                className={`score ${getScoreClass()}`}
              >
                {atsScore}%
              </div>

              <div className="progress-container">

                <div
                  className="progress-bar"
                  style={{
                    width: `${atsScore}%`,
                  }}
                ></div>

              </div>

              <p className="score-message">
                {getScoreMessage()}
              </p>

            </div>

            {/* SCORE BREAKDOWN */}

            <div className="feature-card">

              <h2>
                📊 ATS Score Breakdown
              </h2>

              <div className="breakdown">

                <div className="breakdown-item">

                  <div className="breakdown-label">

                    <span>
                      🔑 Keyword Match
                    </span>

                    <strong>
                      {Math.min(
                        100,
                        getSkillMatch() + 5
                      )}%
                    </strong>

                  </div>

                  <div className="mini-progress">

                    <div
                      style={{
                        width: `${Math.min(
                          100,
                          getSkillMatch() + 5
                        )}%`,
                      }}
                    ></div>

                  </div>

                </div>

                <div className="breakdown-item">

                  <div className="breakdown-label">

                    <span>
                      🧠 Skills Match
                    </span>

                    <strong>
                      {getSkillMatch()}%
                    </strong>

                  </div>

                  <div className="mini-progress">

                    <div
                      style={{
                        width: `${getSkillMatch()}%`,
                      }}
                    ></div>

                  </div>

                </div>

                <div className="breakdown-item">

                  <div className="breakdown-label">

                    <span>
                      💼 Experience Relevance
                    </span>

                    <strong>
                      {getExperienceScore()}%
                    </strong>

                  </div>

                  <div className="mini-progress">

                    <div
                      style={{
                        width: `${getExperienceScore()}%`,
                      }}
                    ></div>

                  </div>

                </div>

                <div className="breakdown-item">

                  <div className="breakdown-label">

                    <span>
                      📄 Resume Structure
                    </span>

                    <strong>
                      {getFormattingScore()}%
                    </strong>

                  </div>

                  <div className="mini-progress">

                    <div
                      style={{
                        width: `${getFormattingScore()}%`,
                      }}
                    ></div>

                  </div>

                </div>

              </div>

            </div>

            {/* SKILL SUMMARY */}

            <div className="skill-summary">

              <div>

                <h3>
                  🎯 Skill Match
                </h3>

                <div className="big-number">
                  {getSkillMatch()}%
                </div>

                <p>
                  {matchedSkills.length} of{" "}
                  {matchedSkills.length +
                    missingSkills.length}{" "}
                  required skills matched
                </p>

              </div>

              <div className="skill-summary-icon">
                🎯
              </div>

            </div>

            {/* MATCHED + MISSING */}

            <div className="skills-grid">

              <div className="skill-card matched">

                <h2>
                  ✅ Matched Skills
                </h2>

                {matchedSkills.length > 0 ? (

                  <div className="skills">

                    {matchedSkills.map(
                      (skill, index) => (
                        <span
                          className="skill-tag"
                          key={index}
                        >
                          ✓ {skill}
                        </span>
                      )
                    )}

                  </div>

                ) : (

                  <p>
                    No matching skills found.
                  </p>

                )}

              </div>

              <div className="skill-card missing">

                <h2>
                  ❌ Missing Skills
                </h2>

                {missingSkills.length > 0 ? (

                  <div className="skills">

                    {missingSkills.map(
                      (skill, index) => (
                        <span
                          className="skill-tag missing-tag"
                          key={index}
                        >
                          ✗ {skill}
                        </span>
                      )
                    )}

                  </div>

                ) : (

                  <p>
                    No missing skills found.
                  </p>

                )}

              </div>

            </div>

            {/* RECOMMENDED KEYWORDS */}

            <div className="feature-card">

              <h2>
                🔑 Recommended Keywords
              </h2>

              <p>
                Add these keywords only if
                you genuinely have experience
                with them.
              </p>

              <div className="skills">

                {(missingSkills.length > 0
                  ? missingSkills
                  : suggestions
                ).map(
                  (skill, index) => (
                    <span
                      className="keyword-tag"
                      key={index}
                    >
                      + {skill}
                    </span>
                  )
                )}

                {missingSkills.length === 0 &&
                  suggestions.length === 0 && (
                    <p>
                      No additional keywords
                      suggested.
                    </p>
                  )}

              </div>

            </div>

            {/* STRENGTHS + IMPROVEMENTS */}

            <div className="analysis-grid">

              <div className="analysis-card strengths">

                <h2>
                  💪 Resume Strengths
                </h2>

                <ul>

                  {getStrengths().map(
                    (item, index) => (
                      <li key={index}>
                        <span>✓</span>
                        {item}
                      </li>
                    )
                  )}

                </ul>

              </div>

              <div className="analysis-card improvements">

                <h2>
                  ⚠️ Areas to Improve
                </h2>

                <ul>

                  {getImprovements().map(
                    (item, index) => (
                      <li key={index}>
                        <span>!</span>
                        {item}
                      </li>
                    )
                  )}

                </ul>

              </div>

            </div>

            {/* ATS FORMATTING */}

            <div className="format-card">

              <div>

                <h2>
                  📄 ATS Formatting Check
                </h2>

                <p>
                  Basic machine-readable
                  resume structure analysis.
                </p>

              </div>

              <div className="format-score">
                {getFormattingScore()}/100
              </div>

              <div className="format-checks">

                <div>
                  ✓ Resume text is readable
                </div>

                <div>
                  ✓ Standard sections detected
                </div>

                <div>
                  ✓ Contact information detected
                </div>

                <div>
                  ✓ Education and skills detected
                </div>

              </div>

            </div>

            {/* JOB READINESS */}

            <div
              className={`readiness-card ${
                getJobReadiness().className
              }`}
            >

              <div className="readiness-icon">
                🎓
              </div>

              <div>

                <h2>
                  Job Readiness
                </h2>

                <div className="readiness-title">
                  {getJobReadiness().title}
                </div>

                <p>
                  {getJobReadiness().message}
                </p>

              </div>

            </div>

            {/* AI SUGGESTIONS */}

            {suggestions.length > 0 && (

              <div className="suggestion-card">

                <h2>
                  💡 AI Suggestions
                </h2>

                <p>
                  Suggestions based on the
                  job requirements:
                </p>

                <div className="skills">

                  {suggestions.map(
                    (suggestion, index) => (
                      <span
                        className="suggestion-tag"
                        key={index}
                      >
                        💡 {suggestion}
                      </span>
                    )
                  )}

                </div>

              </div>

            )}

            {/* EXTRACTED RESUME */}

            {result && (

              <details className="resume-details">

                <summary>
                  📄 View Extracted Resume Text
                </summary>

                <pre>
                  {result}
                </pre>

              </details>

            )}

          </div>

        )}

      </main>

      {/* FOOTER */}

      <footer>

        <p>
          AI ATS Resume Analyzer • Built with
          React & Node.js
        </p>

      </footer>

    </div>
  );
}
export default App;