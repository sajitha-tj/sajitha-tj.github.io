"use client";

import { useEffect } from 'react'

// Easter egg: a note for anyone who opens the browser's developer tools
const ConsoleNote = ({ github }: { github?: string }) => {
  useEffect(() => {
    console.log(
        '%cHey there, fellow developer!',
        'background:#0a0a0a;color:#ffd60a;font-size:22px;font-weight:800;padding:10px 14px'
    )
    console.log(
        `Looking under the hood? You'll feel at home here.\n${github ? `The code is on my GitHub: ${github}\n` : ''}P.S. Close this panel and press the ~ key.`
    )
  }, [github])

  return null
}

export default ConsoleNote
