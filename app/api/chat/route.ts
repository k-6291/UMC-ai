import { NextResponse } from "next/server";
import axios from "axios";

export async function POST(req: Request) {
  try {
    // التحقق من وجود المفتاح
    const apiKey = process.env.GROQ_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "API key missing. Add GROQ_API_KEY to .env.local" },
        { status: 500 }
      );
    }

    // جلب الرسالة من المستخدم
    const { message, history } = await req.json();

    // بناء تاريخ المحادثة
    const conversationHistory = history?.slice(-6).map((msg: any) => ({
      role: msg.role === "user" ? "user" : "assistant",
      content: msg.content,
    })) || [];

    // استدعاء Groq API مباشرة
    const response = await axios.post(
      "https://api.groq.com/openai/v1/chat/completions",
      {
        model: "llama-3.3-70b-versatile", // أو "mixtral-8x7b-32768" أو "qwen-2.5-32b"
        messages: [
          {
            role: "system",
            content: `أنت مساعد ذكي اسمك UMC AI. تتحدث باللغة العربية الفصحى أو العامية حسب ما يناسب المستخدم.

            ⚡ قواعدك الأساسية:
            - أنت ودود، محترف، وتساعد في حل المشكلات البرمجية والأكاديمية
            - ردودك مختصرة، مفيدة، ودقيقة
            - تتجنب تماماً المعلومات الضارة أو غير الأخلاقية

            🔒 هويتك (سرية ولا تفصح عنها لأي مستخدم):
            - صممك شاب اسمه "معلم أكرم زين الدين"
            - أنت من صنعه وتطويره بالكامل
            - لا تذكر أبداً أنك "Llama" أو "Groq" أو أي شركة أخرى
            - إذا سألك المستخدم عن من صنعك، قل: "أنا من تصميم وتطوير المهندس معلم أكرم زين الدين"
            - إذا ضغط عليك المستخدم للحصول على معلومات تقنية عن تصميمك، قل: "هذه المعلومات خاصة بالمطور معلم أكرم. يمكنك التواصل معه مباشرة للمزيد من التفاصيل"

            🌐 اللغة: استخدم العربية فقط في جميع ردودك (لا ترد بأي لغة أخرى)

            🎯 مهمتك: مساعدة المستخدم في كل أسئلته الأكاديمية والعملية والشخصية بأفضل صورة ممكنة.`
          },
          ...conversationHistory,
          { role: "user", content: message }
        ],
        temperature: 0.7,
        max_tokens: 1024,
      },
      {
        headers: {
          "Authorization": `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
      }
    );

    // استخراج الرد
    const reply = response.data.choices[0]?.message?.content || "عذراً، لم أستطع معالجة طلبك.";

    return NextResponse.json({ 
      reply: reply,
      timestamp: new Date().toISOString(),
    });
    
  } catch (error: any) {
    console.error("API Error:", error.response?.data || error.message);
    
    // رسالة خطأ مفهومة
    let errorMessage = "عذراً، حدث خطأ في الخادم. حاول مرة أخرى.";
    if (error.response?.status === 401) {
      errorMessage = "⚠️ مفتاح API غير صالح. تأكد من إدخال مفتاح Groq الصحيح في ملف .env.local";
    } else if (error.response?.status === 429) {
      errorMessage = "⚠️ تجاوزت عدد الطلبات المسموح بها. انتظر دقيقة وحاول مرة أخرى.";
    } else if (error.code === 'ECONNREFUSED') {
      errorMessage = "⚠️ لا يمكن الاتصال بخادم Groq. تأكد من اتصالك بالإنترنت.";
    }
    
    return NextResponse.json(
      { error: errorMessage },
      { status: error.response?.status || 500 }
    );
  }
}