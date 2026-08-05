import fs from 'fs';
import path from 'path';
import { Metadata } from 'next';
import { parseMarkdownFile } from '@/lib/markdown';
import MarkdownDocLayout from '@/components/MarkdownDocLayout';

export const metadata: Metadata = {
  title: 'Terms of Use | Modelstry',
  description: 'Read the terms and conditions governing your access and use of the Modelstry platform and services.',
};

export default function TermsPage() {
  const filePath = path.join(process.cwd(), 'public', 'Modelstry-Terms-of-Use.md');
  const fileContent = fs.readFileSync(filePath, 'utf-8');
  const parsedDoc = parseMarkdownFile(fileContent);

  return (
    <MarkdownDocLayout
      doc={parsedDoc}
      subtitle="Terms, conditions, subscription rules, and community guidelines for using Modelstry."
      badge="Legal Agreement"
      iconType="terms"
    />
  );
}
