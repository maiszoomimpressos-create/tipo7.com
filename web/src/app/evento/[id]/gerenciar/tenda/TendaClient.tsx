'use client'

import { useState, useEffect, useCallback } from 'react'
import { Loader2, Plus, Wallet, ExternalLink } from 'lucide-react'
import { cn } from '@/lib/utils'
import { apiFetchAuth } from '@/lib/apiFetch'

const ACCENT = '#E8B84B'

interface Tenda {
  id:           string
  title:        string | null
  status:       string
  qtdCaixas:    number
}

interface Props {
  eventoId: string
}

// Extraído do antigo wizard único "Locais e Caixas" (LocaisWizard.tsx,
// removido) — Tenda ganha tela própria, separada de Estacionamento e
// Bilheteria (pedido do usuário, separação total de domínio).
//
// Tenda é um EVENTO FILHO de verdade (não um local simples como Estacio-
// namento/Bilheteria) — tem catálogo de ingresso próprio, status de
// publicação etc. Essa tela só cuida da CASCA (criar o filho + os caixas
// dele) — "o que é vendido lá" continua no fluxo de ingressos já existente
// pro evento filho (link "Configurar itens vendidos" abaixo), porque é uma
// etapa genuinamente diferente (catálogo/preço), não "local e caixa".
export function TendaClient({ eventoId }: Props) {
  const [tendas, setTendas]         = useState<Tenda[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro]             = useState<string | null>(null)
  const [criando, setCriando]       = useState(false)
  const [nome, setNome]             = useState('')
  const [qtdCaixas, setQtdCaixas]   = useState(1)

  const carregar = useCallback(async () => {
    const res = await apiFetchAuth(`/api/eventos/${eventoId}/criar-filho`)
    const data = await res.json() as { filhos: { id: string; title: string | null; status: string; modulo_tenda: boolean }[] }
    const soTendas = (data.filhos ?? []).filter(f => f.modulo_tenda)
    const comCaixas = await Promise.all(soTendas.map(async t => {
      const resC = await apiFetchAuth(`/api/eventos/${t.id}/caixas`)
      const dataC = await resC.json() as { caixas: unknown[] }
      return { id: t.id, title: t.title, status: t.status, qtdCaixas: (dataC.caixas ?? []).length }
    }))
    setTendas(comCaixas)
    setCarregando(false)
  }, [eventoId])

  useEffect(() => { carregar() }, [carregar])

  const criar = async () => {
    if (!nome.trim()) return
    setCriando(true); setErro(null)
    try {
      const res = await apiFetchAuth(`/api/eventos/${eventoId}/criar-filho`, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body:    JSON.stringify({ titulo: nome.trim(), moduloTenda: true, moduloIngressos: true }),
      })
      const data = await res.json()
      if (!res.ok) { setErro(data.message ?? data.error ?? 'Erro ao criar tenda'); return }

      if (qtdCaixas > 0) {
        await apiFetchAuth(`/api/eventos/${data.id}/caixas/gerar`, {
          method:  'POST',
          headers: { 'Content-Type': 'application/json' },
          body:    JSON.stringify({ quantidade: qtdCaixas }),
        })
      }

      setNome(''); setQtdCaixas(1)
      await carregar()
    } finally {
      setCriando(false)
    }
  }

  const adicionarCaixa = async (tendaId: string) => {
    await apiFetchAuth(`/api/eventos/${tendaId}/caixas/gerar`, {
      method:  'POST',
      headers: { 'Content-Type': 'application/json' },
      body:    JSON.stringify({ quantidade: 1 }),
    })
    await carregar()
  }

  return (
    <div className="flex flex-col gap-4">
      {erro && <p className="text-red-400 text-xs">{erro}</p>}
      {carregando && <Loader2 size={20} className="animate-spin text-[#E8B84B] mx-auto my-6" />}

      {!carregando && (
        <>
          {tendas.length === 0 && (
            <p className="text-[#444] text-sm text-center py-4">Nenhuma tenda configurada ainda.</p>
          )}

          {tendas.map(t => (
            <div key={t.id} className="bg-[#0d0d0d] border border-[#1a1a1a] rounded-xl px-4 py-3 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-white text-sm font-medium truncate" style={{ fontFamily: 'var(--font-dm-sans)' }}>
                  {t.title} {t.status === 'rascunho' && <span className="text-[#444] text-xs">(rascunho)</span>}
                </p>
                <p className="text-[#555] text-xs mt-0.5" style={{ fontFamily: 'var(--font-dm-sans)' }}>
                  {t.qtdCaixas} caixa(s)
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button type="button" onClick={() => adicionarCaixa(t.id)}
                  className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-medium border border-[#222] text-[#aaa] hover:border-[#E8B84B]/40 hover:text-[#E8B84B] transition-colors"
                  style={{ fontFamily: 'var(--font-dm-sans)' }}>
                  <Wallet size={11} /> +1 caixa
                </button>
                <a href={`/criar-evento/${t.id}/ingressos`}
                  className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg text-[11px] font-medium border border-[#222] text-[#aaa] hover:border-[#E8B84B]/40 hover:text-[#E8B84B] transition-colors"
                  style={{ fontFamily: 'var(--font-dm-sans)' }}>
                  Itens vendidos <ExternalLink size={10} />
                </a>
              </div>
            </div>
          ))}

          <div className="h-px bg-[#141414] my-1" />

          <p className="text-[#666] text-xs uppercase tracking-widest font-medium" style={{ fontFamily: 'var(--font-dm-sans)' }}>
            Nova tenda
          </p>
          <input type="text" placeholder="Nome (ex: Tenda de bebidas) *" value={nome}
            onChange={e => setNome(e.target.value)}
            className="w-full bg-[#111] border border-[#222] rounded-xl px-4 py-3 text-white text-sm outline-none focus:border-[#E8B84B]/40 placeholder:text-[#383838]"
            style={{ fontFamily: 'var(--font-dm-sans)' }} />

          <p className="text-[#444] text-[11px] uppercase tracking-wider">Quantos caixas essa tenda vai ter?</p>
          <div className="grid grid-cols-4 gap-2">
            {[1, 2, 3, 4].map(qtd => (
              <button key={qtd} type="button" onClick={() => setQtdCaixas(qtd)}
                className={cn(
                  'py-2.5 rounded-xl border text-xs font-medium transition-all',
                  qtdCaixas === qtd ? 'bg-[#E8B84B]/8 border-[#E8B84B]/35 text-white' : 'bg-[#111] border-[#1c1c1c] text-[#777]'
                )}>
                {qtd}
              </button>
            ))}
          </div>

          <button type="button" onClick={criar} disabled={criando || !nome.trim()}
            className="flex items-center justify-center gap-1.5 py-3 rounded-xl text-sm font-semibold text-[#070707] disabled:opacity-30"
            style={{ background: ACCENT, fontFamily: 'var(--font-dm-sans)' }}>
            {criando ? <Loader2 size={15} className="animate-spin" /> : <><Plus size={14} /> Criar tenda</>}
          </button>
          <p className="text-[#444] text-[11px]" style={{ fontFamily: 'var(--font-dm-sans)' }}>
            Cria a tenda (como um evento próprio dentro do seu evento, mesma data/local) e os caixas já abertos,
            sem operador. O que é vendido nela (itens, preços) você configura depois, em &quot;Itens vendidos&quot;.
          </p>
        </>
      )}
    </div>
  )
}
