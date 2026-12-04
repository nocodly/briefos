import { IndexPage, indexMetadata } from '@/components/Glossary'

export const metadata = indexMetadata('en')

export default function Page() {
  return <IndexPage lang="en" />
}
