$ErrorActionPreference = "Stop"

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  Write-Host "Node.js non risulta installato. Installa Node.js e riapri PowerShell." -ForegroundColor Yellow
  exit 1
}

$secureKey = Read-Host "Incolla la chiave API (non verra' mostrata)" -AsSecureString
$modelName = Read-Host "Modello (premi Invio per gpt-6-luna)"
if ([string]::IsNullOrWhiteSpace($modelName)) { $modelName = "gpt-6-luna" }

$keyPointer = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureKey)
try {
  $env:OPENAI_API_KEY = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($keyPointer)
  $env:ROB_MODEL = $modelName.Trim()
  Write-Host "ROB usera' la Responses API. La chiave resta nella memoria di questo processo."
  node (Join-Path $PSScriptRoot "rob-server.mjs")
}
finally {
  [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($keyPointer)
  Remove-Item Env:OPENAI_API_KEY -ErrorAction SilentlyContinue
  Remove-Item Env:ROB_MODEL -ErrorAction SilentlyContinue
}
