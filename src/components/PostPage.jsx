import { useEffect, useMemo } from 'react'
import '../css/blogpostmodal.css'
import { useData } from '../context/DataContext.jsx'
import { useReveal } from '../lib/useReveal.js'
import { useScrollFade } from '../lib/useScrollFade.js'
import { shortSlugs } from '../lib/slug.js'
import { postBlocks } from '../lib/pageHtml.js'
import { useText } from '../lib/uiText.js'
import { PageBack, CopyLink } from './PageControls.jsx'
import authorPhoto from '../res/vltportrait.jpg'

const BLOG_BASE = import.meta.env.VITE_BLOG_URL ?? ''

const fmtDate = (iso, locale) =>
  new Date(iso).toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' })

const PostDetail = ({ post }) => {
  const { t, locale, postTitle, postBrief } = useText()
  const postUrl = `${BLOG_BASE}/${post.slug}`
  const content = useMemo(() => post.content ? { __html: postBlocks(post.content) } : null, [post.content])
  const rootRef = useReveal(post.slug)
  useScrollFade(rootRef, post.content)

  return (
    <article className="post" ref={rootRef}>
      <div className="post-top" data-reveal>
        <PageBack fallback="/blog" label={t('page.backBlog')} />
        <CopyLink />
      </div>

      {post.coverImage?.url && <img className="post-cover" data-reveal style={{ '--i': 1 }} src={post.coverImage.url} alt={postTitle(post)} />}

      <div className="post-column">
        <header className="post-header">
          <h1 className="post-heading" data-reveal style={{ '--i': 2 }}>{postTitle(post)}</h1>
          <div className="page-meta" data-reveal style={{ '--i': 3 }}>
            <span className="page-meta-item">{fmtDate(post.publishedAt, locale)}</span>
            <span className="page-meta-item">{t('post.readTime', { n: post.readTimeInMinutes })}</span>
          </div>
          <div className="post-author" data-reveal style={{ '--i': 4 }}>
            <img src={authorPhoto} alt="" />
            <span>Lorenzo Veronesi</span>
          </div>
          {post.tags?.length > 0 && (
            <div className="page-tags" data-reveal style={{ '--i': 5 }}>
              {post.tags.map(tag => <span key={tag.name} className="page-tag">{tag.name}</span>)}
            </div>
          )}
        </header>

          {post.content
            ? <div className="bpm-content" dangerouslySetInnerHTML={content} />
            : (
              <div className="bpm-no-content" data-reveal>
                <p className="bpm-brief">{postBrief(post)}</p>
                <a className="bpm-external-cta" href={postUrl} target="_blank" rel="noopener noreferrer">
                  {t('post.readFull')}
                </a>
              </div>
            )
          }
      </div>
    </article>
  )
}

const PostPage = ({ slug }) => {
  const { t, postTitle } = useText()
  const { posts, postsError, postsFresh, fetchPosts } = useData()
  const slugs = useMemo(() => shortSlugs(posts), [posts])
  const post = posts.find(p => slugs.get(p.slug) === slug || p.slug === slug)
  const title = post ? postTitle(post) : null

  useEffect(() => { fetchPosts() }, [fetchPosts])

  useEffect(() => {
    if (title) document.title = `${title} | vlT`
    return () => { document.title = 'Veronesi Lorenzo | vlT' }
  }, [title])

  if (post) {
    return <div className="page"><PostDetail post={post} /></div>
  }

  return (
    <div className="page">
      <div className="page-empty">
        <PageBack fallback="/blog" label={t('page.backBlog')} />
        <p>{postsError ? t(postsError) : t(postsFresh ? 'page.notFound' : 'page.loading')}</p>
      </div>
    </div>
  )
}

export default PostPage
