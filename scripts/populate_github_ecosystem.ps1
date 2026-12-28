# One-command automation script to populate GitHub Milestones, Issues, Wiki & Project
# Prerequisite: winget install GitHub.cli; gh auth login (and create 1st blank page in Settings/Wiki)
$ErrorActionPreference = "Stop"
$Repo = "jnokhoaktd/Nexus-Engine"

Write-Host "1. Creating NCKH HUB Labels..." -ForegroundColor Cyan
$labels = @(
  @{ name="quant-core"; color="C9A96E"; desc="Pure-Python Equations 1-4 & NNLS" },
  @{ name="absa-4bit"; color="2EBD85"; desc="Local 4-bit Ollama GGUF & Vietnamese Teencode ABSA" },
  @{ name="explorable-math"; color="D49B4B"; desc="Explorable Explanations 5-Lesson Interactive Lab" },
  @{ name="qa-qc"; color="E05252"; desc="6-Point Pre-Export Gate & Law 91/2025/QH15 Privacy" },
  @{ name="nckh-hub"; color="1D76DB"; desc="HUB Scientific Research Hypotheses H1/H2/H3" }
)
foreach ($l in $labels) {
  gh label create $l.name --repo $Repo --color $l.color --description $l.desc --force
}

Write-Host "2. Creating 4 HUB NCKH Timeline Milestones (11/2026 - 08/2027)..." -ForegroundColor Cyan
$milestones = @(
  @{ title="M1: Cơ sở Lý thuyết & Tường lửa Luật 91/2025/QH15 (11/2026 - 01/2027)"; due="2027-01-31T23:59:59Z" },
  @{ title="M2: Lõi Định lượng 4 Phương trình & ABSA 4-Bit (02/2027 - 04/2027)"; due="2027-04-30T23:59:59Z" },
  @{ title="M3: Kiểm định Ngoài mẫu H1/H2/H3 & QA/QC Gate (05/2027 - 06/2027)"; due="2027-06-30T23:59:59Z" },
  @{ title="M4: Explorable Math Lab & Bảo vệ Hội đồng HUB (07/2027 - 08/2027)"; due="2027-08-31T23:59:59Z" }
)
foreach ($m in $milestones) {
  gh api "repos/$Repo/milestones" -f title="$($m.title)" -f due_on="$($m.due)" 2>$null | Out-Null
}

Write-Host "3. Creating 7 Tracked Research & Engineering Issues..." -ForegroundColor Cyan
gh issue create --repo $Repo --title "[H1] Kiểm định Rolling-Origin Walk-Forward (h=7,14,30) & Diebold-Mariano p < 0.05" --label "nckh-hub,quant-core" --body "Đối chứng giảm RMSE giữa Holt-Winters thuần và Holt-Winters + NNLS w_k*Δp trên Olist 1,000 đơn thực."
gh issue create --repo $Repo --title "[H2] Đối sánh 70/30 Holdout: Extended CLV_j (RFM + p_k + Price) vs BG/NBD + Gamma-Gamma" --label "nckh-hub,quant-core" --body "Đo ROC-AUC (0.9206), PR-AUC, Brier Score và RMSE CLV trên tập Holdout 30%."
gh issue create --repo $Repo --title "[H3] Đánh giá độ lệch Macro F1 (< 2%) của cảm biến ABSA 4-bit Ollama Q4_K_M cục bộ" --label "nckh-hub,absa-4bit" --body "Kiểm chứng Zero Cloud Leak và chuẩn hóa Teencode tiếng Việt trên 4 khía cạnh."
gh issue create --repo $Repo --title "[Privacy] Kiểm toán tự động Salted SHA-256 theo Luật BVDLCN 91/2025/QH15" --label "qa-qc" --body "Đảm bảo 0 rò rỉ SĐT/Email/CCCD/Địa chỉ trên cả luồng Upload CSV và Pre-Export Gate."
gh issue create --repo $Repo --title "[QA/QC] Chặn cứng HTTP 422 khi cỡ mẫu ngành N_c < 10 hoặc sai số giải tích >= 1e-6" --label "qa-qc,quant-core" --body "Tích hợp 6 tiêu chí kiểm định bắt buộc vào qa_qc_gate.py và chứng chỉ UI."
gh issue create --repo $Repo --title "[Explorable Lab] Hoàn thiện 5 mô hình Giải phẫu Toán học tương tác 3 tầng + Chế độ Hội đồng" --label "explorable-math" --body "Tích hợp Scrubbable Numbers, Sankey CM_i, Thước đo Z, Thủy triều HW+Δp, Hành trình CLV 12T và Bức tường Tương lai."
gh issue create --repo $Repo --title "[Pages] Đồng bộ tự động Python Verified Snapshot JSON lên GitHub Pages mỗi lần push main" --label "qa-qc,explorable-math" --body "Thực thi quy tắc Permanent Auto-Deploy Live Web Rule trong AGENTS.md."

Write-Host "4. Syncing docs/wiki/*.md to GitHub Wiki (if initialized)..." -ForegroundColor Cyan
$wikiTmp = Join-Path $env:TEMP "nexus-engine-wiki-sync"
if (Test-Path $wikiTmp) { Remove-Item -Recurse -Force $wikiTmp }
git clone "https://github.com/$Repo.wiki.git" $wikiTmp
if ($LASTEXITCODE -eq 0) {
  Copy-Item "docs\wiki\*.md" $wikiTmp -Force
  Push-Location $wikiTmp
  git add .
  git commit -m "docs(wiki): sync 5 NCKH HUB research wiki pages"
  git push
  Pop-Location
} else {
  Write-Warning "Hãy bấm 'Create the first page' 1 lần tại https://github.com/$Repo/wiki rồi chạy lại lệnh push Wiki."
}
