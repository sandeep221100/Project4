import type { MouseEvent } from 'react';

import './styles/landing.css';

function Logo() {
  return (
    <a className="logo" href="#top">
      <b>↗</b>career<span>canvas</span>
    </a>
  );
}

function Landing({ onStart }: { onStart: () => void }) {
  const start = (event: MouseEvent) => {
    event.preventDefault();
    onStart();
  };

  return (
    <div className="landing-page graph-canvas">
      <main>
        <nav className="nav container" id="top">
          <Logo />
          <a className="save-login" href="#" onClick={start} data-testid="link-login-save">
            LOG IN &middot; SAVE PROGRESS
          </a>
          <div>
            <a href="#how">How it works</a>
            <a href="#templates">Templates</a>
            <a className="editorial-badge" href="#" onClick={start} data-testid="link-start-building">
              START BUILDING
            </a>
          </div>
        </nav>

        <section className="hero container" id="hero">
          <div>
            <p className="kicker">&mdash; YOUR CAREER, IN MOTION</p>
            <h1>
              Make your
              <br />
              experience <mark>move.</mark>
            </h1>
            <p className="lead">
              Build a clear, confident career story. Then turn it into the resume that gets your work noticed.
            </p>
            <p>
              <a className="button" href="#" onClick={start} data-testid="button-build-resume">
                BUILD MY RESUME <b>&rarr;</b>
              </a>
            </p>
            <div className="note">
              <b>01</b>
              <span>
                <strong>Your profile is the source.</strong>
                <br />
                Every resume begins with your real work.
              </span>
            </div>
          </div>
          <div className="hero-art">
            <i className="orb blue" />
            <i className="orb red" />
            <i className="axis x" />
            <i className="axis y" />
            <article className="resume">
              <header>
                <span>AM</span>
                <div>
                  <b>Alex Morgan</b>
                  <small>Product leader &middot; Builder</small>
                </div>
                <i />
              </header>
              <p className="contact">alex@domain.com &middot; Bengaluru, IN</p>
              <hr />
              <label>PROFESSIONAL SUMMARY</label>
              <div className="lines">
                <i />
                <i />
                <i />
              </div>
              <label>EXPERIENCE</label>
              <div className="job">
                <div>
                  <b>Northstar Labs</b>
                  <small>Senior Product Manager</small>
                </div>
                <time>2021 &mdash; NOW</time>
              </div>
              <ul>
                <li>Built a product engine around customer evidence.</li>
                <li>
                  Improved activation by <strong>32%</strong>.
                </li>
              </ul>
              <label>SELECTED SKILLS</label>
              <p className="pills">
                <span>Strategy</span>
                <span>Research</span>
                <span>Analytics</span>
              </p>
            </article>
            <article className="resume-mini">
              <span className="editorial-badge">MODERN TEMPLATE</span>
              <header>
                <b />
                <small />
              </header>
              <hr />
              <label>CORE STRENGTHS</label>
              <p>
                <i />
                <i />
                <i />
              </p>
              <label>SELECTED WORK</label>
              <div>
                <b>Customer research hub</b>
                <small>Product strategy &middot; 2024</small>
              </div>
              <div>
                <b>Portfolio analytics</b>
                <small>Growth systems &middot; 2023</small>
              </div>
            </article>
            <aside className="callout green">
              ✓{' '}
              <span>
                <b>Ready to share</b>
                <small>Professional PDF output</small>
              </span>
            </aside>
          </div>
        </section>

        <section className="ticker">
          ONE PROFILE <b>✦</b> MANY OPPORTUNITIES <b>✦</b> YOUR STORY, SHARPENED <b>✦</b> ONE PROFILE <b>✦</b> MANY
          OPPORTUNITIES
        </section>

        <section className="process container" id="how">
          <div>
            <p className="kicker">&mdash; A BETTER STARTING POINT</p>
            <h2>
              Good careers aren&apos;t
              <br />
              one-page stories.
            </h2>
            <p className="lead small">
              Keep the context. Keep the proof. Then create the version that is right for the opportunity in front of
              you.
            </p>
          </div>
          <div className="steps">
            <article className="blue-card">
              <b>01</b>
              <h3>Capture your signal</h3>
              <p>Add the detail behind your roles, projects, skills, and results once.</p>
              <i className="bars-icon">▂▅▃</i>
            </article>
            <article className="red-card">
              <b>02</b>
              <h3>Focus the story</h3>
              <p>Bring the most relevant proof forward for each opportunity.</p>
              <i className="focus-icon">⌁</i>
            </article>
            <article className="green-card">
              <b>03</b>
              <h3>Send with confidence</h3>
              <p>Download a clean, professional resume ready to share.</p>
              <i className="send-icon">↗</i>
            </article>
          </div>
        </section>

        <section className="template" id="templates">
          <div className="container template-grid">
            <div className="preview">
              <span>LIVE PREVIEW ●</span>
              <article>
                <header>
                  <b>ALEX MORGAN</b>
                  <small>Senior Product Manager</small>
                </header>
                <hr />
                <label>EXPERIENCE</label>
                <div>
                  <b>Northstar Labs</b>
                  <time>2021 &mdash; PRESENT</time>
                  <small>Senior Product Manager &middot; Bengaluru</small>
                  <p>Led strategic development of an analytics platform, increasing customer activation by 32%.</p>
                </div>
                <label>EDUCATION</label>
                <div>
                  <b>Example University</b>
                  <time>2017 &mdash; 2019</time>
                  <small>MBA &middot; Business Administration</small>
                </div>
              </article>
            </div>
            <div>
              <p className="kicker">&mdash; MADE FOR THE REAL WORLD</p>
              <h2>
                Professional on paper.
                <br />
                <mark>Unmistakably</mark> yours.
              </h2>
              <p className="lead small">
                Choose a clear ATS-ready document or a more expressive modern layout. Your experience remains the
                source of truth either way.
              </p>
              <a className="button" href="#" onClick={start} data-testid="button-explore-builder">
                EXPLORE THE BUILDER <b>&rarr;</b>
              </a>
            </div>
          </div>
        </section>

        <section className="closing container">
          <div>
            <p className="kicker">&mdash; MAKE THE NEXT MOVE</p>
            <h2>
              Your work has
              <br />
              <mark>direction.</mark>
            </h2>
            <p>Give it a resume that can keep up.</p>
            <a className="button light" href="#" onClick={start} data-testid="button-start-free">
              START BUILDING FREE <b>&rarr;</b>
            </a>
            <i className="target">◎</i>
          </div>
        </section>

        <footer className="container">
          <Logo />
          <span>Build your career story with intention.</span>
          <small>© 2026 CareerCanvas</small>
        </footer>
      </main>
    </div>
  );
}

export default Landing;
