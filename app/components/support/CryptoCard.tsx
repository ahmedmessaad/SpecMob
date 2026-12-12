'use client'

import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
import type { CryptoAddress } from '@/lib/supportData'

export default function CryptoCard({ entries }: { entries: CryptoAddress[] }) {
  const [copied, setCopied] = useState<string | null>(null)

  const copy = async (address: string) => {
    await navigator.clipboard.writeText(address)
    setCopied(address)
    setTimeout(() => setCopied(null), 1500)
  }

  return (
    <div>
      <div className="co-crypto">
        {entries.map(e => (
          <div key={e.network} className="co-crypto-row">
            <div className="co-crypto-main">
              <div className="co-crypto-label">{e.label}, {e.network}</div>
              <div className="co-crypto-addr">{e.address}</div>
            </div>
            <button
              type="button"
              className="co-copy"
              data-done={copied === e.address}
              onClick={() => copy(e.address)}
              aria-label={`Copy ${e.network} address`}
            >
              {copied === e.address ? <Check size={15} strokeWidth={2.5} /> : <Copy size={15} strokeWidth={2.25} />}
              {copied === e.address ? 'Copied' : 'Copy'}
            </button>
          </div>
        ))}
      </div>
      <p className="co-fine">Double-check the network before sending. USDT sent on the wrong chain cannot be recovered.</p>
    </div>
  )
}
