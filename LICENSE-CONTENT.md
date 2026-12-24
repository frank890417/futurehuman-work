# 內容與插圖授權 / Content and illustration license

## 中文

下面三類以 [創用 CC 姓名標示 4.0 國際（CC BY 4.0）](https://creativecommons.org/licenses/by/4.0/deed.zh-hant) 授權：

- **文字與資料**：`content/` 資料夾裡的文字與整理過的資料（〈緣起〉、分析報告、職業描述、未來職業、工程師的未來圖譜、研究摘錄的中英文摘要）。
- **插圖**：`public/illustrations/` 與 `visual/illustration/` 裡的插圖、原圖、prompt 與插圖規範。插圖由 Google Gemini 生成，構想、prompt、挑選與後製是我們做的。我們就自己擁有的權利，以 CC BY 4.0 授權。
- **文件**：`README.md`、`CONTRIBUTING.md`、`ROADMAP.md`、`CLAUDE.md`、`refs/README.md`。

程式碼與設定檔另以 MIT 授權，資料夾清單見 `LICENSE`。網站名稱與識別（`public/favicon.svg`、`visual/identity/`）保留所有權利。

你可以自由分享、改作、商業使用，只要標示來源：

> futurehuman.work，吳哲宇與 Jenny，CC BY 4.0，https://futurehuman.work

並註明你改了什麼。

### 第三方資料

這個網站整理與改作了別人的資料，那些資料有各自的條款，使用時請一併遵守：

- **國際勞工組織（ILO）職業曝露資料**：百種職業的曝露程度改作自下面這份著作，原著作以 CC BY 4.0 授權。我們把 ILO 的曝露等級（Gradient 1 到 4、Minimal、Not Exposed）換算成「高、中、低、極低」四級，換算方式寫在每筆資料的 `exposure.detail` 欄位，並為每種職業另寫了中英文說明。
  - 原著作：Gmyrek, P., Berg, J., Kamiński, K., Konopczyński, F., Ładna, A., Nafradi, B., Rosłaniec, K., Troszyński, M. *Generative AI and Jobs: A Refined Global Index of Occupational Exposure*. ILO Working Paper 140. Geneva: International Labour Office, 2025. © ILO.
  - 依原授權要求附上的聲明：This is an adaptation of a copyrighted work of the International Labour Organization (ILO). This adaptation has not been prepared, reviewed or endorsed by the ILO and should not be considered an official ILO adaptation. The ILO disclaims all responsibility for its content and accuracy. Responsibility rests solely with the author(s) of the adaptation.
  - 本站沒有使用 ILO 的標誌，也不代表 ILO 認可本站。
- **微軟研究院 AI 適用度分數**：`content/atlas/occupations.json` 的 `exposure_alt` 欄位取自 [microsoft/working-with-ai](https://github.com/microsoft/working-with-ai)（CC BY 4.0）。出處：Tomlinson, K., Jaffe, S., Wang, W., Counts, S., Suri, S. *Working with AI: Measuring the Applicability of Generative AI to Occupations*. Microsoft Research, 2025。其中部分資料來自 O\*NET（CC BY 4.0，O\*NET® 為美國勞工部的商標）。
- **O\*NET 相關職業**：`content/atlas/occupations.json` 的 `paths` 裡，標成「能力相近」的路參考 [O\*NET OnLine](https://www.onetonline.org/) 的相關職業（美國勞工部就業與培訓局，[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）。O\*NET® 是美國勞工部就業與培訓局的商標。我們自己對應職業、挑選並改寫說明，該局沒有核可、背書或測試這些改動。
- **美國勞工統計局（BLS）就業人數**：OEWS 2025 年 5 月資料，屬美國政府公共領域資料。
- **研究摘錄**：分析報告與研究摘錄裡的數字與短句引自各篇研究，版權屬原作者與出版者，每一筆都附出處。我們的授權只涵蓋我們自己寫的摘要文字，不涵蓋被引用的原文。
- **公司 logo**：職缺版上的公司 logo（`public/logos/`）取自各公司官網宣告的圖示，是各公司的商標，只用來標示是哪一家公司的職缺。它們不在 CC BY 4.0 或 MIT 授權範圍內，也不代表那些公司與本站有任何關係或認可。公司若不希望出現，開一個「更正或補來源」的 Issue，或寫信到 hello@futurehuman.work，我們會移除。
- **〈緣起〉裡的引句**：出自吳哲宇與 Jenny 2026 年 11 月 23 日的對談錄音，錄音本身沒有公開，也不在這份授權裡。

## English

Three kinds of material are licensed under [Creative Commons Attribution 4.0 International (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/):

- **Text and data**: the texts and curated data in the `content/` directory (the origin essay, the report, occupation descriptions, future jobs, the engineer future map, and the bilingual summaries of research findings).
- **Illustrations**: the illustrations, source images, prompts and illustration specification in `public/illustrations/` and `visual/illustration/`. They were generated with Google Gemini from our ideas and prompts, then selected and edited by us. We license whatever rights we hold in them under CC BY 4.0.
- **Documentation**: `README.md`, `CONTRIBUTING.md`, `ROADMAP.md`, `CLAUDE.md` and `refs/README.md`.

The source code and configuration files are licensed separately under MIT; `LICENSE` lists the folders. The site's name and visual identity (`public/favicon.svg`, `visual/identity/`) are all rights reserved.

You may share, adapt and use them commercially, as long as you credit:

> futurehuman.work, Che-Yu Wu and Jenny, CC BY 4.0, https://futurehuman.work

and indicate what you changed.

### Third-party material

This site curates and adapts other people's data, which come with their own terms:

- **ILO occupational exposure data**: the exposure levels in "100 jobs" are adapted from the work below, licensed under CC BY 4.0. We converted the ILO's gradients (Gradient 1 to 4, Minimal, Not Exposed) into four levels (high, medium, low, minimal), documented in each entry's `exposure.detail` field, and wrote our own Chinese and English descriptions for each occupation.
  - Original work: Gmyrek, P., Berg, J., Kamiński, K., Konopczyński, F., Ładna, A., Nafradi, B., Rosłaniec, K., Troszyński, M. *Generative AI and Jobs: A Refined Global Index of Occupational Exposure*. ILO Working Paper 140. Geneva: International Labour Office, 2025. © ILO.
  - Required notice: This is an adaptation of a copyrighted work of the International Labour Organization (ILO). This adaptation has not been prepared, reviewed or endorsed by the ILO and should not be considered an official ILO adaptation. The ILO disclaims all responsibility for its content and accuracy. Responsibility rests solely with the author(s) of the adaptation.
  - This site does not use the ILO's emblem, name or logo to suggest endorsement.
- **Microsoft Research AI applicability scores**: the `exposure_alt` field in `content/atlas/occupations.json` comes from [microsoft/working-with-ai](https://github.com/microsoft/working-with-ai) (CC BY 4.0). Cite: Tomlinson, K., Jaffe, S., Wang, W., Counts, S., Suri, S. *Working with AI: Measuring the Applicability of Generative AI to Occupations*. Microsoft Research, 2025. Parts of that data derive from O\*NET (CC BY 4.0; O\*NET® is a trademark of USDOL/ETA).
- **O\*NET related occupations**: in `content/atlas/occupations.json`, `paths` marked `similar` draw on related occupations in [O\*NET OnLine](https://www.onetonline.org/) by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), used under the [CC BY 4.0 license](https://creativecommons.org/licenses/by/4.0/). O\*NET® is a trademark of USDOL/ETA. We matched the occupations, chose among them and wrote our own descriptions. USDOL/ETA has not approved, endorsed, or tested these modifications.
- **US Bureau of Labor Statistics employment figures**: OEWS May 2025 data, in the US public domain.
- **Research findings**: figures and short quotations in the report and findings come from the cited studies, whose copyright stays with their authors and publishers. Each one links its source. Our license covers only the summaries we wrote, not the quoted originals.
- **Company logos**: the logos on the openings page (`public/logos/`) come from each company's own site icon. They are trademarks of their owners, used only to identify whose posting it is. They are not covered by CC BY 4.0 or MIT and do not imply any affiliation with or endorsement of this site. A company that prefers not to appear can open a "Correction or source" issue or write to hello@futurehuman.work, and we will remove it.
- **Quotations in the origin essay** come from an unpublished recording of a conversation between Che-Yu Wu and Jenny on 23 November 2026. The recording itself is not published and not covered by this license.
