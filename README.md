# GOAT Studio

GOAT Creator бот таны клипийг GOAT-ийн 15 загвараар эдитлүүлж, анимэйшн хийлгэдэг өрөө. Ажлыг таны өөрийн Claude
аккаунт дээрх cloud session хийнэ. Таны компьютер асаалттай байх шаардлагагүй.

```
Та → GOAT Creator (Grok) → GOAT Studio (Claude, cloud) → видео → GOAT Creator → Та
```

1. Та GOAT Creator-т клипийнхээ линк, хэлсэн үгээ, ямар загвар хүсэж байгаагаа хэлнэ.
2. GOAT Creator ажлыг энэ repo-ийн routine руу илгээж, ажиллаж байгаа линкийг танд өгнө.
3. Claude клипийг татаж, загварын skill-ээр эдитлэж, видеог `renders` branch дээр хадгална.
4. Дуусахаар GOAT Creator танд видеоны линкийг илгээнэ.

## Тохиргоо (setup call дээр хамт хийнэ)

Хэрэгтэй: Claude Pro эсвэл Max, GitHub аккаунт, Grok Bot дээрх GOAT Creator.

1. **Repo.** Энэ хуудасны дээд талын **Use this template** → **Create a new repository** → **Private**.
2. **Claude ↔ GitHub.** claude.ai/code дээр GitHub-аа холбож, Claude GitHub App-ийг шинэ repo дээрээ суулгана.
3. **GOAT Creator дээр routine.** GOAT Creator-т яг үүнийг илгээнэ:
   ```
   «GOAT Studio» нэртэй шинэ routine үүсгэ, trigger нь webhook. Зааврыг нь энэ файлын 2-р хэсгээс ав:
   https://raw.githubusercontent.com/SaagiiSG/goat-studio/main/grok/goat-creator.md
   Үүсгээд webhook URL болон key-г надад илгээ.
   ```
   Бот URL, key хоёрыг илгээнэ. 4-р алхамд хэрэгтэй тул хуулж авна. Бот зөвхөн "хадгаллаа" гээд URL өгөхгүй бол
   routine үүсээгүй байна: дахин илгээнэ.
4. **Cloud environment.** claude.ai/code → environment → **New**:
   - Name: `GOAT Studio`
   - Network access: **Full**
   - Setup script: `SETUP_SCRIPT.sh` доторх бүх мөр
   - Environment variables:
     ```
     CREATOR_WEBHOOK_URL=<3-р алхмын URL>
     CREATOR_WEBHOOK_KEY=<3-р алхмын key>
     BASH_DEFAULT_TIMEOUT_MS=600000
     BASH_MAX_TIMEOUT_MS=1800000
     ```
5. **Routine.** claude.ai/code/routines → **New routine**: энэ repo, `GOAT Studio` environment, prompt нь
   `ROUTINE_PROMPT.md`-ийн зураасны доорх текст. Trigger → **API** → Fire URL болон token-ийг хуулна. Token-ийг
   ганц л удаа харуулдаг тул шууд хадгална. **Connectors-ийг бүгдийг нь хасна** (Gmail, Drive гэх мэт): Claude
   тэдгээрийг routine-д автоматаар нэмдэг, харин studio-д хэрэггүй бөгөөд гаднаас ирсэн хүсэлт тэдгээрт хүрэх ёсгүй.
6. **GOAT Creator-ын заавар.** `grok/goat-creator.md`-ийн 1-р хэсгийг GOAT Creator-ын Instructions-д бүтнээр нь
   тавина. Skill нэмэх хэрэггүй: GOAT Creator skill-ээ энэ repo-оос уншина. Дараа нь GOAT Creator-т үүнийг илгээнэ:
   ```
   GOAT Studio-гоо тохируул.
   Fire URL: <5-р алхмын URL>
   Token: <5-р алхмын token>
   ```
7. **Туршилт, хоёр удаа.**
   - Routine дээр **Run now** дарна. Claude туршилтын анимэйшн хийгээд GOAT Creator танд линк илгээх ёстой. Ингэж
     Claude → GOAT Creator зам шалгагдана.
   - GOAT Creator-т бичнэ: `Туршилтын анимэйшн хийлгээд өг: Wireframe, дуугүй, "GOAT Studio ажиллаж байна" гэсэн нэг
     мөр.` GOAT Creator ажиллаж байгаа линк өгөөд, хэдэн минутын дараа видеог илгээх ёстой. Ингэж GOAT Creator →
     Claude зам шалгагдана. Линк ирэхгүй бол Fire URL, token буруу хуулагдсан байх магадлалтай.

## Анхаарах зүйл

- Ажил бүр таны Claude-ийн хэрэглээнээс (usage) хасагдана. Нэг цагт routine-ийг API-аар 30 хүртэл удаа дуудаж болно.
- Клипийн линк "Anyone with the link" байх ёстой. Grok чатад илгээсэн файл studio-д хүрэхгүй.
- Видео GitHub дээр хадгалагдана, 100 MB-аас бага байх ёстой. Богино reel-д хангалттай.
- Шинэ хувилбар гарвал: `sh tools/sync-skills.sh`, дараа нь commit.

## Файлууд

| Файл | Юу вэ |
|---|---|
| `CLAUDE.md` | Cloud session-д өгөх ажлын дүрэм |
| `ROUTINE_PROMPT.md` | Routine-ийн prompt |
| `SETUP_SCRIPT.sh` | Environment-ийн setup script (ffmpeg гэх мэт) |
| `.claude/skills/` | 15 видео загвар, анимэйшн, HyperFrames (загваруудад байхгүй стиль, жишээ reel-ээр эдитлэх) |
| `tools/deliver.sh` | Видеог `renders` branch руу хийж линкийг нь гаргана |
| `tools/notify.sh` | GOAT Creator-т дууслаа гэж мэдэгдэнэ |
| `tools/sync-skills.sh` | Загваруудыг шинэ хувилбараар нь шинэчилнэ |
| `grok/` | GOAT Creator-т нэмэх skill, заавар, routine |
