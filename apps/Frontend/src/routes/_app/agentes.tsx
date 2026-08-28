import { createFileRoute } from '@tanstack/react-router'
import { AgentesPage } from '@/modules/agentes/presentation/pages/AgentesPage'

export const Route = createFileRoute('/_app/agentes')({
  component: AgentesPage,
})
