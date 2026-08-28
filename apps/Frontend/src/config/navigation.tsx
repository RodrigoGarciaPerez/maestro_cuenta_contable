import {
  UserGroupIcon,
  UsersIcon,
  ChartBarIcon,
  Cog6ToothIcon,
} from '@heroicons/react/20/solid'
import { AGENTS_PERMISSIONS } from './permissions'

export interface NavItem {
  id: string
  label: string
  icon: React.ReactNode
  isCollapsible?: boolean
  requiredPermission?: string
  children?: NavItem[]
}

export const navigationItems: NavItem[] = [
  {
    id: 'agentes',
    label: 'Agentes',
    icon: <UserGroupIcon className="size-4" />,
    requiredPermission: AGENTS_PERMISSIONS.AGENTES.READ,
  },
  {
    id: 'colaboradores',
    label: 'Colaboradores',
    icon: <UsersIcon className="size-4" />,
    requiredPermission: AGENTS_PERMISSIONS.COLABORADORES.READ,
  },
  {
    id: 'reportes',
    label: 'Reportes',
    icon: <ChartBarIcon className="size-4" />,
    isCollapsible: true,
    children: [
      {
        id: 'reportes-agentes',
        label: 'Por agentes',
        icon: <UserGroupIcon className="size-4" />,
      },
      {
        id: 'reportes-colaboradores',
        label: 'Por colaboradores',
        icon: <UsersIcon className="size-4" />,
      },
    ],
  },
  {
    id: 'configuracion',
    label: 'Configuración',
    icon: <Cog6ToothIcon className="size-4" />,
  },
]

export function filterByPermissions(
  items: NavItem[],
  hasPermission: (p: string) => boolean,
): NavItem[] {
  return items
    .map((item) => {
      if (item.requiredPermission && !hasPermission(item.requiredPermission)) return null
      if (item.isCollapsible && item.children) {
        const filtered = filterByPermissions(item.children, hasPermission)
        return filtered.length > 0 ? { ...item, children: filtered } : null
      }
      return item
    })
    .filter(Boolean) as NavItem[]
}
