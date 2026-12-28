import type { Metadata } from 'next'
import { FiArrowUpRight } from 'react-icons/fi'
import Footer from '@/components/Footer'
import SiteNav from '@/components/SiteNav'
import { getArticles, type Article } from '@/lib/articles'

export const metadata: Metadata = {
    title: 'Articles | Sajitha Jayawickrama',
    description: 'Articles by Sajitha Jayawickrama on agentic identity, authentication, software development and design.',
}

export default async function ArticlesPage() {
  const [latest, ...older] = await getArticles()

  return (
    <>
      <header className='page-gutter bg-black text-white pt-5 pb-14'>
        <SiteNav />
        <h1 className='font-archivo display-heading section-title mt-16'>Articles</h1>
      </header>
      <main className='font-archivo text-[17px] leading-normal text-ink'>
        <section className='page-gutter section-padding bg-brand'>
          <p className='font-semibold'>Latest, {formatDate(latest.date)}</p>
          <h2 className='mt-3 text-[clamp(30px,4vw,52px)] leading-[1.08] font-bold text-balance'>{latest.title}</h2>
          <Tags article={latest} className='mt-4' />
          <a
            href={latest.link}
            className='inline-flex items-center gap-2 mt-7 px-[18px] py-3 bg-ink text-white font-bold hover:bg-white hover:text-ink transition-colors duration-100'
            target='_blank'
          >
            Read on Medium <FiArrowUpRight aria-hidden />
          </a>
        </section>
        <section className='page-gutter section-padding bg-white'>
          <ul className='border-b-2 border-ink'>
            {older.map((article) => (
              <li key={article.link} className='border-t-2 border-ink'>
                <a href={article.link} target='_blank' className='group grid md:grid-cols-[130px_1fr_auto] gap-x-8 gap-y-1 py-6'>
                  <span className='font-semibold md:pt-0.5'>{formatDate(article.date)}</span>
                  <span className='min-w-0'>
                    <span className='block text-[clamp(21px,2vw,26px)] leading-tight font-bold group-hover:underline underline-offset-4 decoration-2'>{article.title}</span>
                    <Tags article={article} className='mt-1.5 text-neutral-600' />
                  </span>
                  <FiArrowUpRight aria-hidden className='hidden md:block text-2xl' />
                </a>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <Footer />
    </>
  )
}

const Tags = ({ article, className }: { article: Article; className: string }) => (
    <span className={`block ${className}`}>{article.tags.map((tag) => tag.replace(/-/g, ' ')).join(', ')}</span>
)

const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })
