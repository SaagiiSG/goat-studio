# GOAT Studio

Уран бот таны клипийг GOAT-ийн 15 загвараар эдитлүүлж, анимэйшн хийлгэдэг өрөө. Ажлыг таны өөрийн Claude
аккаунт дээрх cloud session хийнэ. Таны компьютер асаалттай байх шаардлагагүй.

```
Та → Уран (Grok) → GOAT Studio (Claude, cloud) → видео → Уран → Та
```

1. Та Уран-д клипийнхээ линк, хэлсэн үгээ, ямар загвар хүсэж байгаагаа хэлнэ.
2. Уран ажлыг энэ repo-ийн routine руу илгээж, ажиллаж байгаа линкийг танд өгнө.
3. Claude клипийг татаж, загварын skill-ээр эдитлэж, видеог `renders` branch дээр хадгална.
4. Дуусахаар Уран танд видеоны линкийг илгээнэ.

## Тохиргоо (setup call дээр хамт хийнэ)

Хэрэгтэй: Claude Pro эсвэл Max, GitHub аккаунт, Grok Bot дээрх Уран.

1. **Repo.** Энэ хуудасны дээд талын **Use this template** → **Create a new repository** → **Private**.
2. **Claude ↔ GitHub.** claude.ai/code дээр GitHub-аа холбож, Claude GitHub App-ийг шинэ repo дээрээ суулгана.
3. **Уран дээр routine.** Grok дээр Уран → шинэ routine **GOAT Studio**, trigger нь **webhook**. Заавар нь
   `grok/uran.md` дотор. Webhook URL болон key-г хуулж авна.
4. **Cloud environment.** claude.ai/code → environment → **New**:
   - Name: `GOAT Studio`
   - Network access: **Full**
   - Setup script: `SETUP_SCRIPT.sh` доторх бүх мөр
   - Environment variables:
     ```
     URAN_WEBHOOK_URL=<3-р алхмын URL>
     URAN_WEBHOOK_KEY=<3-р алхмын key>
     BASH_DEFAULT_TIMEOUT_MS=600000
     BASH_MAX_TIMEOUT_MS=1800000
     ```
5. **Routine.** claude.ai/code/routines → **New routine**: энэ repo, `GOAT Studio` environment, prompt нь
   `ROUTINE_PROMPT.md`-ийн зураасны доорх текст. Trigger → **API** → Fire URL болон token-ийг хуулна. Token-ийг
   ганц л удаа харуулдаг тул шууд хадгална.
6. **Уран-д skill.** `grok/goat-studio/` skill-ийг Grok-д нэмээд, Уран-д "GOAT Studio-гоо тохируул" гэж хэлж Fire
   URL, token-оо өгнө. `grok/uran.md`-ийн 1-р хэсгийг Уран-ы заавар дээр нэмнэ.
7. **Туршилт.** Routine дээр **Run now** дарна. Claude туршилтын анимэйшн хийж, Уран танд линк илгээх ёстой.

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
| `.claude/skills/` | 15 видео загвар + анимэйшн |
| `tools/deliver.sh` | Видеог `renders` branch руу хийж линкийг нь гаргана |
| `tools/notify.sh` | Уран-д дууслаа гэж мэдэгдэнэ |
| `tools/sync-skills.sh` | Загваруудыг шинэ хувилбараар нь шинэчилнэ |
| `grok/` | Уран-д нэмэх skill, заавар, routine |
