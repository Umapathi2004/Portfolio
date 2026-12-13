import { resumeDownloadPath, resumeFileName } from './profiles';

export function ResumeDownload() {
  return (
    <a className="button button-outline resume-download" href={resumeDownloadPath} download={resumeFileName}>
      Download PDF <span aria-hidden="true">↓</span>
    </a>
  );
}
