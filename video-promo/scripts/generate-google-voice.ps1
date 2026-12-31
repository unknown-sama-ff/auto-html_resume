$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$manifestPath = Join-Path $PSScriptRoot 'narration.json'
$manifest = [IO.File]::ReadAllText($manifestPath, [Text.Encoding]::UTF8) | ConvertFrom-Json
$clipDir = Join-Path $projectRoot 'public/audio/voice-clips'
New-Item -ItemType Directory -Force -Path $clipDir | Out-Null

# The user explicitly authorized sending the narration copy to Google TTS.
# Each short sentence is cached locally for repeatable, offline rendering.
foreach ($cue in $manifest.cues) {
    $output = Join-Path $clipDir ($cue.id + '.mp3')
    if ((Test-Path -LiteralPath $output) -and (Get-Item -LiteralPath $output).Length -gt 1000) {
        Write-Output ('Cached ' + $cue.id)
        continue
    }
    $url = 'https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=zh-CN&q=' + [uri]::EscapeDataString($cue.text)
    Invoke-WebRequest -Uri $url -OutFile $output -TimeoutSec 35
    if ((Get-Item -LiteralPath $output).Length -lt 1000) { throw ('Invalid audio for cue ' + $cue.id) }
    Write-Output ('Generated ' + $cue.id)
}
