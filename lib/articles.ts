export type Article = {
    title: string;
    link: string;
    date: string; // YYYY-MM-DD
    tags: string[];
}

export type ReadingList = {
    id: string;
    title: string;
    articles: Article[];
}

// An article goes into the first list that shares a Medium tag with it, so a new
// article is sorted by the tags it was published with. The order matters: an article
// about authentication in a web app belongs to identity, not to software.
const readingLists = [
    {
        id: 'identity',
        title: 'Identity and AI agents',
        tags: ['identity', 'agent-identity', 'ai-agent', 'agents', 'agentic-ai', 'iam', 'authentication', 'authorization', 'oauth2', 'oidc'],
    },
    {
        id: 'cybersecurity',
        title: 'Cybersecurity',
        tags: ['cybersecurity', 'security', 'hacking', 'ethical-hacking', 'tryhackme', 'ctf', 'penetration-testing'],
    },
    {
        id: 'software',
        title: 'Building software',
        tags: ['software-development', 'software-engineering', 'programming', 'web-development', 'developer', 'golang', 'python', 'java', 'javascript', 'ballerina', 'algorithms', 'data-structures'],
    },
    {
        id: 'design',
        title: 'Design and creative thinking',
        tags: ['design', 'design-thinking', 'graphic-design', 'ui-design', 'ux', 'creativity', 'thinking'],
    },
]

// For articles whose tags match none of the lists above
const OTHER_LIST = { id: 'more', title: 'More articles' }

export function groupByReadingList(articles: Article[]): ReadingList[] {
    const listIdOf = (article: Article) =>
        readingLists.find((list) => list.tags.some((tag) => article.tags.includes(tag)))?.id ?? OTHER_LIST.id

    return [...readingLists, OTHER_LIST]
        .map(({ id, title }) => ({ id, title, articles: articles.filter((article) => listIdOf(article) === id) }))
        .filter((list) => list.articles.length > 0)
}

export const formatDate = (date: string) =>
    new Date(date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' })

const FEED_URL = 'https://medium.com/feed/@sajitha-tj'

// Runs when the site is built. New articles come from the Medium feed. The feed only
// holds the latest 10, so older ones are kept in the saved list below, which is also
// what the page shows if Medium can't be reached.
export async function getArticles(): Promise<Article[]> {
    const saved = new Map(savedArticles.map((article) => [article.link, article]))
    try {
        const response = await fetch(FEED_URL, {
            signal: AbortSignal.timeout(10000),
            // Next.js reuses fetch results between builds. A changing header makes it ask again.
            headers: { 'X-Build-Time': String(Date.now()) },
        })
        if (!response.ok) throw new Error(`Medium answered ${response.status}`)
        parseFeed(await response.text()).forEach((article) => saved.set(article.link, article))
    } catch (error) {
        console.warn('Could not read the Medium feed, using the saved articles only.', error)
    }
    return Array.from(saved.values()).sort((a, b) => b.date.localeCompare(a.date))
}

export function parseFeed(xml: string): Article[] {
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

const savedArticles: Article[] = [
    {
        title: 'Stop Lending User Tokens to AI Agents. They Need Their Own Identity',
        link: 'https://medium.com/@sajitha-tj/stop-lending-user-tokens-to-ai-agents-they-need-their-own-identity-8bec11fe890a',
        date: '2026-12-13',
        tags: ['ai-agent', 'agents', 'agent-identity', 'agentic-ai', 'identity'],
    },
    {
        title: 'Building Your Own Light-weight Security Token Service (STS)',
        link: 'https://medium.com/@sajitha-tj/building-your-own-light-weight-security-token-service-sts-54b91c692294',
        date: '2025-11-29',
        tags: ['golang', 'oidc', 'security-token', 'authentication', 'oauth2'],
    },
    {
        title: 'Simplifying Web Application Security with Choreo Managed Authentication',
        link: 'https://medium.com/@sajitha-tj/simplifying-web-application-security-with-choreo-managed-authentication-89b8c2615251',
        date: '2025-05-22',
        tags: ['web-development', 'oauth2', 'choreo', 'authentication', 'developer'],
    },
    {
        title: 'Integrating HubSpot CRM Lists with Ballerina: A Developer’s Guide',
        link: 'https://medium.com/@sajitha-tj/integrating-hubspot-crm-lists-with-ballerina-a-developers-guide-8d9e1bfb1bfa',
        date: '2025-01-27',
        tags: ['lists', 'hubspot', 'ballerina', 'crm', 'ballerinalang'],
    },
    {
        title: 'Publisher: TryHackMe Writeup',
        link: 'https://medium.com/@sajitha-tj/publisher-tryhackme-writeup-68ca48ef68a0',
        date: '2024-07-04',
        tags: ['tryhackme-writeup', 'cybersecurity', 'tryhackme', 'hacking', 'tryhackme-walkthrough'],
    },
    {
        title: 'Madness: TryHackMe Writeup',
        link: 'https://medium.com/@sajitha-tj/madness-tryhackme-writeup-83d7717fec60',
        date: '2024-06-30',
        tags: ['hacking', 'writeup', 'tryhackme-walkthrough', 'ctf', 'tryhackme'],
    },
    {
        title: 'Laying the Groundwork for Cybersecurity',
        link: 'https://medium.com/@sajitha-tj/laying-the-groundwork-for-cybersecurity-fd76f503299e',
        date: '2024-06-25',
        tags: ['ethical-hacking', 'cybercrime', 'cybersecurity-awareness', 'computer-science', 'cybersecurity'],
    },
    {
        title: 'Unleashing Creativity: The Power of Design Thinking',
        link: 'https://medium.com/@sajitha-tj/unleashing-creativity-the-power-of-design-thinking-508c58d102f8',
        date: '2023-05-27',
        tags: ['creativity', 'ideas', 'thinking', 'problem-solving', 'design-thinking'],
    },
    {
        title: 'How to think out of the box?',
        link: 'https://medium.com/@sajitha-tj/how-to-think-out-of-the-box-53fe8c629b7d',
        date: '2023-05-22',
        tags: ['thinking', 'inspirational', 'change', 'motivation', 'motivational'],
    },
    {
        title: 'Simplifying Algorithmic Efficiency: An Introduction to Complexity and Asymptotic Analysis',
        link: 'https://medium.com/@sajitha-tj/simplifying-algorithmic-efficiency-an-introduction-to-complexity-and-asymptotic-analysis-85823dc9e98d',
        date: '2023-04-11',
        tags: ['data-structures', 'complexity', 'asymptotic-analysis', 'algorithms', 'complexity-analysis'],
    },
]
