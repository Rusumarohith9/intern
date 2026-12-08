package com.internow.api.service;

import com.internow.api.entity.ContentItem;
import org.springframework.stereotype.Service;

import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.util.ArrayList;
import java.util.List;

@Service
public class PdfGeneratorService {

    public byte[] generateResearchPdf(ContentItem item) {
        List<String> lines = new ArrayList<>();
        lines.add("INTERNOW RESEARCH SERIES");
        lines.add("==================================================");
        lines.addAll(wrap(item.getTitle(), 74));
        lines.add("");
        lines.add("Author: " + safe(item.getAuthor()));
        lines.add("Published: " + safe(item.getPublishedDate()));
        lines.add("Category: " + safe(item.getCategory()));
        lines.add("--------------------------------------------------");
        lines.add("ABSTRACT");
        lines.addAll(wrap(safe(item.getAbstractOrBody()), 82));
        lines.add("");
        lines.add("REFERENCES");
        for (String ref : safe(item.getReferencesText()).split("\\r?\\n")) {
            lines.addAll(wrap(ref, 82));
        }

        StringBuilder stream = new StringBuilder();
        stream.append("BT\n/F1 11 Tf\n50 760 Td\n15 TL\n");
        int count = 0;
        for (String line : lines) {
            if (count++ > 44) break;
            String escaped = line
                    .replace("\\", "\\\\")
                    .replace("(", "\\(")
                    .replace(")", "\\)")
                    .replaceAll("[^\\x20-\\x7E]", " ");
            stream.append("(").append(escaped).append(") Tj T*\n");
        }
        stream.append("ET");
        byte[] streamBytes = stream.toString().getBytes(StandardCharsets.ISO_8859_1);

        ByteArrayOutputStream out = new ByteArrayOutputStream();
        List<Integer> offsets = new ArrayList<>();
        writeStr(out, "%PDF-1.4\n");

        offsets.add(out.size());
        writeStr(out, "1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n");

        offsets.add(out.size());
        writeStr(out, "2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n");

        offsets.add(out.size());
        writeStr(out, "3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>\nendobj\n");

        offsets.add(out.size());
        writeStr(out, "4 0 obj\n<< /Length " + streamBytes.length + " >>\nstream\n");
        out.writeBytes(streamBytes);
        writeStr(out, "\nendstream\nendobj\n");

        offsets.add(out.size());
        writeStr(out, "5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n");

        int xrefOffset = out.size();
        writeStr(out, "xref\n0 6\n0000000000 65535 f \n");
        for (Integer off : offsets) {
            writeStr(out, String.format("%010d 00000 n \n", off));
        }
        writeStr(out, "trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n" + xrefOffset + "\n%%EOF");
        return out.toByteArray();
    }

    private String safe(String s) {
        return s == null ? "" : s;
    }

    private List<String> wrap(String text, int maxLen) {
        List<String> result = new ArrayList<>();
        if (text == null || text.isBlank()) return result;
        String[] words = text.split("\\s+");
        StringBuilder current = new StringBuilder();
        for (String w : words) {
            if (current.length() + w.length() + 1 > maxLen) {
                result.add(current.toString());
                current = new StringBuilder(w);
            } else {
                if (!current.isEmpty()) current.append(" ");
                current.append(w);
            }
        }
        if (!current.isEmpty()) result.add(current.toString());
        return result;
    }

    private void writeStr(ByteArrayOutputStream out, String s) {
        out.writeBytes(s.getBytes(StandardCharsets.ISO_8859_1));
    }
}
