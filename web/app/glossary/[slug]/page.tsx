import { TermPage, termMetadata, termParams } from '@/components/Glossary'

export const dynamicParams = false
export const generateStaticParams = termParams

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  return termMetadata('en', (await params).slug)
}

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  return <TermPage lang="en" slug={(await params).slug} />
}
