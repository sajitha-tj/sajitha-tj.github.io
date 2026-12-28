import React from 'react'
import Link from 'next/link'
import { FiArrowRight } from 'react-icons/fi'
import { formatDate, getArticles, groupByReadingList } from '@/lib/articles'

const Articles = async () => {
  const articles = await getArticles()
  const latest = articles[0]

  return (
    <section id='articles' className='page-gutter section-padding bg-ink text-white'>
        <h2 className='display-heading section-title'>Articles</h2>
        <div className='grid lg:grid-cols-[1.25fr_1fr] gap-x-10 gap-y-10 mt-9 items-start'>
            <div className='min-w-0'>
                <p className='text-neutral-300'>Latest, {formatDate(latest.date)}</p>
                <a
                    href={latest.link}
                    className='block mt-2 text-[clamp(24px,2.4vw,32px)] leading-tight font-bold text-balance hover:text-brand transition-colors duration-100'
                    target='_blank'
                >
                    {latest.title}
                </a>
                <Link
                    href='/articles'
                    className='inline-flex items-center gap-2 mt-7 px-[18px] py-3 bg-brand text-ink font-bold hover:bg-white transition-colors duration-100'
                >
                    See all articles <FiArrowRight aria-hidden />
                </Link>
            </div>
            <ul aria-label='Reading lists' className='min-w-0 border-b border-neutral-600'>
                {groupByReadingList(articles).map((list) => (
                    <li key={list.id} className='border-t border-neutral-600'>
                        <Link
                            href={`/articles#${list.id}`}
                            className='flex items-center justify-between gap-4 py-[13px] hover:text-brand transition-colors duration-100'
                        >
                            <span className='min-w-0 text-xl leading-tight font-bold'>{list.title}</span>
                            <span className='flex-none text-base'>
                                {list.articles.length} {list.articles.length === 1 ? 'article' : 'articles'}
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    </section>
  )
}

export default Articles
