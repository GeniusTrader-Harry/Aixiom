import { useState } from 'react'
import {
  FaBookOpen,
  FaChevronDown,
  FaDownload,
  FaExternalLinkAlt,
  FaFileAlt,
  FaFilePdf,
  FaFileWord,
  FaFilePowerpoint,
  FaFileExcel,
  FaFileImage,
  FaLink,
  FaSpinner,
  FaExclamationCircle,
} from 'react-icons/fa'
import { getMaterialDownloadUrl, materialFileName } from '../../utils/portalApi'

const strings = {
  en: {
    heading: 'Your Courses',
    sub: 'Open one of your enrolled subjects to see and download its materials.',
    empty: 'No materials shared for this course yet.',
    personal: 'Shared directly with you',
    download: 'Download',
    open: 'Open',
    preparing: 'Preparing…',
    error: "Couldn't download this file. Please try again, or tell your tutor if it keeps happening.",
    files: (n) => `${n} file${n === 1 ? '' : 's'}`,
  },
  zh: {
    heading: '您的课程',
    sub: '展开您已选修的科目，即可查看并下载相关资料。',
    empty: '该课程暂无资料。',
    personal: '导师单独分享给您的资料',
    download: '下载',
    open: '打开',
    preparing: '准备中…',
    error: '文件下载失败，请重试；如果问题持续，请联系您的导师。',
    files: (n) => `${n} 份资料`,
  },
}

const extIcons = {
  pdf: FaFilePdf,
  doc: FaFileWord,
  docx: FaFileWord,
  ppt: FaFilePowerpoint,
  pptx: FaFilePowerpoint,
  xls: FaFileExcel,
  xlsx: FaFileExcel,
  csv: FaFileExcel,
  png: FaFileImage,
  jpg: FaFileImage,
  jpeg: FaFileImage,
}

function iconFor(m) {
  if (m.kind === 'link') return FaLink
  const ext = materialFileName(m.storage_path).split('.').pop()?.toLowerCase()
  return extIcons[ext] ?? FaFileAlt
}

function formatDate(iso, lang) {
  if (!iso) return ''
  try {
    return new Date(iso).toLocaleDateString(lang === 'zh' ? 'zh-CN' : 'en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    })
  } catch {
    return ''
  }
}

// Trigger a real file download without opening a tab (popup blockers stop
// window.open() once it runs after an await, which is what broke before).
function saveFromUrl(url, filename) {
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.rel = 'noopener'
  document.body.appendChild(a)
  a.click()
  a.remove()
}

function MaterialRow({ m, lang, t }) {
  const [state, setState] = useState('idle') // idle | busy | error
  const isFile = m.kind === 'file' && m.storage_path
  const Icon = iconFor(m)
  const title = lang === 'zh' ? m.title_zh || m.title_en : m.title_en
  const fileName = isFile ? materialFileName(m.storage_path) : null
  const date = formatDate(m.created_at, lang)

  const handleDownload = async () => {
    setState('busy')
    try {
      const url = await getMaterialDownloadUrl(m.storage_path)
      saveFromUrl(url, fileName)
      setState('idle')
    } catch (err) {
      console.error('Material download failed', err)
      setState('error')
    }
  }

  return (
    <li className="rounded-lg bg-gray-900 border border-gray-800 px-4 py-3">
      <div className="flex items-center gap-3">
        <Icon className="text-gray-400 text-lg flex-shrink-0" />
        <div className="flex-1 min-w-0">
          <p className="text-gray-100 font-medium truncate">{title}</p>
          <p className="text-xs text-gray-500 truncate">
            {[fileName, date].filter(Boolean).join(' · ')}
          </p>
        </div>
        {isFile ? (
          <button
            type="button"
            onClick={handleDownload}
            disabled={state === 'busy'}
            className="flex items-center gap-2 px-3 py-2 rounded-lg bg-white text-black text-sm font-semibold hover:bg-gray-200 disabled:opacity-60 transition-colors flex-shrink-0"
          >
            {state === 'busy' ? <FaSpinner className="animate-spin" /> : <FaDownload />}
            <span className="hidden sm:inline">{state === 'busy' ? t.preparing : t.download}</span>
          </button>
        ) : m.url ? (
          <a
            href={m.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-600 text-gray-200 text-sm font-semibold hover:border-white hover:text-white transition-colors flex-shrink-0"
          >
            <FaExternalLinkAlt className="text-xs" />
            <span className="hidden sm:inline">{t.open}</span>
          </a>
        ) : null}
      </div>
      {state === 'error' && (
        <p role="alert" className="mt-2 flex items-start gap-2 text-xs text-red-400">
          <FaExclamationCircle className="mt-0.5 flex-shrink-0" />
          {t.error}
        </p>
      )}
    </li>
  )
}

function MaterialList({ items, lang, t }) {
  return (
    <ul className="space-y-2">
      {items.map((m) => (
        <MaterialRow key={m.id} m={m} lang={lang} t={t} />
      ))}
    </ul>
  )
}

function CoursePanel({ k, title, subtitle, Icon, items, isOpen, onToggle, lang, t }) {
  return (
    <div className="rounded-xl border border-gray-800 bg-gray-950 overflow-hidden">
      <button
        type="button"
        onClick={() => onToggle(k)}
        aria-expanded={isOpen}
        className="w-full flex items-center justify-between gap-3 px-5 py-4 text-left hover:bg-gray-900/60 transition-colors"
      >
        <div className="flex items-center gap-4 min-w-0">
          <div className="flex items-center justify-center w-11 h-11 bg-white/10 text-white rounded-xl flex-shrink-0">
            <Icon className="text-lg" />
          </div>
          <div className="min-w-0">
            <h3 className="text-white font-semibold">{title}</h3>
            {subtitle && <p className="text-xs text-gray-500 truncate">{subtitle}</p>}
          </div>
        </div>
        <div className="flex items-center gap-3 flex-shrink-0">
          {items.length > 0 && (
            <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-white/10 text-gray-300 border border-white/20">
              {t.files(items.length)}
            </span>
          )}
          <FaChevronDown className={`text-gray-500 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </button>
      {isOpen && (
        <div className="px-5 pb-5 pt-1">
          {items.length === 0 ? (
            <p className="text-gray-600 text-sm py-1">{t.empty}</p>
          ) : (
            <MaterialList items={items} lang={lang} t={t} />
          )}
        </div>
      )}
    </div>
  )
}

// Student portal Courses tab: one panel per enrolled subject (from
// studentCourseView), plus files a tutor shared with this student directly.
export default function CourseMaterials({ courses, personalMaterials, notice, openCourses, onToggle, lang }) {
  const t = strings[lang] ?? strings.en
  const name = (c) => (lang === 'zh' ? c.name_zh || c.name_en : c.name_en)

  // Subjects that have materials come first; otherwise keep the given order.
  const ordered = [...courses].sort((a, b) => (b.materials.length > 0) - (a.materials.length > 0))

  return (
    <>
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-white mb-2">{t.heading}</h2>
        <p className="text-gray-400">{t.sub}</p>
      </div>
      <div className="space-y-4 max-w-3xl">
        {notice && <p role="status" className="text-gray-400">{notice}</p>}
        {ordered.map((c) => (
          <CoursePanel
            key={c.id}
            k={c.id}
            title={name(c)}
            Icon={FaBookOpen}
            items={c.materials}
            isOpen={openCourses.has(c.id)}
            onToggle={onToggle}
            lang={lang}
            t={t}
          />
        ))}
        {personalMaterials.length > 0 && (
          <section className="pt-4">
            <h3 className="text-white font-semibold mb-3">{t.personal}</h3>
            <MaterialList items={personalMaterials} lang={lang} t={t} />
          </section>
        )}
      </div>
    </>
  )
}
