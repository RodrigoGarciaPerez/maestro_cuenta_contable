import { createFileRoute } from '@tanstack/react-router'
import { ColaboradoresPage } from '@/modules/colaboradores/presentation/pages/ColaboradoresPage'

export const Route = createFileRoute('/_app/colaboradores')({
  component: ColaboradoresPage,
})
