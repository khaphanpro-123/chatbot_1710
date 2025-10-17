"use client"

import React from "react"
import { I18nextProvider } from "react-i18next"
import { createInstance } from "i18next"
import initTranslationsClient from "@/lib/i18n.client"

interface TranslationsProviderProps {
  children: React.ReactNode
  locale: string
  namespaces: string[]
  resources?: any
}

export default function TranslationsProvider({
  children,
  locale,
  namespaces,
  resources
}: TranslationsProviderProps) {
  const i18n = React.useMemo(() => {
    const instance = createInstance()
    initTranslationsClient(locale, namespaces, instance, resources)
    return instance
  }, [locale, namespaces, resources])

  return <I18nextProvider i18n={i18n}>{children}</I18nextProvider>
}
