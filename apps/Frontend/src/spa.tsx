/**
 * Entry point para el modo Micro-Frontend (Single-SPA).
 * El Shell monta este módulo pasando authContext, bffBaseUrl y domElement.
 *
 * Para desarrollo standalone usar main.tsx en su lugar.
 */
import React from 'react'
import ReactDOMClient from 'react-dom/client'
import singleSpaReact from 'single-spa-react'
import 'siesa-ui-kit/styles.css'
import './index.css'
import App from './App'
import type { ShellCustomProps } from '@/types/shell-contract'

const lc = singleSpaReact<ShellCustomProps>({
  React,
  ReactDOMClient,
  rootComponent: (props) => <App authContext={(props as ShellCustomProps).authContext} />,
  domElementGetter: (props) =>
    (props as ShellCustomProps).domElement ?? document.getElementById('mfe-content')!,
  errorBoundary: (_err, _info, _props) => (
    <div className="flex h-full items-center justify-center text-red-500">
      Error al cargar el módulo de Siesa Agents
    </div>
  ),
})

export const bootstrap = lc.bootstrap
export const mount = lc.mount
export const unmount = lc.unmount
