import { useMemo } from 'react'
import { MasterCrud } from 'siesa-ui-kit'
import { useAuth } from '@/hooks/useAuth'
import { AGENTS_PERMISSIONS } from '@/config/permissions'
import { colaboradorService } from '../../infrastructure/service/colaborador.service'
import { colaboradorSchema } from '../../application/schemas/colaborador.schema'
import type { Colaborador } from '../../domain/colaborador.types'

const fields = [
  {
    accessorKey: 'identificacion',
    header: 'Identificación',
    type: 'text',
    config: { required: true, disabledOnEdit: true, showInList: true, searchable: true, cardPosition: 'subtitle' },
  },
  {
    accessorKey: 'nombres',
    header: 'Nombres',
    type: 'text',
    config: { required: true, showInList: true, searchable: true, sortable: true, cardPosition: 'title' },
  },
  {
    accessorKey: 'apellidos',
    header: 'Apellidos',
    type: 'text',
    config: { required: true, showInList: true, searchable: true, sortable: true, cardPosition: 'title' },
  },
  {
    accessorKey: 'cargo',
    header: 'Cargo',
    type: 'select',
    options: [
      { value: 'Analista', label: 'Analista' },
      { value: 'Coordinador', label: 'Coordinador' },
      { value: 'Director', label: 'Director' },
      { value: 'Auxiliar', label: 'Auxiliar' },
      { value: 'Gerente', label: 'Gerente' },
    ],
    config: { required: true, showInList: true, cardPosition: 'body' },
  },
  {
    accessorKey: 'departamento',
    header: 'Departamento',
    type: 'select',
    options: [
      { value: 'TI', label: 'TI' },
      { value: 'Comercial', label: 'Comercial' },
      { value: 'RRHH', label: 'RRHH' },
      { value: 'Finanzas', label: 'Finanzas' },
      { value: 'Operaciones', label: 'Operaciones' },
    ],
    config: { required: true, showInList: true, cardPosition: 'body' },
  },
  {
    accessorKey: 'salario',
    header: 'Salario',
    type: 'number',
    config: { showInList: true, cardPosition: 'footer' },
  },
  {
    accessorKey: 'estado',
    header: 'Estado',
    type: 'select',
    options: [
      { value: 'Activo', label: 'Activo' },
      { value: 'Inactivo', label: 'Inactivo' },
    ],
    config: { required: true, showInList: true, cardPosition: 'status' },
  },
] satisfies { accessorKey: keyof Colaborador | string; header: string; type: string; options?: { value: string; label: string }[]; config?: object }[]

export function ColaboradoresPage() {
  const { hasPermission } = useAuth()

  const permissions = useMemo(() => ({
    canRead:   hasPermission(AGENTS_PERMISSIONS.COLABORADORES.READ),
    canCreate: hasPermission(AGENTS_PERMISSIONS.COLABORADORES.CREATE),
    canUpdate: hasPermission(AGENTS_PERMISSIONS.COLABORADORES.UPDATE),
    canDelete: hasPermission(AGENTS_PERMISSIONS.COLABORADORES.DELETE),
  }), [hasPermission])

  return (
    <MasterCrud<Colaborador>
      title="Colaboradores"
      entityName="Colaborador"
      service={colaboradorService}
      schema={colaboradorSchema}
      fields={fields}
      navigationType="page"
      showSearch
      showAdvancedSearch
      showViewToggle
      filterableFields={['identificacion', 'nombres', 'apellidos', 'cargo', 'departamento', 'estado']}
      internalErrorHandling
      permissions={permissions}
    />
  )
}
