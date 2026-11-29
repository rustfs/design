import Link from "next/link"
import { Children, Fragment, isValidElement, type ReactNode } from "react"
import { Icon } from "@/components/brand/icon"
import type { IconName } from "@/lib/icons"
import { getLocale, t, type Locale } from "@/lib/i18n"
import { NAV } from "@/lib/nav"
import { cn } from "@/lib/utils"
import { OnThisPage, type PageAnchor } from "./on-this-page"

function pageAnchors(children: ReactNode): PageAnchor[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ id?: string; title?: ReactNode; children?: ReactNode }>(child)) return []
    const { id, title, children: nested } = child.props
    return [...(id && typeof title === "string" ? [{ id, title }] : []), ...pageAnchors(nested)]
  })
}

/** Documentation column: max 1240px, fluid gutters and compact section rhythm. */
export function Page({ children, className }: { children: ReactNode; className?: string }) {
  const anchors = pageAnchors(children)
  return <div className={cn("container-page grid gap-[clamp(48px,6vw,80px)] pt-[clamp(28px,4vw,48px)] pb-24 *:min-w-0", className)}>{Children.map(children, (child) => <Fragment>{child}{isValidElement(child) && child.type === PageHeader && anchors.length > 1 && <OnThisPage items={anchors} />}</Fragment>)}</div>
}

/** Mono eyebrow with the page's key path. */
export function Eyebrow({ path, children, className }: { path?: string; children?: ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-wrap items-center gap-x-4 gap-y-2 font-mono text-xs leading-tight tracking-[0.06em] text-muted-foreground uppercase", className)}>
      {path && <span className="tracking-normal text-brand normal-case">{path}</span>}
      {children}
    </div>
  )
}

const PAGE_LABELS: Record<string, string> = {
  "Templates · Print & events": "模板 · 印刷与活动",
  "Templates · Slides": "模板 · 演示文稿",
  "Templates · Social": "模板 · 社交媒体",
  "Resources · Design tokens": "交付 · 设计令牌",
  "Guidelines · Typography": "指南 · 字体",
  "Templates · Video": "模板 · 视频",
  "Guidelines · Voice": "指南 · 语言与文案",
  "Templates · Advertising": "模板 · 广告投放",
  "Resources · AI agents": "交付 · AI agent",
  "Guidelines · Color": "指南 · 色彩",
  "Templates · Article covers": "模板 · 文章封面",
  "Guidelines · Data visualisation": "指南 · 数据可视化",
  "Resources · Downloads": "交付 · 资源下载",
  "Guidelines · Graphics": "指南 · 图形语言",
  "Guidelines · Icons": "指南 · 图标",
  "Guidelines · Logo": "指南 · 标志",
  "Guidelines · Motion": "指南 · 动效",
  "Guidelines · Web & UI": "指南 · 网站与组件",
}

const SECTION_TAGS: Record<string, string> = {
  "Campaign system": "投放体系",
  Messages: "信息",
  Sizes: "尺寸",
  Templates: "模板",
  "Animated banners": "动态横幅",
  "Do & Don't": "正误",
  "DESIGN.md": "DESIGN.md",
  Skill: "Skill",
  "Brand colours": "品牌色",
  Proportion: "比例",
  Scales: "色阶",
  Status: "状态",
  "Semantic tokens": "语义色",
  Contrast: "对比度",
  "Data colours": "数据色",
  Syntax: "代码配色",
  Anatomy: "结构",
  Principles: "原则",
  Palette: "色板",
  "Chart types": "图表类型",
  Benchmarks: "基准测试",
  Logo: "标志",
  "Code & agents": "代码与 agent",
  Fonts: "字体",
  "Terms of use": "使用条款",
  Model: "模型",
  "Stripe signature": "条带签名",
  "Shard matrix": "分片矩阵",
  Grid: "网格",
  Diagrams: "架构图",
  Imagery: "图像",
  Construction: "绘制",
  "Icon set": "图标集",
  Usage: "使用",
  Wordmark: "字标",
  Symbol: "符号",
  "Colour versions": "色彩版本",
  "Clear space & size": "安全区与尺寸",
  Lockups: "组合",
  Misuse: "误用",
  Name: "名称",
  Files: "文件",
  Easing: "缓动",
  Duration: "时长",
  "Brand moves": "品牌动作",
  "Micro-interactions": "微交互",
  Implementation: "实现",
  "Brand core": "品牌核心",
  Personality: "品牌性格",
  "Design principles": "设计原则",
  "Core standards": "核心规范",
  "Brand facts": "品牌事实",
  Structure: "结构",
  Resources: "资源",
  "Print production": "印刷生产",
  Stationery: "文具",
  Merchandise: "周边",
  Events: "活动",
  "Master grid": "母版网格",
  Layouts: "版式",
  "PowerPoint & Keynote": "PowerPoint 与 Keynote",
  Profiles: "资料",
  Posts: "帖子",
  "Writing for social": "社媒写作",
  Tiers: "层级",
  "Semantic colours": "语义色",
  Typography: "字体",
  "Space · motion": "间距与动效",
  Source: "源文件",
  Typefaces: "字体家族",
  Width: "宽度",
  "Type scale": "字号",
  "Chinese & mixed text": "中文与混排",
  "Numbers & units": "数字与单位",
  Hierarchy: "层级",
  Setup: "安装",
  "Logo sting": "标志片头",
  Frames: "帧",
  Specs: "规格",
  Voice: "口吻",
  "Tone by context": "场景语气",
  Terminology: "术语",
  "Writing rules": "写作规则",
  "Word list": "用词",
  Examples: "示例",
  "Foundations for UI": "界面基础",
  Components: "组件",
  "Page sections": "页面区块",
  Email: "邮件",
}

function localLabel(locale: Locale, text: ReactNode, map: Record<string, string>) {
  if (typeof text !== "string") return text
  const zh = map[text]
  if (!zh) throw new Error(`Missing locale label: ${text}`)
  return t(zh, text)
}

export function PageHeader({ path, label, title, subtitle, lede, meta }: { path: string; label: ReactNode; title: ReactNode; subtitle?: ReactNode; lede?: ReactNode; meta?: { k: ReactNode; v: ReactNode }[] }) {
  const locale = getLocale()
  const cjk = locale === "zh" || locale === "ja"
  return (
    <header className="grid gap-5 pt-2">
      <Eyebrow path={path}>{localLabel(locale, label, PAGE_LABELS)}</Eyebrow>
      <h1 className={cn("font-display text-[clamp(36px,5vw,64px)] leading-[1.08] font-extrabold tracking-[-0.02em] [font-stretch:125%]", cjk && "leading-[1.18] tracking-normal")}>
        {title}
        {subtitle && String(subtitle).toLowerCase() !== String(title).toLowerCase() && <span className="mt-3 block font-sans text-lg leading-normal font-normal tracking-normal text-muted-foreground [font-stretch:100%]">{subtitle}</span>}
      </h1>
      {lede && <div className="max-w-[62ch] text-[clamp(16px,1.4vw,18px)] leading-[1.7] text-subtle">{lede}</div>}
      {meta && (
        <div className="flex flex-wrap gap-x-7 gap-y-2 border-t border-border pt-4 font-mono text-xs text-muted-foreground">
          {meta.map((m, i) => (
            <span key={i}>
              {m.k} <b className="font-medium text-foreground">{m.v}</b>
            </span>
          ))}
        </div>
      )}
    </header>
  )
}

/** Section: heading on the left, lede on the right, specimens full width below. */
export function Section({ id, tag, title, lede, children, className }: { id?: string; tag: ReactNode; title: ReactNode; lede?: ReactNode; children?: ReactNode; className?: string }) {
  const locale = getLocale()
  const cjk = locale === "zh" || locale === "ja"
  return (
    <section id={id} tabIndex={id ? -1 : undefined} className={cn("grid scroll-mt-16 gap-7", className)}>
      <div className="grid gap-x-12 gap-y-4 border-t border-foreground pt-5 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <h2 className={cn("grid gap-2.5 font-display text-[clamp(28px,3.2vw,40px)] leading-[1.08] font-[750] tracking-[-0.01em] [font-stretch:112%]", cjk && "leading-[1.18] tracking-normal")}>
          <span className="font-mono text-[11px] leading-none font-medium tracking-[0.08em] text-faint uppercase [font-stretch:100%]">{localLabel(locale, tag, SECTION_TAGS)}</span>
          {id ? <a href={`#${id}`} className="group flex items-center gap-3 text-foreground">{title}<Icon name="webhook" className="size-4 shrink-0 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100" /></a> : title}
        </h2>
        {lede && <div className="grid gap-3 text-[17px] leading-[1.7] text-subtle">{lede}</div>}
      </div>
      {children}
    </section>
  )
}

export function Sub({ title, aside, children, className }: { title: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <div className={cn("grid gap-5", className)}>
      <div className="flex flex-wrap items-baseline justify-between gap-3 text-lg font-semibold tracking-[-0.005em]">
        <h3>{title}</h3>
        {aside && <small className="font-mono text-xs font-normal text-muted-foreground">{aside}</small>}
      </div>
      {children}
    </div>
  )
}

export function Prose({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn("grid max-w-[68ch] gap-[0.9em] text-subtle [&_li]:pl-1 [&_ol]:grid [&_ol]:list-decimal [&_ol]:gap-1.5 [&_ol]:pl-5 [&_strong]:font-semibold [&_strong]:text-foreground [&_ul]:grid [&_ul]:list-[square] [&_ul]:gap-1.5 [&_ul]:pl-5", className)}>{children}</div>
}

type Surface = "default" | "surface" | "stage" | "ink" | "blue" | "white" | "paper" | "oxide" | "checker"
const SURFACE: Record<Surface, string> = {
  default: "bg-background",
  surface: "bg-surface",
  stage: "bg-stage text-stage-foreground",
  ink: "bg-neutral-950 text-white",
  blue: "bg-blue-500 text-white",
  white: "bg-white text-neutral-950",
  paper: "bg-neutral-50 text-neutral-950",
  oxide: "bg-oxide-500 text-neutral-950",
  checker: "bg-checker",
}

/** Specimen frame with an optional caption bar. */
export function Spec({ children, caption, aside, on = "default", className, bodyClassName }: { children: ReactNode; caption?: ReactNode; aside?: ReactNode; on?: Surface; className?: string; bodyClassName?: string }) {
  return (
    <figure className={cn("m-0 grid min-w-0 border border-border bg-background", className)}>
      <div className={cn("relative grid min-h-40 place-items-center overflow-hidden p-[clamp(20px,3vw,40px)]", SURFACE[on], bodyClassName)}>{children}</div>
      {(caption || aside) && (
        <figcaption className="flex flex-wrap justify-between gap-x-4 gap-y-1 border-t border-border px-3.5 py-2.5 font-mono text-xs leading-normal text-muted-foreground [&_b]:font-medium [&_b]:text-foreground">
          <span>{caption}</span>
          {aside && <span>{aside}</span>}
        </figcaption>
      )}
    </figure>
  )
}

export function DoDont({ kind, children, caption, on = "default", bodyClassName }: { kind: "do" | "dont"; children: ReactNode; caption: ReactNode; on?: Surface; bodyClassName?: string }) {
  return (
    <figure className="m-0 grid min-w-0 border border-border">
      <div className={cn("relative grid min-h-44 place-items-center overflow-hidden p-[clamp(20px,3vw,36px)]", SURFACE[on], kind === "dont" && "strike-through", bodyClassName)}>{children}</div>
      <figcaption className="grid grid-cols-[auto_1fr] items-start gap-2.5 border-t border-border px-3.5 py-3 text-sm leading-normal text-subtle">
        <span className={cn("mt-1.5 size-2.5", kind === "do" ? "bg-green-500" : "bg-red-500")} aria-hidden="true" />
        <span>
          <b className="mr-1 font-semibold text-foreground">{kind === "do" ? t("正确", "Do") : t("错误", "Don't")}</b>
          {caption}
        </span>
      </figcaption>
    </figure>
  )
}

export function Note({ children, tone = "brand", className }: { children: ReactNode; tone?: "brand" | "parity"; className?: string }) {
  return (
    <div className={cn("grid grid-cols-[auto_1fr] gap-3.5 border border-border bg-surface px-4.5 py-4 text-[15px] leading-[1.65] text-subtle [&_b]:text-foreground", className)}>
      <span className={cn("mt-2 size-2.5", tone === "brand" ? "bg-brand" : "bg-parity")} aria-hidden="true" />
      <div>{children}</div>
    </div>
  )
}

export function Table({ head, rows, className, mono = [] }: { head: ReactNode[]; rows: ReactNode[][]; className?: string; mono?: number[] }) {
  return (
    <div className={cn("overflow-x-auto border border-border", className)}>
      <table className="w-full min-w-[600px] border-collapse text-sm leading-normal">
        <thead>
          <tr>
            {head.map((h, i) => (
              <th key={i} className="border-b border-border bg-surface px-4 py-3 text-left align-top font-mono text-[11px] font-medium tracking-[0.06em] whitespace-nowrap text-muted-foreground uppercase">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i} className="border-b border-border last:border-0">
              {r.map((c, j) => (
                <td key={j} className={cn("px-4 py-3 align-top text-subtle", j === 0 && "text-foreground", mono.includes(j) && "font-mono text-[13px] whitespace-nowrap md:whitespace-normal")}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function CardLink({ href, k, title, children, icon = "arrow-up-right", meta }: { href: string; k: string; title: ReactNode; children?: ReactNode; icon?: IconName; meta?: ReactNode }) {
  return (
    <Link href={href} className="group relative grid min-h-46 content-start gap-3.5 border border-border p-5.5 text-foreground transition-colors duration-(--duration-base) ease-standard hover:border-foreground hover:bg-surface">
      <span className="font-mono text-xs leading-none text-brand">{k}</span>
      <h3 className="text-xl font-semibold tracking-[-0.01em]">{title}</h3>
      {children && <p className="text-sm leading-relaxed text-muted-foreground">{children}</p>}
      {meta && <span className="mt-auto font-mono text-xs text-muted-foreground">{meta}</span>}
      <Icon name={icon} className="absolute top-4.5 right-4.5 size-4.5 text-faint transition-transform duration-(--duration-base) ease-emphasized group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-brand" />
    </Link>
  )
}

/** Previous / next links in nav order. */
export function PageFooter({ slug }: { slug: string }) {
  const locale = getLocale()
  const flat = NAV.flatMap((g) => g.items)
  const i = flat.findIndex((x) => x.slug === slug)
  const prev = i > 0 ? flat[i - 1] : null
  const next = i >= 0 && i < flat.length - 1 ? flat[i + 1] : null
  const name = (x: (typeof flat)[number]) => t(x.zh, x.en)
  const to = (x: (typeof flat)[number]) => (x.slug ? `/${locale}/${x.slug}/` : `/${locale}/`)
  return (
    <footer className="grid gap-6 border-t border-border pt-6">
      <div className="grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link href={to(prev)} className="group grid gap-1 border border-border p-4 transition-colors hover:border-foreground">
            <span className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">← {t("上一页", "Previous")}</span>
            <span className="font-semibold">{name(prev)}</span>
          </Link>
        ) : (
          <span />
        )}
        {next && (
          <Link href={to(next)} className="group grid gap-1 border border-border p-4 text-right transition-colors hover:border-foreground">
            <span className="font-mono text-[11px] tracking-[0.08em] text-muted-foreground uppercase">{t("下一页", "Next")} →</span>
            <span className="font-semibold">{name(next)}</span>
          </Link>
        )}
      </div>
      <div className="flex flex-wrap justify-between gap-4 font-mono text-xs leading-relaxed text-muted-foreground">
        <span>RustFS Design System v1.0 · 2026-10-14</span>
        <span>{t("RustFS 名称与标志为 RustFS 的注册商标或商标。", "RustFS and the RustFS logo are trademarks of RustFS.")}</span>
      </div>
    </footer>
  )
}
