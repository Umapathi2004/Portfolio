import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faDownload } from '@fortawesome/free-solid-svg-icons';
import { resumeDownloadPath, resumeFileName } from './profiles';

export function ResumeDownload() {
  return (
    <a className="button button-outline resume-download" href={resumeDownloadPath} download={resumeFileName}>
      <FontAwesomeIcon icon={faDownload} /> Download PDF
    </a>
  );
}
