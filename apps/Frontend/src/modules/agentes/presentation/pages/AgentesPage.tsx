import { useMemo } from 'react'
import { MasterCrud } from 'siesa-ui-kit'
import { useAuth } from '@/hooks/useAuth'
import { AGENTS_PERMISSIONS } from '@/config/permissions'
import { agenteService } from '../../infrastructure/service/agente.service'
import { agenteSchema } from '../../application/schemas/agente.schema'
import type { Agente } from '../../domain/agente.types'

const fields = [
  {
    accessorKey: 'codigo',
    header: 'Código',
    type: 'text',
    config: { required: true, disabledOnEdit: true, showInList: true, searchable: true, cardPosition: 'subtitle' },
  },
  {
    accessorKey: 'nombre',
    header: 'Nombre',
    type: 'text',
    config: { required: true, showInList: true, searchable: true, sortable: true, cardPosition: 'title' },
  },
  {
    accessorKey: 'correo',
    header: 'Correo electrónico',
    type: 'text',
    config: { required: true, showInList: true, cardPosition: 'body' },
  },
  {
    accessorKey: 'telefono',
    header: 'Teléfono',
    type: 'text',
    config: { showInList: true, cardPosition: 'body' },
  },
  {
    accessorKey: 'especialidad',
    header: 'Especialidad',
    type: 'select',
    options: [
      { value: 'Ventas', label: 'Ventas' },
      { value: 'Soporte', label: 'Soporte' },
      { value: 'Operaciones', label: 'Operaciones' },
      { value: 'Desarrollo', label: 'Desarrollo' },
    ],
    config: { required: true, showInList: true, cardPosition: 'body' },
  },
  {
    accessorKey: 'estado',
    header: 'Estado',
    type: 'select',
    options: [
      { value: 'Activo', label: 'Activo' },
      { value: 'Inactivo', label: 'Inactivo' },
      { value: 'Suspendido', label: 'Suspendido' },
    ],
    config: { required: true, showInList: true, cardPosition: 'status' },
  },
  {
    accessorKey: 'fechaIngreso',
    header: 'Fecha de ingreso',
    type: 'date',
    config: { showInList: true, cardPosition: 'footer' },
  },
] satisfies { accessorKey: keyof Agente | string; header: string; type: string; options?: { value: string; label: string }[]; config?: object }[]

export function AgentesPage() {
  const { hasPermission } = useAuth()

  const permissions = useMemo(() => ({
    canRead:   hasPermission(AGENTS_PERMISSIONS.AGENTES.READ),
    canCreate: hasPermission(AGENTS_PERMISSIONS.AGENTES.CREATE),
    canUpdate: hasPermission(AGENTS_PERMISSIONS.AGENTES.UPDATE),
    canDelete: hasPermission(AGENTS_PERMISSIONS.AGENTES.DELETE),
  }), [hasPermission])

  return (
    <MasterCrud<Agente>
      title="Agentes"
      entityName="Agente"
      service={agenteService}
      schema={agenteSchema}
      fields={fields}
      navigationType="page"
      showSearch
      showAdvancedSearch
      showViewToggle
      filterableFields={['codigo', 'nombre', 'correo', 'especialidad', 'estado']}
      internalErrorHandling
      permissions={permissions}
    />
  )
}
