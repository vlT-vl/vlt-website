import { useState, useEffect, useMemo } from 'react'
import '../css/repomodal.css'
import { SiGithub, SiGo, SiJavascript, SiTypescript, SiPython, SiGnubash, SiCss, SiHtml5, SiVuedotjs, SiRust, SiCplusplus } from 'react-icons/si'
import { TbBrandPowershell } from 'react-icons/tb'
import { GoStar, GoRepoForked, GoEye, GoFile, GoFileDirectory, GoGitCommit, GoTag, GoRepo } from 'react-icons/go'
import { FaScaleBalanced } from 'react-icons/fa6'
import { useData } from '../context/DataContext.jsx'
import { useText } from '../lib/uiText.js'
import { PageBack, CopyLink } from './PageControls.jsx'
import { useReveal } from '../lib/useReveal.js'
import { useScrollFade } from '../lib/useScrollFade.js'
import { readmeBlocks } from '../lib/pageHtml.js'
import SitePill from './SitePill.jsx'
import { themed } from '../lib/themed.js'

const LANG_COLORS = {
  Go:          '#22D3EE',
  JavaScript:  '#FBBF24',
  TypeScript:  '#3B82F6',
  Python:      '#A78BFA',
  Shell:       '#4ADE80',
  CSS:         '#FB7185',
  HTML:        '#F97316',
  Vue:         '#2DD4BF',
  Rust:        '#94A3B8',
  'C++':       '#E879F9',
  PowerShell:  '#3B78E7',
}

const LANG_ICONS = {
  Go: SiGo, JavaScript: SiJavascript, TypeScript: SiTypescript,
  Python: SiPython, Shell: SiGnubash, CSS: SiCss,
  HTML: SiHtml5, Vue: SiVuedotjs, Rust: SiRust, 'C++': SiCplusplus,
  PowerShell: TbBrandPowershell,
}

const LangIcon = ({ lang, cls }) => {
  const Icon = LANG_ICONS[lang]
  const color = themed(LANG_COLORS[lang] ?? '#888')
  return Icon ? <Icon className={cls} style={{ color }} /> : null
}

const timeAgo = (iso, t) => {
  const diff = Date.now() - new Date(iso)
  const m = Math.floor(diff / 60000)
  if (m < 1)   return t('ago.now')
  if (m < 60)  return t('ago.m', { n: m })
  const h = Math.floor(m / 60)
  if (h < 24)  return t('ago.h', { n: h })
  const d = Math.floor(h / 24)
  if (d < 7)   return t('ago.d', { n: d })
  const w = Math.floor(d / 7)
  if (w < 5)   return t('ago.w', { n: w })
  const mo = Math.floor(d / 30)
  if (mo < 12) return t('ago.mo', { n: mo })
  return t('ago.y', { n: Math.floor(d / 365) })
}

const fmtSize = kb => kb < 1024 ? `${kb} KB` : `${(kb / 1024).toFixed(1)} MB`

const RepoDetail = ({ repo, image }) => {
  const { t, repoDesc } = useText()
  const { fetchRepoDash, fetchReadme } = useData()

  const [readme,        setReadme]       = useState(null)
  const [readmeLoading, setReadmeLoading] = useState(true)
  const [dash,          setDash]         = useState(null)
  const [tab,           setTab]          = useState(() => window.location.hash === '#details' ? 'details' : 'readme')

  const openTab = next => {
    setTab(next)
    const { pathname, search } = window.location
    window.history.replaceState(window.history.state, '', `${pathname}${search}${next === 'details' ? '#details' : ''}`)
  }

  useEffect(() => {
    fetchReadme(repo).then(html => {
      setReadme(html)
      setReadmeLoading(false)
    })
  }, [repo, fetchReadme])

  useEffect(() => {
    fetchRepoDash(repo).then(setDash)
  }, [repo, fetchRepoDash])

  const readmeContent = useMemo(() => readme ? { __html: readmeBlocks(readme) } : null, [readme])
  const rootRef = useReveal(`${readmeLoading}${!!dash}`)
  useScrollFade(rootRef, `${repo.name}${readmeLoading}`)

  const totalBytes = dash
    ? Object.values(dash.languages).reduce((a, b) => a + b, 0)
    : 0

  return (
    <div ref={rootRef}>
      <div className="page-top">
        <PageBack fallback="/projects" label={t('page.backProjects')} />
      </div>
      <header className="page-intro">
        <div className="page-intro-text">
          <div className="page-heading" data-reveal style={{ '--i': 1 }}>
            {image
              ? <img key={image} className="page-logo" src={image} alt="" onError={e => { e.currentTarget.hidden = true }} />
              : <GoRepo className="page-logo-fallback" />}
            <div className="page-heading-text">
              <span className="section-eyebrow">{t('page.project')}</span>
              <h1 className="page-title">{repo.name}</h1>
            </div>
          </div>
          {repo.description && <p className="page-sub" data-reveal style={{ '--i': 2 }}>{repoDesc(repo)}</p>}

          <div className="page-meta" data-reveal style={{ '--i': 3 }}>
            {repo.language && (
              <span className="page-meta-item">
                <LangIcon lang={repo.language} cls="rmo-lang-icon" />
                {repo.language}
              </span>
            )}
            <span className="page-meta-item"><GoStar /> {repo.stargazers_count}</span>
            <span className="page-meta-item"><GoRepoForked /> {repo.forks_count}</span>
            <span className="page-meta-item"><GoEye /> {repo.watchers_count}</span>
            <span className="page-meta-item">{fmtSize(repo.size)}</span>
            {repo.license && (
              <span className="page-meta-item">
                <FaScaleBalanced /> {repo.license.spdx_id === 'NOASSERTION' ? 'Proprietary License' : (repo.license.spdx_id || repo.license.name)}
              </span>
            )}
          </div>

          {repo.topics?.length > 0 && (
            <div className="page-tags" data-reveal style={{ '--i': 4 }}>
              {repo.topics.map(topic => <span key={topic} className="page-tag">{topic}</span>)}
            </div>
          )}

          <div className="page-actions" data-reveal style={{ '--i': 5 }}>
            <a className="page-btn" href={repo.html_url} target="_blank" rel="noopener noreferrer">
              <SiGithub /> {t('common.openGithub')}
            </a>
            <CopyLink />
            {repo.pagesUrl && <SitePill url={repo.pagesUrl} />}
          </div>
        </div>
      </header>

      <div className="page-tabs" role="tablist">
        {[['readme', t('repo.info')], ['details', t('repo.details')]].map(([key, label]) => (
          <button key={key} type="button" role="tab" aria-selected={tab === key}
            className={`page-tab${tab === key ? ' page-tab--active' : ''}`}
            onClick={() => openTab(key)}>
            {label}
          </button>
        ))}
      </div>

      <div className="page-body">
        <article className="page-main" hidden={tab !== 'readme'}>
          {readmeLoading
            ? <div className="rmo-loading"><div className="rmo-spinner" /></div>
            : readme
              ? <div className="rmo-readme" dangerouslySetInnerHTML={readmeContent} />
              : <p className="rmo-readme-empty">{t('repo.noReadme')}</p>
          }
        </article>

        <div className="page-details" hidden={tab !== 'details'}>
          {!dash && <div className="rmo-loading"><div className="rmo-spinner" /></div>}
          {dash && (
            <>
              {/* Languages */}
              {totalBytes > 0 && (
                <section className="rmo-section" data-reveal="soon">
                  <h3 className="rmo-section-title">{t('repo.languages')}</h3>
                  <div className="rmo-lang-bar">
                    {Object.entries(dash.languages).map(([lang, bytes]) => (
                      <div key={lang} className="rmo-lang-seg"
                        style={{
                          width: `${(bytes / totalBytes * 100).toFixed(1)}%`,
                          background: themed(LANG_COLORS[lang] ?? '#555'),
                        }}
                        title={`${lang} ${(bytes / totalBytes * 100).toFixed(1)}%`}
                      />
                    ))}
                  </div>
                  <div className="rmo-lang-legend">
                    {Object.entries(dash.languages).map(([lang, bytes]) => (
                      <span key={lang} className="rmo-lang-item">
                        <LangIcon lang={lang} cls="rmo-lang-icon" />
                        {lang}
                        <span className="rmo-lang-pct">
                          {(bytes / totalBytes * 100).toFixed(1)}%
                        </span>
                      </span>
                    ))}
                  </div>
                </section>
              )}

              {/* File tree */}
              {dash.contents.length > 0 && (
                <section className="rmo-section" data-reveal="soon">
                  <h3 className="rmo-section-title">{t('repo.files')}</h3>
                  <div className="rmo-files">
                    {[...dash.contents].sort((a, b) => (b.type === 'dir') - (a.type === 'dir') || a.name.localeCompare(b.name)).map(f => (
                      <a key={f.sha} className="rmo-file-row"
                        href={f.html_url}
                        target="_blank" rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}>
                        {f.type === 'dir'
                          ? <GoFileDirectory className="rmo-file-icon rmo-file-dir" />
                          : <GoFile className="rmo-file-icon" />}
                        <span className="rmo-file-name">{f.name}</span>
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {/* Commits */}
              {dash.commits.length > 0 && (
                <section className="rmo-section" data-reveal="soon">
                  <h3 className="rmo-section-title">{t('repo.commits')}</h3>
                  <div className="rmo-commits">
                    {dash.commits.map(c => (
                      <a key={c.sha} className="rmo-commit-row"
                        href={c.html_url}
                        target="_blank" rel="noopener noreferrer"
                        onClick={e => e.stopPropagation()}>
                        <GoGitCommit className="rmo-commit-icon" />
                        <div className="rmo-commit-content">
                          <span className="rmo-commit-msg">
                            {c.commit.message.split('\n')[0]}
                          </span>
                          <span className="rmo-commit-meta">
                            <span className="rmo-commit-author">
                              {c.commit?.author?.name ?? c.commit?.committer?.name ?? '—'}
                            </span>
                            <span className="rmo-commit-dot">·</span>
                            <span className="rmo-commit-time">
                              {timeAgo(c.commit?.author?.date ?? c.commit?.committer?.date, t)}
                            </span>
                            <span className="rmo-commit-sha">{c.sha.slice(0, 7)}</span>
                          </span>
                        </div>
                      </a>
                    ))}
                  </div>
                </section>
              )}

              {/* Latest release */}
              {dash.release && (
                <section className="rmo-section" data-reveal="soon">
                  <h3 className="rmo-section-title">{t('repo.release')}</h3>
                  <a className="rmo-release"
                    href={dash.release.html_url}
                    target="_blank" rel="noopener noreferrer"
                    onClick={e => e.stopPropagation()}>
                    <GoTag className="rmo-release-icon" />
                    <span className="rmo-release-tag">{dash.release.tag_name}</span>
                    {dash.release.name && dash.release.name !== dash.release.tag_name && (
                      <span className="rmo-release-name">{dash.release.name}</span>
                    )}
                    <span className="rmo-release-time">
                      {timeAgo(dash.release.published_at, t)}
                    </span>
                  </a>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

const ProjectPage = ({ name }) => {
  const { t } = useText()
  const { repos, repoImages, reposLoading, reposFresh, reposError } = useData()
  const repo = repos.find(r => r.name === name)

  useEffect(() => {
    document.title = `${name} | vlT`
    return () => { document.title = 'Veronesi Lorenzo | vlT' }
  }, [name])

  if (repo) {
    return <div className="page"><RepoDetail key={repo.name} repo={repo} image={repoImages[repo.name]} /></div>
  }

  return (
    <div className="page">
      <div className="page-empty">
        <PageBack fallback="/projects" label={t('page.backProjects')} />
        <p>{reposError ? t(reposError) : t(reposLoading || !reposFresh ? 'page.loading' : 'page.notFound')}</p>
      </div>
    </div>
  )
}

export default ProjectPage
