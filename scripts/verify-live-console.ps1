$ErrorActionPreference = 'Stop'

$proc = Start-Process -FilePath "npx.cmd" -ArgumentList "next", "start", "-p", "3100" -WorkingDirectory "d:\Orbit\apps\web" -PassThru -WindowStyle Hidden
try {
    # Wait for server ready
    $ready = $false
    for ($i = 0; $i -lt 20; $i++) {
        try {
            $r = Invoke-RestMethod -Uri "http://localhost:3100/api/languages" -TimeoutSec 2
            if ($r.languages.Count -eq 5) { $ready = $true; break }
        } catch {
            Start-Sleep -Milliseconds 500
        }
    }
    if (-not $ready) { throw "Next.js server did not become ready on port 3100" }
    Write-Output "SERVER_READY: 5 languages registered"

    $tests = @(
        @{ name = "Python Hello"; language = "python"; sourceCode = 'print("Hello, Python!")'; stdin = "" },
        @{ name = "Python Stdin"; language = "python"; sourceCode = 'name = input(); print("Hello,", name)'; stdin = "Batman" },
        @{ name = "C Compile+Run"; language = "c"; sourceCode = "#include <stdio.h>`nint main(){ printf(`"Hello, C!\n`"); return 0; }"; stdin = "" },
        @{ name = "C++ Compile+Run"; language = "cpp"; sourceCode = "#include <iostream>`nint main(){ std::cout << `"Hello, C++!`" << std::endl; return 0; }"; stdin = "" },
        @{ name = "Java Compile+Run"; language = "java"; sourceCode = 'public class Main { public static void main(String[] args) { System.out.println("Hello, Java!"); } }'; stdin = "" },
        @{ name = "JavaScript Run"; language = "javascript"; sourceCode = 'console.log("Hello, JS!");'; stdin = "" },
        @{ name = "C Compilation Error"; language = "c"; sourceCode = "int main() { broken_syntax }"; stdin = "" },
        @{ name = "Python Runtime Error"; language = "python"; sourceCode = "print(1/0)"; stdin = "" }
    )

    foreach ($t in $tests) {
        $body = @{ language = $t.language; sourceCode = $t.sourceCode; stdin = $t.stdin } | ConvertTo-Json
        $res = Invoke-RestMethod -Uri "http://localhost:3100/api/execute" -Method Post -ContentType "application/json" -Body $body -TimeoutSec 25
        $out = ($res.stdout -replace "`r?`n", " ").Trim()
        $err = ($res.stderr -replace "`r?`n", " ").Trim()
        $comp = ($res.compileOutput -replace "`r?`n", " ").Trim()
        Write-Output "$($t.name) => status=$($res.status) | time=$($res.executionTimeMs)ms | stdout='$out' | stderr='$err' | compile='$comp'"
    }
}
finally {
    if ($proc -and -not $proc.HasExited) {
        Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
    }
}
