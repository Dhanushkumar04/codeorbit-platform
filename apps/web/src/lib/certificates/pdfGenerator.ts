import { CertificateRecord } from '@codeorbit/shared';
import { buildVerificationMatrix } from './qrMatrix';

/**
 * Escapes text for PDF literal strings `( ... )` using safe ASCII characters.
 */
function escapePdfText(input: string): string {
  const ascii = input.replace(/[^\x20-\x7E]/g, '?');
  return ascii
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function formatIsoDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toISOString().slice(0, 10);
}

/**
 * Generates a standards-compliant A4 Landscape (842 x 595 pt) PDF certificate
 * with CodeOrbit branding, recipient details, and an embedded vector QR matrix.
 */
export function generateCertificatePdf(cert: CertificateRecord): Buffer {
  const width = 842;
  const height = 595;

  const typeLabel =
    cert.certificateType === 'COURSE_COMPLETION'
      ? 'COURSE COMPLETION CERTIFICATE'
      : cert.certificateType === 'PATH_COMPLETION'
      ? 'LEARNING PATH COMPLETION CERTIFICATE'
      : cert.certificateType === 'PROJECT_COMPLETION'
      ? 'GUIDED PROJECT COMPLETION CERTIFICATE'
      : 'ASSESSMENT ACHIEVEMENT CERTIFICATE';

  const qr = buildVerificationMatrix(cert.verificationUrl);
  const qrModuleSize = 3;
  const qrOriginX = 685;
  const qrOriginY = 72;

  const commands: string[] = [];

  // Background fill (warm off-white)
  commands.push('0.98 0.985 0.995 rg');
  commands.push(`0 0 ${width} ${height} re f`);

  // Outer indigo border
  commands.push('0.25 0.28 0.78 RG');
  commands.push('3 w');
  commands.push(`24 24 ${width - 48} ${height - 48} re S`);

  // Inner subtle border
  commands.push('0.65 0.68 0.85 RG');
  commands.push('1 w');
  commands.push(`34 34 ${width - 68} ${height - 68} re S`);

  // Top accent bar
  commands.push('0.25 0.28 0.78 rg');
  commands.push(`34 ${height - 76} ${width - 68} 42 re f`);

  // Brand title in accent bar
  commands.push('BT');
  commands.push('/F2 18 Tf');
  commands.push('1 1 1 rg');
  commands.push(`56 ${height - 62} Td`);
  commands.push('(CODEORBIT) Tj');
  commands.push('ET');

  commands.push('BT');
  commands.push('/F1 10 Tf');
  commands.push('0.88 0.90 1.0 rg');
  commands.push(`610 ${height - 60} Td`);
  commands.push('(INDEPENDENT PROGRAMMING PLATFORM) Tj');
  commands.push('ET');

  // Certificate Type Heading
  commands.push('BT');
  commands.push('/F2 12 Tf');
  commands.push('0.25 0.28 0.78 rg');
  commands.push('64 465 Td');
  commands.push(`(${escapePdfText(typeLabel)}) Tj`);
  commands.push('ET');

  // Presented to label
  commands.push('BT');
  commands.push('/F1 12 Tf');
  commands.push('0.35 0.38 0.45 rg');
  commands.push('64 422 Td');
  commands.push('(This certifies that) Tj');
  commands.push('ET');

  // Recipient Display Name
  commands.push('BT');
  commands.push('/F2 30 Tf');
  commands.push('0.08 0.10 0.16 rg');
  commands.push('64 378 Td');
  commands.push(`(${escapePdfText(cert.recipientDisplayName)}) Tj`);
  commands.push('ET');

  // Divider under name
  commands.push('0.80 0.82 0.88 RG');
  commands.push('1 w');
  commands.push('64 362 m 560 362 l S');

  // Achievement description
  commands.push('BT');
  commands.push('/F1 12 Tf');
  commands.push('0.35 0.38 0.45 rg');
  commands.push('64 332 Td');
  commands.push('(has successfully satisfied all completion requirements for) Tj');
  commands.push('ET');

  // Achievement / Course Title
  commands.push('BT');
  commands.push('/F2 22 Tf');
  commands.push('0.12 0.16 0.30 rg');
  commands.push('64 295 Td');
  commands.push(`(${escapePdfText(cert.title)}) Tj`);
  commands.push('ET');

  // Metadata rows
  commands.push('BT');
  commands.push('/F1 10 Tf');
  commands.push('0.30 0.34 0.42 rg');
  commands.push('64 210 Td');
  commands.push(
    `(Completion Date: ${escapePdfText(formatIsoDate(cert.completionDate))}) Tj`
  );
  commands.push('0 -18 Td');
  commands.push(
    `(Issue Date: ${escapePdfText(formatIsoDate(cert.issuedAt))}) Tj`
  );
  commands.push('0 -18 Td');
  commands.push(`(Certificate ID: ${escapePdfText(cert.id)}) Tj`);
  commands.push('0 -18 Td');
  commands.push(
    `(Verification Code: ${escapePdfText(cert.verificationCode)}) Tj`
  );
  commands.push('ET');

  // Issuer signature-style block
  commands.push('0.25 0.28 0.78 RG');
  commands.push('1 w');
  commands.push('64 98 m 290 98 l S');

  commands.push('BT');
  commands.push('/F2 11 Tf');
  commands.push('0.12 0.16 0.30 rg');
  commands.push('64 82 Td');
  commands.push('(CodeOrbit Learning Platform) Tj');
  commands.push('ET');

  commands.push('BT');
  commands.push('/F1 8 Tf');
  commands.push('0.45 0.48 0.55 rg');
  commands.push('64 56 Td');
  commands.push(
    '(Issued by CodeOrbit. Represents platform activity completion, not accredited academic credit.) Tj'
  );
  commands.push('ET');

  // Verification URL caption above QR
  commands.push('BT');
  commands.push('/F1 8 Tf');
  commands.push('0.35 0.38 0.45 rg');
  commands.push(`${qrOriginX - 40} ${qrOriginY + qr.length * qrModuleSize + 10} Td`);
  commands.push('(Scan or visit to verify:) Tj');
  commands.push('ET');

  commands.push('BT');
  commands.push('/F1 7 Tf');
  commands.push('0.25 0.28 0.78 rg');
  commands.push(`${qrOriginX - 80} ${qrOriginY - 14} Td`);
  commands.push(`(${escapePdfText(cert.verificationUrl)}) Tj`);
  commands.push('ET');

  // Draw QR matrix squares
  commands.push('0.08 0.10 0.16 rg');
  for (let r = 0; r < qr.length; r += 1) {
    for (let c = 0; c < qr[r].length; c += 1) {
      if (!qr[r][c]) continue;
      const x = qrOriginX + c * qrModuleSize;
      const y = qrOriginY + (qr.length - 1 - r) * qrModuleSize;
      commands.push(`${x} ${y} ${qrModuleSize} ${qrModuleSize} re f`);
    }
  }

  const streamContent = commands.join('\n');
  const streamByteLen = Buffer.byteLength(streamContent, 'utf8');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${width} ${height}] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n`,
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
    `6 0 obj\n<< /Length ${streamByteLen} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
  ];

  const header = '%PDF-1.4\n';
  const offsets: number[] = [0];
  let body = '';
  let currentOffset = Buffer.byteLength(header, 'utf8');

  for (const obj of objects) {
    offsets.push(currentOffset);
    body += obj;
    currentOffset += Buffer.byteLength(obj, 'utf8');
  }

  const xrefOffset = currentOffset;
  let xref = `xref\n0 ${objects.length + 1}\n`;
  xref += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i += 1) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;

  return Buffer.from(header + body + xref + trailer, 'utf8');
}
