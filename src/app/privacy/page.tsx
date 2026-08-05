import fs from 'fs';
import path from 'path';
import { Metadata } from 'next';
import { parseMarkdownFile } from '@/lib/markdown';
import MarkdownDocLayout from '@/components/MarkdownDocLayout';

export const metadata: Metadata = {
  title: 'Privacy Policy | Modelstry',
  description: 'Learn how Modelstry protects your privacy, handles personal data, device permissions, and security.',
};

export default function PrivacyPage() {
  const filePath = path.join(process.cwd(), 'public', 'Modelstry-Privacy-Policy.md');
  const fileContent = fs.readFileSync(filePath, 'utf-8');
  const parsedDoc = parseMarkdownFile(fileContent);

  return (
    <MarkdownDocLayout
      doc={parsedDoc}
      subtitle="Comprehensive breakdown of what data Modelstry collects, how it is used, and how your privacy is protected."
      badge="Privacy & Security"
      iconType="privacy"
    />
  );
}
