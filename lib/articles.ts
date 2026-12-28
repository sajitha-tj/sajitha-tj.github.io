import { getData } from './data'

export type Article = {
    title: string;
    link: string;
    date: string; // YYYY-MM-DD
    list: string; // title of its reading list
}

export type ReadingList = {
    id: string;
    title: string;
    articles: Article[];
}

type FeedArticle = Omit<Article, 'list'> & { tags: string[] }

// For new articles whose Medium tags match none of the reading lists
const OTHER_LIST = 'More articles'

// Newest first. Runs when the site is built: new articles come from the Medium feed,
// the rest from data.yaml, which also wins when an article is in both.
export async function getArticles(): Promise<Article[]> {
    const { feed, readingLists, saved } = getData().articles
    const listFor = (tags: string[]) =>
        readingLists.find((list) => list.tags.some((tag) => tags.includes(tag)))?.title ?? OTHER_LIST

    const articles = new Map<string, Article>()
    for (const { tags, ...article } of await readFeed(feed)) {
        articles.set(article.link, { ...article, list: listFor(tags) })
    }
    saved.forEach((article) => articles.set(article.link, article))
    return Array.from(articles.values()).sort((a, b) => b.date.localeCompare(a.date))
}

export function groupByReadingList(articles: Article[]): ReadingList[] {
    const titles = [...getData().articles.readingLists.map((list) => list.title), OTHER_LIST]
    return titles
        .map((title) => ({
            id: title.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
            title,
            articles: articles.filter((article) => article.list === title),
        }))
        .filter((list) => list.articles.length > 0)
}

export const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

async function readFeed(url: string): Promise<FeedArticle[]> {
    try {
        const response = await fetch(url, {
            signal: AbortSignal.timeout(10000),
            // Next.js reuses fetch results between builds. A changing header makes it ask again.
            headers: { 'X-Build-Time': String(Date.now()) },
        })
        if (!response.ok) throw new Error(`Medium answered ${response.status}`)
        return parseFeed(await response.text())
    } catch (error) {
        console.warn('Could not read the Medium feed, using only the articles in data.yaml.', error)
        return []
    }
}

function parseFeed(xml: string): FeedArticle[] {
    return xml.split('<item>').slice(1).flatMap((item) => {
        const title = readTags(item, 'title')[0]
        const link = readTags(item, 'link')[0]?.split('?')[0]
        const published = new Date(readTags(item, 'pubDate')[0] ?? '')
        if (!title || !link?.startsWith('https://') || isNaN(published.getTime())) return []
        return [{
            title,
            link,
            date: published.toISOString().slice(0, 10),
            tags: readTags(item, 'category'),
        }]
    })
}

function readTags(item: string, tag: string): string[] {
    const pattern = new RegExp(`<${tag}>(?:<!\\[CDATA\\[)?([\\s\\S]*?)(?:\\]\\]>)?</${tag}>`, 'g')
    return Array.from(item.matchAll(pattern), (match) => decodeEntities(match[1].trim()))
}

function decodeEntities(text: string): string {
    return text
        .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&apos;/g, "'")
        .replace(/&amp;/g, '&')
}
