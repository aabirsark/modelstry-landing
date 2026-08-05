import fs from 'fs';
import path from 'path';
import { Metadata } from 'next';
import { parseMarkdownFile } from '@/lib/markdown';
import MarkdownDocLayout from '@/components/MarkdownDocLayout';

export const metadata: Metadata = {
  title: 'Help & Support | Modelstry',
  description: 'Find answers to common questions about accounts, subscriptions, safety, and using Modelstry.',
};

export default function SupportPage() {
  const filePath = path.join(process.cwd(), 'public', 'Modelstry-Support.md');
  const fileContent = fs.readFileSync(filePath, 'utf-8');
  const parsedDoc = parseMarkdownFile(fileContent);

  return (
    <MarkdownDocLayout
      doc={parsedDoc}
      subtitle="Find quick answers, account guides, subscription instructions, and safety information."
      badge="Help & Knowledge Base"
      iconType="support"
    />
  );
}
