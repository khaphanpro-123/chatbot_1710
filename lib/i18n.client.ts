"use client"

import i18nConfig from "@/i18nConfig"
import { createInstance } from "i18next"
import { initReactI18next } from "react-i18next"

export default async function initTranslationsClient(
  locale: string,
  namespaces: string[],
  i18nInstance: any,
  resources?: any
) {
  const instance = i18nInstance || createInstance()

  if (!instance.isInitialized) {
    await instance
      .use(initReactI18next)
      .init({
        ...i18nConfig,
        lng: locale,
        ns: namespaces,
        resources,
      })
  }

  return instance
}
