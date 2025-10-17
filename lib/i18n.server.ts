import i18nConfig from "@/i18nConfig"
import { createInstance } from "i18next"
import { initReactI18next } from "react-i18next/initReactI18next"
import fs from "fs"
import path from "path"

export default async function initTranslationsServer(locale: string, namespaces: string[]) {
  const i18nInstance = createInstance().use(initReactI18next)

  const loadResource = (language: string, namespace: string) => {
    const filePath = path.resolve(
      process.cwd(),
      "public",
      "locales",
      language,
      `${namespace}.json`
    )
    const fileContent = fs.readFileSync(filePath, "utf-8")
    return JSON.parse(fileContent)
  }

  const backend = {
    type: "backend" as const,
    read(language: string, namespace: string, callback: (err: any, data: any) => void) {
      try {
        const data = loadResource(language, namespace)
        callback(null, data)
      } catch (err) {
        callback(err, null)
      }
    },
  }

  i18nInstance.use(backend)

  await i18nInstance.init({
    lng: locale,
    fallbackLng: i18nConfig.defaultLocale,
    supportedLngs: i18nConfig.locales,
    ns: namespaces,
    interpolation: { escapeValue: false },
  })

  return {
    i18n: i18nInstance,
    resources: i18nInstance.services.resourceStore.data,
    t: i18nInstance.t,
  }
}
