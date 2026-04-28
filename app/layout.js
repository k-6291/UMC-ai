import { Cairo } from "next/font/google";
import "./globals.css";

// إعداد خط عربي جميل (Cairo) ليدعم المشروع بالكامل
const cairo = Cairo({ subsets: ["arabic"] });

export const metadata = {
  title: "مساعد الجامعة الذكي",
  description: "تجربة تفاعلية للذكاء الاصطناعي",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ar" dir="rtl">
      <body className={cairo.className}>{children}</body>
    </html>
  );
}