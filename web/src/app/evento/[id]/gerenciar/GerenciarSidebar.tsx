'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  ArrowLeft, Ticket, Layers, Users, Car, ShoppingBag, ShoppingCart,
  UtensilsCrossed, Settings, ExternalLink, BarChart2, GraduationCap,
} from 'lucide-react'
import { TutorialModal } from '@/components/TutorialModal'

const ACCENT = '#E8B84B'

interface Props {
  eventoId:    string
  eventoTitle: string
}

// Mesmo padrão visual de AdminSidebar.tsx (web/src/app/admin) — sidebar
// fixa + destaque de item ativo por pathname. Aqui escopado a um evento só,
// sem grupos/submenu (o painel do evento não tem profundidade suficiente
// pra precisar disso ainda).
export function GerenciarSidebar({ eventoId, eventoTitle }: Props) {
  const pathname = usePathname()
  const base = `/evento/${eventoId}/gerenciar`
  const [tutorialAberto, setTutorialAberto] = useState(false)

  const NAV = [
    { href: `${base}/ingressos`,       label: 'Ingressos',      icon: Ticket },
    { href: `${base}/estrutura`,       label: 'Estrutura',      icon: Layers },
    { href: `${base}/configuracoes`,   label: 'Configurações',  icon: Settings },
  ]

  // Estacionamento (21/08/2026, pedido do usuário) — movido pra junto de
  // Bilheteria/Relatórios: as 3 são telas operacionais do dia do evento
  // (mexem em caixa/dinheiro de verdade), diferente de Ingressos/Estrutura/
  // Configurações, que são só CONFIGURAÇÃO prévia do evento.
  // Equipe (25/08/2026, pedido do usuário) — movida pra depois de
  // Bilheteria: é aqui que se atribui gente aos caixas/portões que acabou
  // de configurar, então faz mais sentido logo depois, não lá em cima
  // junto do resto do setup.
  const OPERACIONAL = [
    // Separação total de domínio (pedido do usuário) — desfaz o wizard
    // único "Locais e Caixas" que juntava Estacionamento/Bilheteria/Tenda
    // numa tela só. Cada módulo volta a ter sua própria tela de admin.
    { href: `${base}/estacionamento`,     label: 'Estacionamento',      icon: Car,          externo: false },
    // Bilheteria (config): locais + quantos caixas cada um vai ter.
    // Distinto do item "Bilheteria (caixas)" abaixo, que é a tela
    // OPERACIONAL de vender ingresso de verdade, não de configurar.
    { href: `${base}/bilheteria`,         label: 'Bilheteria',          icon: ShoppingCart, externo: false },
    { href: `${base}/tenda`,              label: 'Tenda',               icon: UtensilsCrossed, externo: false },
    { href: `/bilheteria/${eventoId}`,    label: 'Bilheteria (caixas)', icon: ShoppingBag,  externo: true  },
    { href: `${base}/equipe`,             label: 'Equipe',              icon: Users,        externo: false },
    { href: `/dashboard/${eventoId}`,     label: 'Relatórios',          icon: BarChart2,    externo: true  },
  ]

  return (
    <aside className="w-56 min-h-dvh flex flex-col shrink-0" style={{ background: '#0a0a0a', borderRight: '1px solid #141414' }}>
      <div className="px-5 py-5 border-b border-[#141414]">
        <Link href={`/evento/${eventoId}`} className="flex items-center gap-1.5 text-[#555] text-xs hover:text-white transition-colors mb-3">
          <ArrowLeft size={12} /> Ver página pública
        </Link>
        <p className="text-white text-sm font-semibold truncate" style={{ fontFamily: 'var(--font-outfit)' }}>
          {eventoTitle}
        </p>
        <p className="text-[#444] text-[10px] tracking-widest uppercase mt-0.5" style={{ fontFamily: 'var(--font-dm-sans)' }}>
          Gerenciar evento
        </p>
        <button
          type="button"
          onClick={() => setTutorialAberto(true)}
          className="flex items-center gap-1.5 mt-3 px-2.5 py-1.5 rounded-lg text-[11px] font-medium transition-colors"
          style={{ background: `${ACCENT}12`, color: ACCENT, fontFamily: 'var(--font-dm-sans)' }}
        >
          <GraduationCap size={12} />
          Tutorial
        </button>
      </div>

      {tutorialAberto && <TutorialModal onFechar={() => setTutorialAberto(false)} />}

      <nav className="flex-1 p-3 flex flex-col gap-0.5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = pathname.startsWith(href)
          return (
            <Link
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all"
              style={{
                background: active ? `${ACCENT}12` : 'transparent',
                color:      active ? ACCENT : '#555',
                fontFamily: 'var(--font-dm-sans)',
                fontWeight: active ? 600 : 400,
              }}
            >
              <Icon size={14} />
              {label}
            </Link>
          )
        })}

        <div className="flex items-center gap-2 px-3 py-3">
          <div className="h-px flex-1" style={{ background: '#1c1c1c' }} />
        </div>

        {OPERACIONAL.map(({ href, label, icon: Icon, externo }) => {
          // Estacionamento é rota interna do /gerenciar (Link + destaque de
          // ativo, mesmo padrão do NAV acima) — Bilheteria/Relatórios são
          // telas fora do /gerenciar (navegação de página inteira, ícone de
          // link externo). Mesmo grupo visual, comportamento diferente.
          if (!externo) {
            const active = pathname.startsWith(href)
            return (
              <Link
                key={href}
                href={href}
                className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all"
                style={{
                  background: active ? `${ACCENT}12` : 'transparent',
                  color:      active ? ACCENT : '#555',
                  fontFamily: 'var(--font-dm-sans)',
                  fontWeight: active ? 600 : 400,
                }}
              >
                <Icon size={14} />
                {label}
              </Link>
            )
          }
          return (
            <a
              key={href}
              href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm transition-all text-[#555] hover:text-white"
              style={{ fontFamily: 'var(--font-dm-sans)' }}
            >
              <Icon size={14} />
              <span className="flex-1">{label}</span>
              <ExternalLink size={11} className="text-[#333]" />
            </a>
          )
        })}
      </nav>
    </aside>
  )
}
