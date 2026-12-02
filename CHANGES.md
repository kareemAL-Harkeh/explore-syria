# Explore Syria — الإصلاحات

طريقة التطبيق: فك الضغط **فوق جذر الريبو** (المجلد اللي فيه `Interactive-Map-Explorer-main` و`.git`) واختر "استبدال".
كل ملف بالـ zip موجود بنفس مساره الحقيقي. بعدها احذف الملفات المذكورة بـ DELETE-THESE-FILES.txt.

## بعد التطبيق (إجراءات يدوية ضرورية)
1. غيّر كلمة سر قاعدة البيانات (القديمة صارت عامة بتاريخ git).
2. `dotnet user-secrets set "ConnectionStrings:Default" "..."` من مجلد Explorer.Api (انظر README.md).
3. بالقاعدة الموجودة: غيّر كلمة سر الحساب admin@interactive-map.local أو احذفه، وأنشئ أدمن بـ AdminSeed__Email / AdminSeed__Password.
4. `cd frontend && npm ci && npm test && npm run build:client`
5. (اختياري) نظّف تاريخ git من الأسرار القديمة بـ git filter-repo أو BFG، أو أنشئ ريبو جديد.
