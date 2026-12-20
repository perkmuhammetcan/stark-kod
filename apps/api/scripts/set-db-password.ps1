# Yerel geliştirme: Supabase veritabanı şifresini sorar ve DATABASE_URL'i dotnet user-secrets'a yazar.
# Şifre ekranda görünmez, repoya ve loglara girmez (user-secrets kullanıcı profilinde saklanır).
# Kullanım (apps/api içinde):  powershell -ExecutionPolicy Bypass -File scripts/set-db-password.ps1

$ref = 'ffnvlvbixegtwpzttevq'
$hostName = 'aws-0-eu-central-1.pooler.supabase.com'

$secure = Read-Host -Prompt 'Supabase veritabani sifresini yapistirin (gorunmez) ve Enter' -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
    $password = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}

if ([string]::IsNullOrWhiteSpace($password)) {
    Write-Host 'Sifre bos; hicbir sey kaydedilmedi.' -ForegroundColor Yellow
    exit 1
}

# Npgsql bağlantı dizesinde ; ve ' içeren şifreler tırnaklanır.
$quoted = "'" + $password.Replace("'", "''") + "'"
$conn = "Host=$hostName;Port=6543;Database=postgres;Username=postgres.$ref;Password=$quoted;SSL Mode=Require;No Reset On Close=true;Max Auto Prepare=0;Maximum Pool Size=5"

$project = Join-Path $PSScriptRoot '..\src\StarkKod.Api'
dotnet user-secrets set DATABASE_URL $conn --project $project | Out-Null
if ($LASTEXITCODE -eq 0) {
    Write-Host 'Tamam: DATABASE_URL kaydedildi. Bu pencereyi kapatabilirsiniz.' -ForegroundColor Green
} else {
    Write-Host 'Kaydedilemedi.' -ForegroundColor Red
    exit 1
}
