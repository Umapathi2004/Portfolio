import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { Link } from 'react-router-dom';
import { resumeUrl } from './profiles';
import { ResumeDownload } from './ResumeDownload';
import { useGlitchLetters } from './useGlitchLetters';

export function Resume() {
  const letters = useGlitchLetters('Resume');
  return (
    <main className="shell resume-page" id="main-content" tabIndex={-1}>
      <div className="case-header resume-header">
        <div>
          <Link className="back-link" to="/"><FontAwesomeIcon icon={faArrowLeft} /> Back to profile</Link>
          <h1 aria-label="Resume"><span aria-hidden="true">{letters}</span></h1>
        </div>
        <ResumeDownload />
      </div>
      <object className="resume-preview" data={resumeUrl} type="application/pdf" aria-label="Umapathi’s resume">
        <p>PDF preview is unavailable in this browser. Use Download PDF to save a copy.</p>
      </object>
    </main>
  );
}
