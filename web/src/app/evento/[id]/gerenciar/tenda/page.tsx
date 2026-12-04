import { TendaClient } from './TendaClient'

interface Props {
  params: Promise<{ id: string }>
}

// Tenda ganha tela própria (extraída do wizard único "Locais e Caixas",
// removido) — não é Estacionamento nem Bilheteria, é um terceiro módulo
// independente (bar/comanda via evento filho).
export default async function GerenciarTendaPage({ params }: Props) {
  const { id } = await params
  return (
    <div className="p-6 max-w-3xl">
      <TendaClient eventoId={id} />
    </div>
  )
}
