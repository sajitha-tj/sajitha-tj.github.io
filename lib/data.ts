import fs from 'fs'
import path from 'path'
import { load, JSON_SCHEMA } from 'js-yaml'

export type SiteLink = { label: string; url: string }

export type Project = {
    name: string;
    category: string;
    tech: string;
    link: string;
    image: string;
    showWholeImage?: boolean;
    description: string;
}

export const HIGHLIGHT_ICONS = ['work', 'degree'] as const
export type Highlight = { icon: typeof HIGHLIGHT_ICONS[number]; title: string; place: string }

export type SavedArticle = { title: string; link: string; date: string; list: string }

export type SiteData = {
    name: string;
    tagline: string;
    seo: { description: string; articlesDescription: string };
    links: SiteLink[];
    about: { photo: string; text: string; highlights: Highlight[] };
    projects: Project[];
    resume: {
        experience: { company: string; role: string; period: string }[];
        education: { degree: string; school: string }[];
        awards: { title: string; organizer: string; year: number | string }[];
        skills: { name: string; items: string }[];
        certifications: { name: string; issuer: string; link?: string }[];
    };
    articles: {
        feed: string;
        readingLists: { title: string; tags: string[] }[];
        saved: SavedArticle[];
    };
}

// The fields every entry must have. "" is the top level of the file.
const REQUIRED_FIELDS: Record<string, string[]> = {
    '': ['name', 'tagline', 'seo', 'links', 'about', 'projects', 'resume', 'articles'],
    'seo': ['description', 'articlesDescription'],
    'links': ['label', 'url'],
    'about': ['photo', 'text', 'highlights'],
    'about.highlights': ['icon', 'title', 'place'],
    'projects': ['name', 'category', 'tech', 'link', 'image', 'description'],
    'resume': ['experience', 'education', 'awards', 'skills', 'certifications'],
    'resume.experience': ['company', 'role', 'period'],
    'resume.education': ['degree', 'school'],
    'resume.awards': ['title', 'organizer', 'year'],
    'resume.skills': ['name', 'items'],
    'resume.certifications': ['name', 'issuer'],
    'articles': ['feed', 'readingLists', 'saved'],
    'articles.readingLists': ['title', 'tags'],
    'articles.saved': ['title', 'link', 'date', 'list'],
}

// Reads data.yaml. Only used while the site is being built, never in the browser.
export function getData(): SiteData {
    const file = fs.readFileSync(path.join(process.cwd(), 'data.yaml'), 'utf8')
    // JSON_SCHEMA keeps dates as plain text
    const data = load(file, { filename: 'data.yaml', schema: JSON_SCHEMA }) as SiteData
    checkData(data)
    return data
}

function checkData(data: SiteData) {
    for (const [section, fields] of Object.entries(REQUIRED_FIELDS)) {
        const value: any = section.split('.').filter(Boolean).reduce((parent: any, key) => parent[key], data)
        const entries: any[] = Array.isArray(value) ? value : [value]
        entries.forEach((entry, i) => {
            const missing = fields.filter((field) => entry?.[field] == null || entry[field] === '')
            if (missing.length > 0) {
                const where = [section, Array.isArray(value) ? `entry ${i + 1}` : ''].filter(Boolean).join(', ')
                throw new Error(`data.yaml: ${where || 'the file'} is missing ${missing.join(', ')}`)
            }
        })
    }

    for (const image of [data.about.photo, ...data.projects.map((project) => project.image)]) {
        if (!fs.existsSync(path.join(process.cwd(), 'public', image))) {
            throw new Error(`data.yaml: there is no image at public${image}`)
        }
    }

    for (const { icon, title } of data.about.highlights) {
        if (!HIGHLIGHT_ICONS.includes(icon)) {
            throw new Error(`data.yaml: the highlight "${title}" has the icon "${icon}", but it can only be ${HIGHLIGHT_ICONS.join(' or ')}`)
        }
    }

    const listTitles = data.articles.readingLists.map((list) => list.title)
    for (const article of data.articles.saved) {
        if (!listTitles.includes(article.list)) {
            throw new Error(`data.yaml: the article "${article.title}" is in the list "${article.list}", which isn't in readingLists`)
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(article.date)) {
            throw new Error(`data.yaml: the date of the article "${article.title}" should look like 2026-12-31`)
        }
    }
}
