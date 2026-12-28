import type { Metadata } from 'next'
import Link from 'next/link'
import { FiArrowLeft, FiArrowUpRight } from 'react-icons/fi'
import Footer from '@/components/Footer'
import { formatDate, getArticles, groupByReadingList } from '@/lib/articles'
import { getData } from '@/lib/data'

const { name, seo } = getData()

export const metadata: Metadata = {
    title: `Articles | ${name}`,
    description: seo.articlesDescription,
}

export default async function ArticlesPage() {
  const readingLists = groupByReadingList(await getArticles())

  return (
    <>
      <header className='page-gutter bg-black text-white pt-5 pb-14'>
        <Link href='/' className='inline-flex items-center gap-2 py-2.5 font-semibold hover:text-brand transition-colors duration-100'>
          <FiArrowLeft aria-hidden /> Back to home
        </Link>
        <h1 className='font-archivo display-heading section-title mt-16 text-brand'>Articles</h1>
      </header>
      <main className='page-gutter section-padding bg-white font-archivo text-[17px] leading-normal text-ink'>
        {readingLists.map((list) => (
          <section
            key={list.id}
            id={list.id}
            className='border-t-2 border-ink pt-6 pb-12 scroll-mt-6 grid md:grid-cols-[1fr_2.6fr] gap-x-10 gap-y-4'
          >
            <h2 className='text-[26px] leading-tight font-bold text-balance'>{list.title}</h2>
            <ul className='min-w-0'>
              {list.articles.map((article) => (
                <li key={article.link} className='border-b border-neutral-300 last:border-b-0'>
                  <a href={article.link} target='_blank' className='group flex justify-between gap-6 pb-5 pt-5 [li:first-child>&]:pt-0.5'>
                    <span className='min-w-0'>
                      <span className='block text-[21px] leading-tight font-bold group-hover:underline underline-offset-4 decoration-2'>{article.title}</span>
                      <span className='block mt-1.5 text-neutral-600'>{formatDate(article.date)}</span>
                    </span>
                    <FiArrowUpRight aria-hidden className='flex-none text-2xl' />
                  </a>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </main>
      <Footer />
    </>
  )
}
