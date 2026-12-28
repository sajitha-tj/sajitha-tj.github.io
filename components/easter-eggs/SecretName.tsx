"use client";

import React from 'react'
import { OPEN_TERMINAL_EVENT } from './Terminal'
import { useSecretTaps } from './useSecretTaps'

// Opens the hidden terminal after five quick taps, for phones without a ~ key
const SecretName = ({ children }: { children: React.ReactNode }) => {
  const handleTap = useSecretTaps(() => window.dispatchEvent(new Event(OPEN_TERMINAL_EVENT)))

  return <span onClick={handleTap} className='text-brand touch-manipulation'>{children}</span>
}

export default SecretName
