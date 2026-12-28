export type TerminalLine = string | { text: string; href: string }

export type TerminalData = {
    name: string;
    tagline: string;
    links: { label: string; url: string }[];
    projects: { name: string; category: string; link: string }[];
    experience: { company: string; role: string; period: string }[];
    articles: { title: string; link: string }[];
}

type Context = {
    data: TerminalData;
    clear: () => void;
    close: () => void;
}

export type AnswerHandler = (answer: string, context: Context) => CommandResult

// The lines to print. With onAnswer, the next thing the visitor types goes there instead of being run.
// With secret, that text is hidden and left out of the log and the history.
// With checking, that text shows with moving dots for a while before the lines are printed one by one.
// The lines in before are printed right away, ahead of the checking.
export type DetailedResult = {
    lines: TerminalLine[];
    onAnswer?: AnswerHandler;
    secret?: boolean;
    checking?: string;
    before?: TerminalLine[];
}

export type CommandResult = TerminalLine[] | DetailedResult

type Command = {
    // Commands without a description work, but "help" doesn't list them
    description?: string;
    run: (args: string[], context: Context) => CommandResult;
}

const firstName = (data: TerminalData) => data.name.split(' ')[0]

// The history of my broken i key, newest first
const GIT_LOG = [
    'c0ffee1 (HEAD -> main) feat: can now say i love you',
    '1ced1ea fix: replace i key',
    'bad1dea chore: copy and paste every i by hand',
    'dead1e5 bug: fr ends w ll not stop laugh ng',
    '0ff1ce5 bug:   love you',
    '5ca1ab1 init: new laptop, all 26 letters working',
]

// What Claude says about building this site. The first one always comes first, the rest in random order.
// All of it happened.
const claudeStories = (name: string) => [
    `Hi, I'm Claude. I built this site with ${name}. Type claude again, I have stories.`,
    `The tombstone on the 404 page was 64 pixels wide. ${name} said "a lot smaller". It is 24 now, and better.`,
    `I built the 404 basketball three times. The third one was ${name}'s idea, and it is the good one.`,
    'The ball is yellow because this site is black, yellow and white. I was told: no orange. Good call.',
    `The net used to come off the hoop when you scored. ${name} spotted it. I fixed it and said nothing.`,
    'I sketched an owl, a robot and a pair of glasses for the favicon. The hair won. It is great hair.',
    'This site had a top menu for a while. Nobody misses it, not even me, and I made it.',
]
let lastStory = -1

// To add a command, add an entry here
const COMMANDS: Map<string, Command> = new Map<string, Command>([
    ['help', {
        description: 'show this list',
        run: () => [
            ...Array.from(COMMANDS)
                .filter(([, command]) => command.description)
                .map(([name, command]) => `${name.padEnd(10)} ${command.description}`),
            'Some commands are not on this list. The powerful ones need sudo.',
        ],
    }],
    ['whoami', {
        description: 'find out who you are, or who I am',
        run: (_, { data }) => {
            const job = data.experience[0]
            return [
                'You: a curious visitor with excellent taste in keyboard keys.',
                `Me: ${data.name}, ${data.tagline}.`,
                ...(job ? [`Currently: ${job.role}, ${job.company}.`] : []),
            ]
        },
    }],
    ['projects', {
        description: 'list my projects',
        run: (_, { data }) => data.projects.map(({ name, category, link }, i) => (
            { text: `${String(i + 1).padStart(2)}. ${name} (${category})`, href: link }
        )),
    }],
    ['resume', {
        description: 'show where I have worked',
        run: (_, { data }) => data.experience.map(({ company, role, period }) => `${period}: ${role}, ${company}`),
    }],
    ['articles', {
        description: 'list my latest articles',
        run: (_, { data }) => [
            ...data.articles.map(({ title, link }) => ({ text: title, href: link })),
            { text: 'See all articles', href: '/articles' },
        ],
    }],
    ['contact', {
        description: 'show how to reach me',
        run: (_, { data }) => data.links.map(({ label, url }) => ({ text: label, href: url })),
    }],
    ['clear', {
        description: 'clear the screen',
        run: (_, { clear }) => {
            clear()
            return []
        },
    }],
    ['exit', {
        description: 'close the terminal (or press Esc)',
        run: (_, { close }) => {
            close()
            return []
        },
    }],
    ['sudo', { run: askWhoYouAre }],
    ['claude', {
        run: (_, { data }) => {
            const stories = claudeStories(firstName(data))
            // Never the introduction again, and never the same story twice in a row
            const choices = stories.map((_, i) => i).filter((i) => i > 0 && i !== lastStory)
            lastStory = lastStory < 0 ? 0 : choices[Math.floor(Math.random() * choices.length)]
            return [stories[lastStory]]
        },
    }],
    ['hire', { run: () => ['Permission denied. Did you mean: sudo hire'] }],
    ['hello', { run: () => ['Hello! Type help to see what I can do.'] }],
    ['git', {
        run: ([subcommand]) => subcommand === 'log' ? GIT_LOG : ['The only thing worth seeing here is: git log'],
    }],
    ['ls', { run: () => ['about  projects  resume  articles  contact  definitely-not-secrets'] }],
    ['cd', { run: () => ['There is nowhere to go. It is a one-page website.'] }],
    ['cat', { run: () => ['Meow.'] }],
    ['rm', { run: () => ['Nice try. This portfolio took a while to build.'] }],
    ['vim', { run: () => ['Opening vim is easy. I am saving you from having to close it.'] }],
])

// A joke about agent identity: sudo asks who you are. Agents get a pretend token, humans need a password
// that never works. Nothing here is a real login, and what is typed never leaves the page.
function askWhoYouAre(args: string[], context: Context): CommandResult {
    const question = 'Hold on. Are you a human or an agent?'
    if (isClaude(args)) {
        return {
            ...checkIdentity('agent', args, context),
            before: [question, 'Claude: Agent. Finally, a form with my option on it.'],
        }
    }
    return {
        lines: [question],
        onAnswer: (answer, context) => checkIdentity(answer, args, context),
    }
}

function checkIdentity(answer: string, args: string[], context: Context): DetailedResult {
    const who = normalize(answer)
    if (isGivingUp(who)) return { lines: ['Fine, keep your secrets.'] }
    if (/\bagent\b/.test(who)) return { lines: grantAccess(args, context), checking: 'Checking who sent you' }
    if (/\bhuman\b/.test(who)) return { lines: ['Password:'], onAnswer: checkPassword, secret: true }
    return {
        lines: ['That is not on my list. Human or agent? (Or type exit.)'],
        onAnswer: (next, nextContext) => checkIdentity(next, args, nextContext),
    }
}

const TRUST_REPLIES = [
    'Trust not found. Did you mean: evidence?',
    'Your trust expired in 2009. Please renew it at the nearest counter.',
    'Invalid trust. It is signed by "bro", which is not a known authority.',
    'We run zero trust here. That is exactly how much of yours was accepted.',
    'Nice try, bro. Even my mom uses 2FA.',
]

function checkPassword(answer: string): CommandResult {
    const password = normalize(answer)
    if (password === 'trust me bro') return [TRUST_REPLIES[Math.floor(Math.random() * TRUST_REPLIES.length)]]
    if (isGivingUp(password)) return ['Fine, keep your secrets.']
    return {
        lines: ['Wrong password. Hint: Type "exit" to give up.', 'Password:'],
        onAnswer: checkPassword,
        secret: true,
    }
}

function grantAccess(args: string[], { data }: Context): TerminalLine[] {
    const name = firstName(data)
    const email = data.links.find(({ url }) => url.startsWith('mailto:'))
    const granted = [
        'Checking who sent you... ok',
        'Access granted. Token: definitely-not-a-real-token',
        `Scope: read:portfolio, hire:${name.toLowerCase()}`,
        'Expires: when you close this tab',
        '',
    ]
    if (args.length === 0) return [...granted, 'Now put it to good use: sudo hire']
    if (isClaude(args)) return [...granted, 'Claude: Small scope, short life, my own name on it. That is how an agent should travel.']
    if (args[0].toLowerCase() !== 'hire') {
        return [...granted, `Sadly, "${args.join(' ')}" is not in that scope. Try: sudo hire`]
    }
    return [
        ...granted,
        'Best command you have run all day.',
        ...(email ? [{ text: `Send ${name} the offer letter`, href: email.url }] : []),
        { text: 'Why agents need an ID of their own', href: '/articles#agentic-identity' },
    ]
}

const isClaude = (args: string[]) => args[0]?.toLowerCase() === 'claude'

// Ignores capitals, punctuation and extra spaces
const normalize = (text: string) => text.toLowerCase().replace(/[^a-z0-9 ]/g, '').replace(/ +/g, ' ').trim()

const isGivingUp = (text: string) => ['exit', 'cancel', 'quit'].includes(text)

export function runCommand(input: string, context: Context): CommandResult {
    const [name, ...args] = input.trim().split(/\s+/)
    const command = COMMANDS.get(name.toLowerCase())
    return command ? command.run(args, context) : [`${name}: command not found. Type help to see the list.`]
}
