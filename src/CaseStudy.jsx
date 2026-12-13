import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faArrowLeft } from '@fortawesome/free-solid-svg-icons';
import { faGithub } from '@fortawesome/free-brands-svg-icons';
import { Link, useSearchParams } from 'react-router-dom';
import work from './Work.json';
import archivedProjects from './Projects.json';
import { NotFound } from './NotFound';
import { useGlitchLetters } from './useGlitchLetters';

export function CaseStudy() {
  const [params] = useSearchParams();
  const id = params.get('id');
  const project = work.find((item) => item.id === id);
  const archived = archivedProjects.find((item) => String(item.id) === id);

  const item = project ?? archived;
  const letters = useGlitchLetters(item?.name ?? '');
  if (!item) return <NotFound />;

  return (
    <main className="case-study" id="main-content" tabIndex={-1}>
      <div className="shell case-header">
        <Link className="back-link" to="/#projects"><FontAwesomeIcon icon={faArrowLeft} /> All projects</Link>
        {project && <p className="eyebrow">{project.category}<span aria-hidden="true"> / </span>{project.platform}</p>}
        <h1 aria-label={item.name}><span aria-hidden="true">{letters}</span></h1>
        <p>{project?.summary ?? archived.discription}</p>
      </div>
      <div className="shell case-grid">
        <div className="case-main">
          {archived && <img className="archive-image" src={`/${archived.img}`} alt={`Screenshot of ${archived.name}`} />}
          <section>
            <h2>Overview</h2>
            <p>{project?.overview ?? archived.detials}</p>
          </section>
          {project && (
            <section>
              <h2>My contributions</h2>
              <ul className="contribution-list">{project.contributions.map((contribution) => <li key={contribution}>{contribution}</li>)}</ul>
            </section>
          )}
        </div>
        <aside className="skills-panel">
          <h2>{project?.id === 'synapse-md' ? 'Focus areas' : 'Technologies'}</h2>
          <ul className="tags">{item.tools.map((tool) => <li key={tool}>{tool}</li>)}</ul>
          {archived && <a className="back-link source-link" href={archived.gitlink} target="_blank" rel="noopener noreferrer"><FontAwesomeIcon icon={faGithub} /> View source on GitHub</a>}
        </aside>
      </div>
    </main>
  );
}
