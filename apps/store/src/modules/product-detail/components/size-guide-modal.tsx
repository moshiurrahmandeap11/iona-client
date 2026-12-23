"use client";

import { useLocale } from "@iona/auth";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@iona/ui";

export function SizeGuideContent() {
  const { locale } = useLocale();

  return (
    <Tabs defaultValue="borka" className="w-full">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="borka">
          {locale === "bn" ? "বোরকা ও আবায়া" : "Borka & Abaya"}
        </TabsTrigger>
        <TabsTrigger value="churi">
          {locale === "bn" ? "কাচের চুড়ি" : "Glass Bangles"}
        </TabsTrigger>
      </TabsList>

      <TabsContent value="borka" className="mt-4 space-y-3">
        <p className="text-xs text-[#6F655E]">
          {locale === "bn"
            ? "বোরকার লম্বা (Length) ইঞ্চিতে মাপা হয়। কাঁধ থেকে পায়ের গোড়ালি পর্যন্ত মাপ নিন।"
            : "Lengths are measured in inches from the top of the shoulder down to the ankle."}
        </p>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{locale === "bn" ? "সাইজ" : "Size"}</TableHead>
              <TableHead>{locale === "bn" ? "লম্বা (ইঞ্চি)" : "Length (in)"}</TableHead>
              <TableHead>{locale === "bn" ? "বডি / বুক" : "Chest (in)"}</TableHead>
              <TableHead>{locale === "bn" ? "উচ্চতা (প্রায়)" : "Height Guide"}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[
              ["50", "50\"", "40–42\"", "4'10\" – 5'0\""],
              ["52", "52\"", "42–44\"", "5'0\" – 5'2\""],
              ["54", "54\"", "44–46\"", "5'2\" – 5'4\""],
              ["56", "56\"", "46–48\"", "5'4\" – 5'6\""],
              ["58", "58\"", "48–50\"", "5'6\" – 5'8\""],
            ].map(([size, len, chest, height]) => (
              <TableRow key={size}>
                <TableCell className="font-semibold tabular-nums">{size}</TableCell>
                <TableCell className="tabular-nums">{len}</TableCell>
                <TableCell className="tabular-nums">{chest}</TableCell>
                <TableCell className="tabular-nums">{height}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TabsContent>

      <TabsContent value="churi" className="mt-4 space-y-3">
        <p className="text-xs text-[#6F655E]">
          {locale === "bn"
            ? "আপনার হাতের একটি পুরনো চুড়ির ভেতরের ব্যাস (Inner Diameter) স্কেলে মেপে সঠিক সাইজ বেছে নিন।"
            : "Measure the inner diameter of an existing bangle that fits comfortably."}
        </p>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{locale === "bn" ? "চুড়ির সাইজ" : "Bangle Size"}</TableHead>
              <TableHead>{locale === "bn" ? "ব্যাস (ইঞ্চি)" : "Diameter (in)"}</TableHead>
              <TableHead>{locale === "bn" ? "ব্যাস (সেমি)" : "Diameter (cm)"}</TableHead>
              <TableHead>{locale === "bn" ? "মন্তব্য" : "Fit Note"}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {[
              ["2.2", "2.12\"", "5.4 cm", locale === "bn" ? "খুব ছোট / স্লিম" : "Extra small"],
              ["2.4", "2.25\"", "5.7 cm", locale === "bn" ? "ছোট" : "Small"],
              ["2.6", "2.37\"", "6.0 cm", locale === "bn" ? "মাঝারি (সবচেয়ে সাধারণ)" : "Medium (most common)"],
              ["2.8", "2.50\"", "6.4 cm", locale === "bn" ? "বড়" : "Large"],
            ].map(([size, inch, cm, note]) => (
              <TableRow key={size}>
                <TableCell className="font-semibold tabular-nums">{size}</TableCell>
                <TableCell className="tabular-nums">{inch}</TableCell>
                <TableCell className="tabular-nums">{cm}</TableCell>
                <TableCell>{note}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TabsContent>
    </Tabs>
  );
}

export function SizeGuideModal({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (next: boolean) => void;
}) {
  const { locale } = useLocale();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-serif text-xl">
            {locale === "bn" ? "সাইজ গাইড" : "Size Guide"}
          </DialogTitle>
          <DialogDescription>
            {locale === "bn"
              ? "বোরকা এবং কাচের চুড়ির সঠিক মাপ জেনে অর্ডার করুন।"
              : "Find your ideal fit for borka lengths and glass bangles."}
          </DialogDescription>
        </DialogHeader>
        <SizeGuideContent />
      </DialogContent>
    </Dialog>
  );
}
