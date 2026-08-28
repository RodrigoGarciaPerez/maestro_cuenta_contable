import { useState, useMemo } from 'react'
import { createFileRoute, Outlet, useNavigate, useRouterState } from '@tanstack/react-router'
import { LayoutBase } from 'siesa-ui-kit'
import { navigationItems, filterByPermissions } from '@/config/navigation'
import { useAuth } from '@/hooks/useAuth'
import type { NavItem } from '@/config/navigation'

export const Route = createFileRoute('/_app')({
  component: AppLayout,
})

function filterItems(query: string, items: NavItem[]): NavItem[] {
  if (!query) return items
  const lq = query.toLowerCase()
  return items.reduce<NavItem[]>((acc, item) => {
    const matches = item.label.toLowerCase().includes(lq)
    let filteredChildren: NavItem[] | undefined
    let childrenMatch = false
    if (item.children) {
      filteredChildren = filterItems(query, item.children)
      childrenMatch = filteredChildren.length > 0
    }
    if (matches || childrenMatch) {
      acc.push({
        ...item,
        children: matches ? item.children : filteredChildren,
      })
    }
    return acc
  }, [])
}

function AppLayout() {
  const navigate = useNavigate()
  const { location } = useRouterState()
  const { hasPermission, user } = useAuth()
  const [searchQuery, setSearchQuery] = useState('')

  const visibleItems = useMemo(
    () => filterByPermissions(navigationItems, hasPermission),
    [hasPermission],
  )

  const displayItems = useMemo(
    () => filterItems(searchQuery, visibleItems),
    [searchQuery, visibleItems],
  )

  const navItems = displayItems.map((item) => ({
    ...item,
    active:
      location.pathname === `/${item.id}` ||
      location.pathname.startsWith(`/${item.id}/`),
    children: item.children?.map((child) => ({
      ...child,
      active: location.pathname === `/${child.id}`,
    })),
  }))

  return (
    <LayoutBase
      productName="Siesa Agents"
      siesaLogoPath="/siesa-logo.png"
      siesaLogoWidth="120px"
      siesaLogoHeight="30px"
      userDropdown={{ name: user.name, email: user.email }}
      navigationItems={navItems}
      navigationRailProps={{
        onSearch: setSearchQuery,
        onItemClick: (item: NavItem) => {
          if (!item.isCollapsible) {
            navigate({ to: `/${item.id}` as '/' })
          }
        },
        labels: { searchPlaceholder: 'Buscar módulo...' },
      }}
    >
      <Outlet />
    </LayoutBase>
  )
}
