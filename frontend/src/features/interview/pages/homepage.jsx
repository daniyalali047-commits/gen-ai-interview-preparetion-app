import { useState, useRef, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router';
import '../style/home.scss';
import { useInterviewhook } from '../hook/useinterview.js';
import { AuthContext } from '../../authenticaton/auth.context.jsx';
import { logout } from '../../authenticaton/services/auth-api.js';

const Homepage = () => {
  const { loading, generatereport, getreports, reports } = useInterviewhook();
  const { user, setUser } = useContext(AuthContext);
  const navigate = useNavigate();
  const [jobdescription, setjobdescription] = useState('');
  const [selfdescription, setselfdescription] = useState('');

  const [generationError, setGenerationError] = useState('');
  const [reportsLoading, setReportsLoading] = useState(true);
  const [reportsError, setReportsError] = useState('');
  const [logoutDialogOpen, setLogoutDialogOpen] = useState(false);
  const [logoutEmail, setLogoutEmail] = useState('');
  const [logoutError, setLogoutError] = useState('');
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const resumeinputref = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);

  useEffect(() => {
    if (!user?.id) {
      return;
    }

    setReportsLoading(true);
    getreports(user.id)
      .catch((error) => {
        setReportsError(error.response?.data?.message || error.message || 'Could not load your reports.');
      })
      .finally(() => setReportsLoading(false));
  }, [getreports, user?.id]);

  const handleFileChange = (event) => {
    const file = event.target.files?.[0];
    setSelectedFile(file ?? null);
  };

  const openLogoutDialog = () => {
    setLogoutEmail('');
    setLogoutError('');
    setLogoutDialogOpen(true);
  };

  const closeLogoutDialog = () => {
    if (isLoggingOut) {
      return;
    }

    setLogoutDialogOpen(false);
    setLogoutEmail('');
    setLogoutError('');
  };

  const handleLogout = async (event) => {
    event.preventDefault();
    setLogoutError('');

    const enteredEmail = logoutEmail.trim().toLowerCase();
    const accountEmail = user?.email?.trim().toLowerCase();

    if (!accountEmail || enteredEmail !== accountEmail) {
      setLogoutError('The email does not match your signed-in account.');
      return;
    }

    setIsLoggingOut(true);
    try {
      await logout();
      setUser(null);
      navigate('/login', { replace: true });
    } catch (error) {
      setLogoutError(error.response?.data?.message || 'Could not log out. Please try again.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  if (loading) {
    return (
      <main className='home'>
        <section className='generation-loading' role='status' aria-live='polite'>
          <span className='generation-spinner' aria-hidden='true' />
          <h1>Doing the magic</h1>
          <p>We’re reviewing your resume and preparing your interview report.</p>
        </section>
      </main>
    );
  }

  const clearSelectedFile = () => {
    setSelectedFile(null);

    if (resumeinputref.current) {
      resumeinputref.current.value = '';
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setGenerationError('');

    if (!jobdescription.trim() || !selfdescription.trim() || !selectedFile) {
      alert('Please add your job description, self description, and resume PDF before generating a report.');
      return;
    }

    try {
      const report = await generatereport({
        jobdescription,
        selfdescription,
        resumeFile: selectedFile,
      });
      const reportId = report._id ?? report.id;

      if (!reportId) {
        throw new Error('The report was generated, but no report ID was returned.');
      }

      navigate(`/interview/${reportId}`);
    } catch (error) {
      setGenerationError(
        error.response?.data?.message || error.message || 'Could not generate the report. Please try again.',
      );
    }
  };

  return (
    <main className='home'>
      <div className='workspace-shell'>
        <nav className='home-navigation' aria-label='Main navigation'>
          <a className='home-brand' href='#page-top'>GEN AI INTERVIEW PREPARATION</a>
          <div className='home-navigation-links'>
            <a href='#about'>About us</a>
            <a href='#generate-report'>Generate report</a>
            <a href='#your-reports'>Your reports</a>
            <button type='button' className='logout-button' onClick={openLogoutDialog}>
              Log out
            </button>
          </div>
        </nav>

        <section className='landing-hero' id='page-top' aria-labelledby='landing-heading'>
          <div className='landing-hero-copy'>
            <p className='landing-eyebrow'>Your next opportunity starts here</p>
            <h1 id='landing-heading'>Walk into your next interview with confidence.</h1>
            <p>
              Turn your resume and a job description into focused interview practice,
              meaningful skill insights, and a preparation plan built around you.
            </p>
            <a className='landing-cta' href='#generate-report'>Create my interview report</a>
          </div>
          <div className='landing-highlights' aria-label='What your report includes'>
            <article className='landing-highlight'>
              <span aria-hidden='true'>01</span>
              <div>
                <h2>Questions that fit the role</h2>
                <p>Practice technical and behavioral questions tailored to your target job.</p>
              </div>
            </article>
            <article className='landing-highlight'>
              <span aria-hidden='true'>02</span>
              <div>
                <h2>Know where to focus</h2>
                <p>See skill gaps and priorities based on your experience and the role.</p>
              </div>
            </article>
            <article className='landing-highlight'>
              <span aria-hidden='true'>03</span>
              <div>
                <h2>A practical plan</h2>
                <p>Get clear next steps to make your preparation more focused.</p>
              </div>
            </article>
          </div>
        </section>

        <section className='about-section' id='about' aria-labelledby='about-heading'>
          <div className='about-copy'>
            <p className='landing-eyebrow'>About us</p>
            <h2 id='about-heading'>Interview preparation shaped around your goals.</h2>
            <p>
              Gen AI Interview Preparation helps you connect your real experience
              with the job you want. It brings tailored questions, skill-gap insights,
              and actionable preparation steps together in one place.
            </p>
          </div>
          <aside className='about-note'>
            <span className='about-note-icon' aria-hidden='true'>✦</span>
            <p>
              Your report is a personalized starting point. Review AI-generated
              suggestions and adapt them to your own experience.
            </p>
          </aside>
        </section>

        <header className='workspace-header' id='generate-report' aria-labelledby='generate-report-heading'>
          <div className='workspace-title-wrap'>
            <span className='spark-icon'>✦</span>
            <div>
              <h2 id='generate-report-heading'>Generate a tailored interview report</h2>
            </div>
          </div>

        

          <div className='header-badges'>
            <span className='mini-badge'>AI review</span>
            <span className='mini-badge'>PDF-ready</span>
          </div>
        </header>

        <form className='panel-grid' onSubmit={handleSubmit}>
          <section className='left panel'>
            <label htmlFor='jobDescription' className='panel-label'>Job Description</label>
            <textarea
              name='jobDescription'
              id='jobDescription'
              value={jobdescription}
              onChange={(event) => setjobdescription(event.target.value)}
              placeholder='Paste the job description here...'
            />
          </section>

          <section className='right panel'>
            <div className='upload-block'>
              <label htmlFor='resume' className='panel-label'>Upload Resume</label>

              <div className='upload-row'>
                <label className='upload-button' htmlFor='resume'>
                  <span className='button-icon'>↑</span>
                  Upload Resume
                </label>

                <div className='file-pill'>
                  <span className='file-dot'>PDF</span>
                  <span className='selected-file-name'>
                    {selectedFile ? selectedFile.name : 'No file selected'}
                  </span>

                  {selectedFile && (
                    <button
                      type='button'
                      className='remove-file-btn'
                      onClick={clearSelectedFile}
                      aria-label='Remove selected file'
                    >
                      ×
                    </button>
                  )}
                </div>
              </div>

              <input
                ref={resumeinputref}
                type='file'
                name='resume'
                id='resume'
                accept='.pdf'
                onChange={handleFileChange}
              />
            </div>

            <div className='self-description'>
              <label htmlFor='selfDescription' className='panel-label'>Self Description</label>
              <textarea
                name='selfDescription'
                id='selfDescription'
                value={selfdescription}
                onChange={(event) => setselfdescription(event.target.value)}
                placeholder='Write about your experience, strengths, and background...'
              />
            </div>

            <div className='input-group action-group'>
              {generationError && <p className='generation-error' role='alert'>{generationError}</p>}
              <button type='submit' id='generateReport' disabled={loading}>
                <span className='button-icon'>⚡</span>
                {loading ? 'Generating...' : 'Generate Report'}
              </button>
            </div>
          </section>
        </form>

        <section className='reports-section' id='your-reports' aria-labelledby='reports-heading'>
          <h2 id='reports-heading'>Your generated reports</h2>
          {reportsLoading ? (
            <p className='reports-message'>Loading your reports...</p>
          ) : reportsError ? (
            <p className='reports-message reports-error' role='alert'>{reportsError}</p>
          ) : reports.length === 0 ? (
            <p className='reports-message'>Your generated reports will appear here.</p>
          ) : (
            <div className='reports-list'>
              {reports.map((item) => {
                const reportId = item._id ?? item.id;

                return (
                  <button
                    className='report-item'
                    key={reportId}
                    type='button'
                    onClick={() => navigate(`/interview/${reportId}`)}
                    disabled={!reportId}
                  >
                    <span>{item.title || 'Interview report'}</span>
                    <span className='report-date'>
                      {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>
      {logoutDialogOpen && (
        <div className='logout-dialog-backdrop'>
          <section
            className='logout-dialog'
            role='dialog'
            aria-modal='true'
            aria-labelledby='logout-dialog-heading'
            aria-describedby='logout-dialog-description'
          >
            <h2 id='logout-dialog-heading'>Confirm log out</h2>
            <p id='logout-dialog-description'>
              To sign out of <strong>{user?.email}</strong>, enter that email below.
            </p>
            <form onSubmit={handleLogout}>
              <label htmlFor='logout-email'>Account email</label>
              <input
                autoFocus
                autoComplete='email'
                id='logout-email'
                name='email'
                type='email'
                value={logoutEmail}
                onChange={(event) => {
                  setLogoutEmail(event.target.value);
                  setLogoutError('');
                }}
                required
              />
              {logoutError && <p className='logout-error' role='alert'>{logoutError}</p>}
              <div className='logout-dialog-actions'>
                <button type='button' className='logout-cancel' onClick={closeLogoutDialog} disabled={isLoggingOut}>
                  Cancel
                </button>
                <button type='submit' disabled={isLoggingOut}>
                  {isLoggingOut ? 'Logging out…' : 'Log out'}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}
    </main>
  );
};

export default Homepage;