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
    hasToken: () => boolean;
    grantToken: () => void;
}

export type AnswerHandler = (answer: string, context: Context) => CommandResult

// The lines to print. With onAnswer, the next thing the visitor types goes there instead of being run.
export type CommandResult = TerminalLine[] | { lines: TerminalLine[]; onAnswer: AnswerHandler }

type Command = {
    // Commands without a description work, but "help" doesn't list them
    description?: string;
    run: (args: string[], context: Context) => CommandResult;
}

const firstName = (data: TerminalData) => data.name.split(' ')[0]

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
    ['sudo', { run: (args, context) => context.hasToken() ? runWithToken(args, context) : startAgentCheck(args) }],
    ['hire', { run: () => ['Permission denied. Did you mean: sudo hire'] }],
    ['hello', { run: () => ['Hello! Type help to see what I can do.'] }],
    ['ls', { run: () => ['about  projects  resume  articles  contact  definitely-not-secrets'] }],
    ['cd', { run: () => ['There is nowhere to go. It is a one-page website.'] }],
    ['cat', { run: () => ['Meow.'] }],
    ['rm', { run: () => ['Nice try. This portfolio took a while to build.'] }],
    ['vim', { run: () => ['Opening vim is easy. I am saving you from having to close it.'] }],
])

// A joke about agent identity: sudo asks who you are, then hands out a pretend token with limited scopes.
// Nothing here is a real login.
function startAgentCheck(args: string[]): CommandResult {
    return {
        lines: ['Knock knock? Not so fast. Who is there: a human or an agent?'],
        onAnswer: (answer, context) => checkIdentity(answer, args, context),
    }
}

function checkIdentity(answer: string, args: string[], context: Context): CommandResult {
    const who = answer.trim().toLowerCase()
    if (['exit', 'cancel', 'no', 'quit'].includes(who)) return ['Fine, keep your secrets.']

    const isAgent = /\bagent\b/.test(who)
    if (!isAgent && !/\bhuman\b/.test(who)) {
        return {
            lines: ['That is not on my list. Human or agent? (Or type exit.)'],
            onAnswer: (next, nextContext) => checkIdentity(next, args, nextContext),
        }
    }

    context.grantToken()
    return [
        ...(isAgent
            ? ['Agent who? Got any ID?', 'Checking who sent you... a human with good taste. OK.']
            : ['Human, you say? That is exactly what an agent would say.', 'Checking your pulse... OK.']),
        '',
        'Access granted.',
        'Token:   definitely-not-a-real-token',
        `Scope:   read:portfolio, hire:${firstName(context.data).toLowerCase()}`,
        'Expires: when you leave this page',
        '',
        ...runWithToken(args, context),
        { text: 'Why agents need an ID of their own', href: '/articles#agentic-identity' },
    ]
}

function runWithToken(args: string[], { data }: Context): TerminalLine[] {
    if (args.length === 0) return ['Your token is ready. Try: sudo hire']
    if (args[0].toLowerCase() !== 'hire') {
        return [`"${args.join(' ')}" is not in your token's scope. Least privilege, sorry.`]
    }
    const email = data.links.find(({ url }) => url.startsWith('mailto:'))
    return [
        'Best command you have run all day.',
        ...(email ? [{ text: `Send ${firstName(data)} the offer letter`, href: email.url }] : []),
    ]
}

export function runCommand(input: string, context: Context): CommandResult {
    const [name, ...args] = input.trim().split(/\s+/)
    const command = COMMANDS.get(name.toLowerCase())
    return command ? command.run(args, context) : [`${name}: command not found. Type help to see the list.`]
}
